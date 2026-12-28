import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * 统一角色引擎
 * - 从 models/registry.json 驱动：GLB + 动作库 + 表情集 + 台词 + 机位
 * - 表情优先复用 GLB 自带表情网格 / morph target；缺失时复制脸部网格子集并沿用完全一致的 skin 属性
 * - 自制动作用 AnimationClip + QuaternionKeyframeTrack（Three.js 原生 slerp 插值），关节欧拉限位
 * - 无骨骼模型自动降级静态展示
 */

const DEG = Math.PI / 180;

// 关节旋转限位（弧度，XYZ 欧拉序），防止手臂穿头/穿裙/尾巴穿模
export const JOINT_LIMITS = {
  // 上限覆盖模型原生合理动作（bench 坐姿、swing 荡秋千），根节点限制不躺平以避免穿地台
  Dafeiyu:   { x: [-0.35, 0.35], y: [-0.8, 0.8], z: [-0.6, 0.6] },
  Body:      { x: [-0.48, 0.55], y: [-0.4, 0.4], z: [-0.3, 0.3] },
  Head:      { x: [-0.55, 0.55], y: [-0.8, 0.8], z: [-0.45, 0.45] },
  ArmL:      { x: [-1.45, 0.9], y: [-0.5, 0.5], z: [-2.30, 0.40] },
  ArmR:      { x: [-1.45, 0.9], y: [-0.5, 0.5], z: [-0.40, 2.30] },
  ElbowL:    { x: [-1.1, 0.8], y: [-0.4, 0.4], z: [-1.2, 1.2] },
  ElbowR:    { x: [-1.1, 0.8], y: [-0.4, 0.4], z: [-1.2, 1.2] },
  LegL:      { x: [-1.65, 0.70], y: [-0.3, 0.3], z: [-0.35, 0.35] },
  LegR:      { x: [-1.65, 0.70], y: [-0.3, 0.3], z: [-0.35, 0.35] },
  KneeL:     { x: [-0.2, 1.2], y: [-0.12, 0.12], z: [-0.12, 0.12] },
  KneeR:     { x: [-0.2, 1.2], y: [-0.12, 0.12], z: [-0.12, 0.12] },
  WhaleTail: { x: [-0.7, 0.7], y: [-0.8, 0.8], z: [-0.55, 0.55] },
  TailBend:  { x: [-0.65, 0.65], y: [-0.7, 0.7], z: [-0.6, 0.6] },
  Flukes:    { x: [-0.55, 0.55], y: [-0.65, 0.65], z: [-0.5, 0.5] },
  BackWaves: { x: [-0.45, 0.45], y: [-0.55, 0.55], z: [-0.45, 0.45] },
  SideWavesL:{ x: [-0.45, 0.45], y: [-0.5, 0.5], z: [-0.45, 0.45] },
  SideWavesR:{ x: [-0.45, 0.45], y: [-0.5, 0.5], z: [-0.45, 0.45] }
};

const _euler = new THREE.Euler();
const _quat = new THREE.Quaternion();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _box = new THREE.Box3();

function clampQuat(q, name) {
  const lim = JOINT_LIMITS[name];
  if (!lim) return q.clone();
  _euler.setFromQuaternion(q, 'XYZ');
  _euler.x = THREE.MathUtils.clamp(_euler.x, lim.x[0], lim.x[1]);
  _euler.y = THREE.MathUtils.clamp(_euler.y, lim.y[0], lim.y[1]);
  _euler.z = THREE.MathUtils.clamp(_euler.z, lim.z[0], lim.z[1]);
  return _quat.setFromEuler(_euler).clone();
}

function eulerQuat(rx = 0, ry = 0, rz = 0, name = '') {
  _euler.set(rx, ry, rz, 'XYZ');
  const q = _quat.setFromEuler(_euler).clone();
  return name ? clampQuat(q, name) : q;
}

/** 清洗原生 clip：移除表情轨道（交给表情控制器），对四元数逐帧限位并保证符号连续 */
function sanitizeClip(clip, exprNames, limitsEnabled = true) {
  const exprSet = new Set(exprNames || []);
  const tracks = [];
  for (const tr of clip.tracks) {
    const dot = tr.name.indexOf('.');
    const nodeName = dot > 0 ? tr.name.slice(0, dot) : '';
    if (exprSet.has(nodeName)) continue;
    if ((tr.ValueTypeName === 'quaternion' || tr.isQuaternionKeyframeTrack) && limitsEnabled && JOINT_LIMITS[nodeName]) {
      const vals = Float32Array.from(tr.values);
      for (let i = 0; i < vals.length; i += 4) {
        _quat.set(vals[i], vals[i + 1], vals[i + 2], vals[i + 3]).normalize();
        const c = clampQuat(_quat, nodeName);
        vals[i] = c.x; vals[i + 1] = c.y; vals[i + 2] = c.z; vals[i + 3] = c.w;
      }
      // 统一相邻四元数符号，确保 slerp 走短弧
      for (let i = 4; i < vals.length; i += 4) {
        const dot4 = vals[i - 4] * vals[i] + vals[i - 3] * vals[i + 1] +
                     vals[i - 2] * vals[i + 2] + vals[i - 1] * vals[i + 3];
        if (dot4 < 0) { vals[i] *= -1; vals[i + 1] *= -1; vals[i + 2] *= -1; vals[i + 3] *= -1; }
      }
      tracks.push(new THREE.QuaternionKeyframeTrack(tr.name, Float32Array.from(tr.times), vals));
    } else {
      tracks.push(tr);
    }
  }
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}

/**
 * 用 QuaternionKeyframeTrack 生成自制动作；插值由 Three.js slerp 完成
 * poses: [{ t, joints: { NodeName: [rx, ry, rz] } }]（欧拉值为相对初始姿态的增量）
 */
export function makePoseClip(name, duration, poses, restQuats = {}) {
  const byJoint = new Map();
  for (const pose of poses) {
    for (const [joint, rot] of Object.entries(pose.joints || {})) {
      if (!byJoint.has(joint)) byJoint.set(joint, []);
      byJoint.get(joint).push([pose.t, rot]);
    }
  }
  const tracks = [];
  for (const [joint, keys] of byJoint) {
    keys.sort((a, b) => a[0] - b[0]);
    const times = new Float32Array(keys.length);
    const values = new Float32Array(keys.length * 4);
    keys.forEach(([t, rot], i) => {
      times[i] = t;
      const delta = eulerQuat(rot[0], rot[1], rot[2], joint);
      const rest = restQuats[joint] || new THREE.Quaternion();
      const q = clampQuat(rest.clone().multiply(delta), joint);
      values[i * 4] = q.x; values[i * 4 + 1] = q.y;
      values[i * 4 + 2] = q.z; values[i * 4 + 3] = q.w;
    });
    for (let i = 4; i < values.length; i += 4) {
      const d = values[i - 4] * values[i] + values[i - 3] * values[i + 1] +
                values[i - 2] * values[i + 2] + values[i - 1] * values[i + 3];
      if (d < 0) { values[i] *= -1; values[i + 1] *= -1; values[i + 2] *= -1; values[i + 3] *= -1; }
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(`${joint}.quaternion`, times, values));
  }
  return new THREE.AnimationClip(name, duration, tracks);
}

/** 生成自制动作库（基于 Q 版原骨架） */
export function buildCustomClips(nodeNames, restQuats) {
  const has = (n) => nodeNames.has(n);
  const clips = [];
  const push = (name, duration, poses) => clips.push(makePoseClip(name, duration, poses, restQuats));

  if (has('ArmR') && has('ElbowR') && has('Head')) {
    // 招手：右臂高举外展，肘部摆动，头微倾
    push('wave', 2.4, [
      { t: 0.0, joints: { ArmR: [0, 0, 0], ElbowR: [0, 0, 0], Head: [0, 0, 0], Body: [0, 0, 0] } },
      { t: 0.35, joints: { ArmR: [-0.12, 0, 1.95], ElbowR: [0, 0, -0.45], Head: [0, 0.12, -0.12], Body: [0, 0, -0.05] } },
      { t: 0.62, joints: { ArmR: [-0.12, 0, 2.05], ElbowR: [0, 0, 0.35], Head: [0, 0.1, -0.14], Body: [0, 0, -0.05] } },
      { t: 0.90, joints: { ArmR: [-0.12, 0, 1.95], ElbowR: [0, 0, -0.45], Head: [0, 0.12, -0.12], Body: [0, 0, -0.05] } },
      { t: 1.18, joints: { ArmR: [-0.12, 0, 2.05], ElbowR: [0, 0, 0.35], Head: [0, 0.1, -0.14], Body: [0, 0, -0.05] } },
      { t: 1.50, joints: { ArmR: [-0.12, 0, 1.95], ElbowR: [0, 0, -0.45], Head: [0, 0.12, -0.12], Body: [0, 0, -0.05] } },
      { t: 2.05, joints: { ArmR: [-0.06, 0, 0.65], ElbowR: [0, 0, -0.15], Head: [0, 0.04, -0.04], Body: [0, 0, 0] } },
      { t: 2.4, joints: { ArmR: [0, 0, 0], ElbowR: [0, 0, 0], Head: [0, 0, 0], Body: [0, 0, 0] } }
    ]);

    // 歪头卖萌：头部大幅侧倾 + 双肩轻微配合
    push('head-tilt', 2.6, [
      { t: 0.0, joints: { Head: [0, 0, 0], Body: [0, 0, 0], ArmL: [0, 0, 0], ArmR: [0, 0, 0] } },
      { t: 0.5, joints: { Head: [0.06, 0.16, 0.30], Body: [0, 0.04, -0.06], ArmL: [0, 0, -0.12], ArmR: [0, 0, 0.08] } },
      { t: 1.3, joints: { Head: [0.08, 0.18, 0.34], Body: [0, 0.04, -0.07], ArmL: [0, 0, -0.14], ArmR: [0, 0, 0.10] } },
      { t: 1.9, joints: { Head: [0.04, -0.12, -0.24], Body: [0, -0.04, 0.05], ArmL: [0, 0, 0.06], ArmR: [0, 0, -0.10] } },
      { t: 2.6, joints: { Head: [0, 0, 0], Body: [0, 0, 0], ArmL: [0, 0, 0], ArmR: [0, 0, 0] } }
    ]);

    if (has('ArmL') && has('ElbowL')) {
      // 拍手：双臂内收胸前，肘部交替开合
      const clapL = [0, 0, -0.72], clapR = [0, 0, 0.72];
      const openL = [0, 0, -0.22], openR = [0, 0, 0.22];
      push('clap', 2.4, [
        { t: 0.0, joints: { ArmL: [0, 0, 0], ArmR: [0, 0, 0], ElbowL: [0, 0, 0], ElbowR: [0, 0, 0], Head: [0, 0, 0], Body: [0, 0, 0] } },
        { t: 0.35, joints: { ArmL: clapL, ArmR: clapR, ElbowL: [0, 0, 0.85], ElbowR: [0, 0, -0.85], Head: [0.05, 0, 0], Body: [0.04, 0, 0] } },
        { t: 0.60, joints: { ArmL: openL, ArmR: openR, ElbowL: [0, 0, 0.35], ElbowR: [0, 0, -0.35], Head: [0, 0, 0], Body: [0, 0, 0] } },
        { t: 0.85, joints: { ArmL: clapL, ArmR: clapR, ElbowL: [0, 0, 0.85], ElbowR: [0, 0, -0.85], Head: [0.05, 0, 0], Body: [0.04, 0, 0] } },
        { t: 1.10, joints: { ArmL: openL, ArmR: openR, ElbowL: [0, 0, 0.35], ElbowR: [0, 0, -0.35], Head: [0, 0, 0], Body: [0, 0, 0] } },
        { t: 1.35, joints: { ArmL: clapL, ArmR: clapR, ElbowL: [0, 0, 0.85], ElbowR: [0, 0, -0.85], Head: [0.05, 0, 0], Body: [0.04, 0, 0] } },
        { t: 1.60, joints: { ArmL: openL, ArmR: openR, ElbowL: [0, 0, 0.35], ElbowR: [0, 0, -0.35], Head: [0, 0, 0], Body: [0, 0, 0] } },
        { t: 1.90, joints: { ArmL: clapL, ArmR: clapR, ElbowL: [0, 0, 0.85], ElbowR: [0, 0, -0.85], Head: [0.04, 0, 0], Body: [0.03, 0, 0] } },
        { t: 2.4, joints: { ArmL: [0, 0, 0], ArmR: [0, 0, 0], ElbowL: [0, 0, 0], ElbowR: [0, 0, 0], Head: [0, 0, 0], Body: [0, 0, 0] } }
      ]);
    }
  }

  // 鞠躬：躯干前倾、头部微收、双臂自然贴身
  push('bow', 2.6, [
    { t: 0.0, joints: { Body: [0, 0, 0], Head: [0, 0, 0], ArmL: [0, 0, 0], ArmR: [0, 0, 0] } },
    { t: 0.6, joints: { Body: [0.34, 0, 0], Head: [-0.10, 0, 0], ArmL: [0.12, 0, -0.08], ArmR: [0.12, 0, 0.08] } },
    { t: 1.3, joints: { Body: [0.38, 0, 0], Head: [-0.12, 0, 0], ArmL: [0.14, 0, -0.08], ArmR: [0.14, 0, 0.08] } },
    { t: 2.0, joints: { Body: [0.10, 0, 0], Head: [-0.03, 0, 0], ArmL: [0.04, 0, -0.02], ArmR: [0.04, 0, 0.02] } },
    { t: 2.6, joints: { Body: [0, 0, 0], Head: [0, 0, 0], ArmL: [0, 0, 0], ArmR: [0, 0, 0] } }
  ]);

  // 点头
  push('nod', 1.8, [
    { t: 0.0, joints: { Head: [0, 0, 0], Body: [0, 0, 0] } },
    { t: 0.35, joints: { Head: [0.28, 0, 0], Body: [0.04, 0, 0] } },
    { t: 0.65, joints: { Head: [-0.06, 0, 0], Body: [0, 0, 0] } },
    { t: 0.95, joints: { Head: [0.24, 0, 0], Body: [0.03, 0, 0] } },
    { t: 1.3, joints: { Head: [-0.04, 0, 0], Body: [0, 0, 0] } },
    { t: 1.8, joints: { Head: [0, 0, 0], Body: [0, 0, 0] } }
  ]);

  // 自制瞌睡（轻量呼吸 + 点头，闭眼由表情系统联动）
  push('sleepy', 3.6, [
    { t: 0.0, joints: { Body: [0.05, 0, 0], Head: [0.10, 0, 0.05], ArmL: [0.06, 0, 0], ArmR: [0.06, 0, 0] } },
    { t: 1.2, joints: { Body: [0.09, 0, 0], Head: [0.28, 0, 0.08], ArmL: [0.08, 0, 0], ArmR: [0.08, 0, 0] } },
    { t: 1.65, joints: { Body: [0.07, 0, 0], Head: [0.06, 0, 0.02], ArmL: [0.07, 0, 0], ArmR: [0.07, 0, 0] } },
    { t: 2.9, joints: { Body: [0.10, 0, 0], Head: [0.30, 0, -0.06], ArmL: [0.08, 0, 0], ArmR: [0.08, 0, 0] } },
    { t: 3.6, joints: { Body: [0.05, 0, 0], Head: [0.10, 0, 0.05], ArmL: [0.06, 0, 0], ArmR: [0.06, 0, 0] } }
  ]);

  // 摇摇乐：身体与腿、尾巴轻摆
  {
    const j = { Body: [0.04, 0, 0], Head: [0, 0, 0] };
    if (has('ArmL')) j.ArmL = [0, 0, -0.2];
    if (has('ArmR')) j.ArmR = [0, 0, 0.2];
    if (has('LegL')) j.LegL = [0.12, 0, 0];
    if (has('LegR')) j.LegR = [-0.12, 0, 0];
    if (has('WhaleTail')) j.WhaleTail = [0, 0.12, 0];
    const base = { ...j };
    const left = { Body: [0.06, 0.08, 0.08], Head: [0, -0.06, -0.08] };
    const right = { Body: [0.06, -0.08, -0.08], Head: [0, 0.06, 0.08] };
    if (has('ArmL')) { left.ArmL = [0, 0, -0.30]; right.ArmL = [0, 0, -0.08]; }
    if (has('ArmR')) { left.ArmR = [0, 0, 0.08]; right.ArmR = [0, 0, 0.30]; }
    if (has('LegL')) { left.LegL = [0.24, 0, 0]; right.LegL = [-0.04, 0, 0]; }
    if (has('LegR')) { left.LegR = [-0.04, 0, 0]; right.LegR = [0.24, 0, 0]; }
    if (has('WhaleTail')) { left.WhaleTail = [0, 0.28, 0.08]; right.WhaleTail = [0, -0.28, -0.08]; }
    push('swing-cute', 2.8, [
      { t: 0.0, joints: base },
      { t: 0.7, joints: left },
      { t: 1.4, joints: base },
      { t: 2.1, joints: right },
      { t: 2.8, joints: base }
    ]);
  }
  return clips;
}

/** 复制脸部正面网格子集（保留完全一致的顶点属性与 skinIndex/skinWeight），沿法线外推并放大眼区 */
function buildFaceSubset(faceMesh, cfg) {
  const src = faceMesh.geometry;
  const pos = src.attributes.position;
  const nrm = src.attributes.normal;
  const uv = src.attributes.uv;
  const idx = src.index;
  const offset = cfg.normalOffset ?? 0.005;
  const triCount = idx ? idx.count / 3 : pos.count / 3;

  // 只保留正面脸部三角形（z 朝前、|x| 较小、位于脸部高度区间）
  const keep = [];
  for (let t = 0; t < triCount; t++) {
    const a = idx ? idx.getX(t * 3) : t * 3;
    const b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
    const cy = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
    const cz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
    const nz = (nrm.getZ(a) + nrm.getZ(b) + nrm.getZ(c)) / 3;
    if (nz > 0.35 && cz > 0.12 && Math.abs(cx) < 0.42 && cy > -0.15 && cy < 0.42) {
      keep.push(a, b, c);
    }
  }
  if (!keep.length) return null;

  // 建立旧->新顶点映射，复制所有原属性（含 JOINTS_0 / WEIGHTS_0 若存在）
  const remap = new Map();
  const newIdx = [];
  for (const old of keep) {
    if (!remap.has(old)) remap.set(old, remap.size);
    newIdx.push(remap.get(old));
  }
  const oldList = [...remap.keys()];
  const geo = new THREE.BufferGeometry();
  for (const [name, attr] of Object.entries(src.attributes)) {
    const arr = new Float32Array(oldList.length * attr.itemSize);
    oldList.forEach((old, ni) => {
      for (let k = 0; k < attr.itemSize; k++) arr[ni * attr.itemSize + k] = attr.getComponent(old, k);
    });
    geo.setAttribute(name, new THREE.BufferAttribute(arr, attr.itemSize, attr.normalized));
  }
  geo.setIndex(newIdx);

  // 眼区顶点沿眼中心放大 + 沿法线外推 offset
  const pAttr = geo.attributes.position;
  const nAttr = geo.attributes.normal;
  const uvAttr = geo.attributes.uv;
  const eyes = cfg.eyeUV || [[0.42, 0.855], [0.58, 0.855]];
  const [ru, rv] = cfg.eyeRadius || [0.055, 0.085];
  const scale = cfg.eyeScale ?? 1.22;
  for (let i = 0; i < pAttr.count; i++) {
    const u = uvAttr ? uvAttr.getX(i) : 0;
    const v = uvAttr ? uvAttr.getY(i) : 0;
    let extra = 0;
    for (const [eu, ev] of eyes) {
      const d = Math.hypot((u - eu) / ru, (v - ev) / rv);
      if (d < 1.0) {
        // 在局部 XY 向外扩张，形成瞪大眼睛的惊讶表情
        const f = 1 + (scale - 1) * (1 - d * d);
        const k = 1 + (f - 1) * 0.8;
        pAttr.setXY(i, pAttr.getX(i) * k, pAttr.getY(i) * k);
        extra = 0.0015;
      }
    }
    const nx = nAttr.getX(i), ny = nAttr.getY(i), nz = nAttr.getZ(i);
    pAttr.setXYZ(i,
      pAttr.getX(i) + nx * (offset + extra),
      pAttr.getY(i) + ny * (offset + extra),
      pAttr.getZ(i) + nz * (offset + extra));
  }
  pAttr.needsUpdate = true;
  geo.computeBoundingSphere();

  const mat = Array.isArray(faceMesh.material) ? faceMesh.material[0].clone() : faceMesh.material.clone();
  mat.transparent = true;
  mat.depthTest = true;
  mat.depthWrite = true;
  mat.side = THREE.FrontSide;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = '__surprised_face_subset';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

/** 表情控制器：原生表情网格 > morph target > 复制脸部子集 */
export class ExpressionSystem {
  constructor(root, spec) {
    this.root = root;
    this.spec = spec || {};
    this.cfg = this.spec.expressionConfig || {};
    this.nativeNodes = new Map();
    this.morphMeshes = [];
    this.subset = null;
    this.current = 'neutral';
    this.forced = null;
    this.autoBlink = true;
    this.blinkTimer = 2.4;
    this.blinkLeft = 0;
    this.baseOpacity = 1;

    this.baseFace = this.cfg.faceNode ? root.getObjectByName(this.cfg.faceNode) : null;
    this.baseInk = this.cfg.inkNode ? root.getObjectByName(this.cfg.inkNode) : null;
    for (const [expr, nodeName] of Object.entries(this.cfg.nativeMap || {})) {
      const node = root.getObjectByName(nodeName);
      if (node) {
        // 原生表情节点在 GLB 中默认 scale=0；统一归一为 1，用 visible 做互斥切换
        node.scale.set(1, 1, 1);
        this.nativeNodes.set(expr, node);
      }
    }
    // 基础脸(WhaleFace)与墨线层(FaceInk)同样纳入表情节点集合：
    // 原生 clip 里对这些节点的 scale 轨道必须被清洗，否则待机时被压成 0 → 蓝白空眼
    if (this.baseFace) this.baseFace.scale.set(1, 1, 1);
    if (this.baseInk) this.baseInk.scale.set(1, 1, 1);
    this.exprNodes = [...new Set([...this.nativeNodes.values(), this.baseFace, this.baseInk].filter(Boolean))];
    // 眨眼时长（毫秒）：配置可覆盖，限定在 100~160ms 的自然眨眼区间
    const bm = Number(this.cfg.blinkDurationMs ?? 140);
    this.blinkDuration = Math.min(0.16, Math.max(0.10, (Number.isFinite(bm) ? bm : 140) / 1000));

    // 通用 morph target 支持（供后续角色自动接入）
    root.traverse((o) => {
      if (o.isMesh && o.morphTargetInfluences && o.morphTargetDictionary) {
        this.morphMeshes.push(o);
      }
    });

    const face = this.cfg.faceNode ? root.getObjectByName(this.cfg.faceNode) : null;
    if (face && face.isMesh && !this.nativeNodes.size) {
      // 无原生表情时，复制脸部网格子集并沿用完全一致的 skinIndex/skinWeight
      this.subset = buildFaceSubset(face, this.cfg);
      if (this.subset) {
        const parent = (this.cfg.parentNode && root.getObjectByName(this.cfg.parentNode)) || face.parent;
        if (parent) parent.add(this.subset);
        this.subset.visible = false;
      }
    }

    // 惊讶表情：Q 版有原生 4 组贴图但无惊讶，复制脸部正面子集做放大眼区
    if (face && face.isMesh && this.nativeNodes.size) {
      this.surprisedSubset = buildFaceSubset(face, this.cfg);
      if (this.surprisedSubset) {
        const parent = (this.cfg.parentNode && root.getObjectByName(this.cfg.parentNode)) || face.parent;
        if (parent) parent.add(this.surprisedSubset);
        this.surprisedSubset.visible = false;
      }
    }

    this.apply('neutral');
  }

  get supported() {
    return this.nativeNodes.size > 0 || this.morphMeshes.length > 0 || !!this.subset || !!this.surprisedSubset;
  }

  /** 需要从原生动画中剔除轨道的节点名（全部表情网格 + 基础脸/墨线） */
  get trackSkipNames() {
    return this.exprNodes.map(n => n.name);
  }

  apply(kind) {
    this.current = kind || 'neutral';
    this._show(this.current);
  }

  /** 仅切换显示，不改变当前表情状态（自动眨眼用） */
  _show(kind) {
    // 互斥显示原生表情网格（与脸部完全同几何，杜绝叠层 z-fighting / 穿模）
    for (const node of this.exprNodes) node.visible = false;
    const native = this.nativeNodes.get(kind);
    if (native) {
      native.visible = true;
      native.scale.set(1, 1, 1);
      if (this.baseFace) this.baseFace.visible = false;
      if (this.baseInk) this.baseInk.visible = false;
    } else {
      if (this.baseFace) this.baseFace.visible = true;
      if (this.baseInk) this.baseInk.visible = true;
    }
    if (this.subset) {
      this.subset.visible = (kind === 'surprised' || kind === 'happy' || kind === 'shy');
      if (this.subset.visible) this.subset.material.opacity = this.baseOpacity;
    }
    if (this.surprisedSubset) {
      this.surprisedSubset.visible = (kind === 'surprised');
      if (this.surprisedSubset.visible) this.surprisedSubset.material.opacity = this.baseOpacity;
    }
    for (const m of this.morphMeshes) {
      const dict = m.morphTargetDictionary;
      const vals = m.morphTargetInfluences;
      for (let i = 0; i < vals.length; i++) vals[i] = 0;
      const targetName = { blink: 'blink', happy: 'smile', shy: 'shy', sleepy: 'sleepy', surprised: 'surprised' }[kind];
      if (targetName && dict[targetName] !== undefined) vals[dict[targetName]] = 1;
    }
  }

  set(name, temporary = false) {
    if (!name) return;
    if (temporary) this.forced = name;
    this.apply(name);
  }

  releaseTemporary() {
    this.forced = null;
    this.apply(this.current);
  }

  update(dt, camera) {
    if (!this.supported) return;
    // 自动眨眼：仅待机中性脸触发；切到正确闭眼网格保持 blinkDuration(100~160ms) 后恢复
    // 待机中禁止切到 sleepy(ClosedEyes) 或任何衍生 subset
    if (this.autoBlink && !this.forced) {
      if (this.blinkLeft > 0) {
        this.blinkLeft -= dt;
        if (this.blinkLeft <= 0) { this.blinkLeft = 0; this._show(this.current); }
      } else if (this.current === 'neutral') {
        this.blinkTimer -= dt;
        if (this.blinkTimer <= 0) {
          this.blinkTimer = 2.6 + Math.random() * 2.4;
          this.blinkLeft = this.blinkDuration;
          this._show('blink');
        }
      }
    }
    // 贴面元素按视角法线淡出（侧/背面自动消失，避免穿模观感）
    const faceParent = (this.cfg.parentNode && this.root.getObjectByName(this.cfg.parentNode)) || this.root;
    faceParent.updateWorldMatrix(true, false);
    _v1.set(0, 0, 1).transformDirection(faceParent.matrixWorld).normalize();
    _v2.copy(camera.position).sub(faceParent.getWorldPosition(new THREE.Vector3())).normalize();
    const facing = _v1.dot(_v2);
    const opacity = THREE.MathUtils.clamp((facing - 0.18) / 0.45, 0, 1);
    this.baseOpacity = opacity;
    for (const mesh of [this.subset, this.surprisedSubset]) {
      if (mesh && mesh.visible) mesh.material.opacity = opacity;
    }
  }
}

/** 统一角色舞台 */
export class CharacterEngine {
  constructor({ pivot, camera, registry, onState, onLoad, onError }) {
    this.pivot = pivot;
    this.camera = camera;
    this.registry = registry;
    this.onState = onState || (() => {});
    this.onLoad = onLoad || (() => {});
    this.onError = onError || (() => {});
    this.cache = new Map();
    this.loader = new GLTFLoader();
    this.model = null;
    this.entry = null;
    this.mixer = null;
    this.action = null;
    this.clips = [];
    this.expressions = null;
    this.restQuats = {};
    this.nodeNames = new Set();
    this.currentClip = '';
    this.currentExpr = 'neutral';
    this.paused = false;
    this.baseModelY = 0;
    this.groundLift = 0;
    this.groundTimer = 0;
  }

  getCharacter(id) {
    return this.registry.characters.find(c => c.id === id) || null;
  }

  async load(id, progressCb) {
    const entry = this.getCharacter(id);
    if (!entry) throw new Error('Unknown character: ' + id);
    this.entry = entry;
    if (!entry.url) {
      this._clearModel();
      this.onLoad({ entry, placeholder: true });
      return { entry, placeholder: true };
    }
    let gltf = this.cache.get(entry.url);
    if (!gltf) {
      gltf = await this.loader.loadAsync(entry.url, (e) => {
        if (progressCb) progressCb(e, entry);
      });
      this.cache.set(entry.url, gltf);
    }
    this._mount(gltf, entry);
    return { entry, placeholder: false };
  }

  _clearModel() {
    if (this.model) {
      // 清理挂载时派生的脸部表情子集，避免同一缓存场景重复切换时累积网格
      const extras = [];
      this.model.traverse((o) => { if (o.name === '__surprised_face_subset') extras.push(o); });
      for (const m of extras) {
        m.parent?.remove(m);
        m.geometry?.dispose();
        m.material?.dispose();
      }
      this.pivot.remove(this.model);
    }
    this.model = null;
    this.mixer = null;
    this.action = null;
    this.clips = [];
    this.expressions = null;
    this.capabilities = null;
    this.stats = null;
    this.restJointPos = null;
  }

  _mount(gltf, entry) {
    this._clearModel();
    const model = gltf.scene;
    this.model = model;

    // 能力检测：无 skin / 无骨骼 / 无动画 → 静态降级
    let hasSkin = false, hasBone = false, hasMorph = false, meshCount = 0, tris = 0;
    const nodeNames = new Set();
    const restQuats = {};
    const restScales = {};
    model.traverse((o) => {
      nodeNames.add(o.name);
      if (o.quaternion) restQuats[o.name] = o.quaternion.clone();
      if (o.scale) restScales[o.name] = o.scale.clone();
      if (o.isSkinnedMesh) hasSkin = true;
      if (o.isBone) hasBone = true;
      if (o.isMesh) {
        meshCount++;
        o.castShadow = true;
        o.receiveShadow = true;
        if (o.morphTargetInfluences?.length) hasMorph = true;
        const g = o.geometry;
        if (g?.index) tris += g.index.count / 3;
        else if (g?.attributes?.position) tris += g.attributes.position.count / 3;
        const normMat = (m) => {
          if (!m) return;
          m.envMapIntensity = 0.85;
          // 透明/叠加层统一策略：透明层保持深度写入，避免头发/翅膀/裙摆排序错层或闪烁
          if (m.transparent) {
            m.depthWrite = true;
            m.alphaTest = Math.max(m.alphaTest || 0, 0.01);
            m.needsUpdate = true;
          }
        };
        if (Array.isArray(o.material)) o.material.forEach(normMat);
        else if (o.material) normMat(o.material);
      }
    });
    this.nodeNames = nodeNames;
    this.restQuats = restQuats;
    this.restScales = restScales;

    // 归一化高度并居中落地
    _box.setFromObject(model);
    const size = _box.getSize(new THREE.Vector3());
    const height = entry.normalizeHeight || 2.35;
    const scale = height / (size.y || 1);
    model.scale.setScalar(scale);
    model.position.set(
      -(_box.min.x + _box.max.x) * 0.5 * scale,
      -_box.min.y * scale,
      -(_box.min.z + _box.max.z) * 0.5 * scale
    );
    this.pivot.add(model);
    // 记录归一化后的初始关节世界距离，供自碰撞检查按体型自适应判定
    model.updateMatrixWorld(true);
    const wp = (n) => { const o = model.getObjectByName(n); return o ? o.getWorldPosition(new THREE.Vector3()) : null; };
    const cfgC = entry.collisionConfig || {};
    const head = wp(cfgC.head || 'Head'), skirt = wp(cfgC.skirt || '鲸纹围裙与百褶裙'), tail = wp(cfgC.tail || 'TailBend');
    const restPos = {};
    for (const arm of ['ArmL', 'ElbowL', 'ArmR', 'ElbowR']) {
      const p = wp(arm);
      if (p && head) restPos[`${arm}-头部`] = p.distanceTo(head);
      if (p && skirt) restPos[`${arm}-裙摆`] = p.distanceTo(skirt);
      if (cfgC.wing && (arm === 'ArmL' || arm === 'ArmR')) {
        const w = wp(arm === 'ArmL' ? 'WingL' : 'WingR');
        if (p && w) restPos[`${arm}-龙翼`] = p.distanceTo(w);
      }
    }
    if (tail && skirt) restPos['鲸尾-裙摆'] = tail.distanceTo(skirt);
    this.restJointPos = restPos;
    this.baseModelY = model.position.y;
    this.groundLift = 0;
    this.applyGround(1);

    const capabilities = { ...entry.capabilities };
    if (capabilities.skeleton === null) capabilities.skeleton = hasSkin || hasBone || (gltf.animations?.length || 0) > 0;
    if (capabilities.morphTargets === null) capabilities.morphTargets = hasMorph;
    const skeletonDriven = capabilities.skeleton && (hasBone || hasSkin || (gltf.animations?.length || 0) > 0);
    capabilities.staticOnly = !skeletonDriven;
    this.capabilities = capabilities;

    // 表情系统
    this.expressions = new ExpressionSystem(model, entry);
    capabilities.expressionCount = this.expressions.supported ? 6 : 0;

    // 动作库：原生（清洗限位 + 剔除表情轨道）+ 自制
    this.clips = [];
    if (skeletonDriven) {
      const exprNames = this.expressions.trackSkipNames;
      for (const c of (gltf.animations || [])) this.clips.push(sanitizeClip(c, exprNames, true));
      if (entry.capabilities.customAnimations) {
        for (const c of buildCustomClips(nodeNames, restQuats)) this.clips.push(c);
      }
      this.mixer = new THREE.AnimationMixer(model);
    }
    this.stats = { tris: Math.round(tris), meshes: meshCount, bones: hasBone ? 'skinned' : (skeletonDriven ? 'node-tree' : 'none'), clips: this.clips.length };
    this.selectClip(this.clips.length ? (entry.capabilities.customAnimations && this.clips.findIndex(c => c.name === 'wave') >= 0 ? 'wave' : this.clips[0].name) : '');
    this.onLoad({ entry, capabilities, stats: this.stats, clips: this.clips, placeholder: false });
    this.onState(this.getState());
  }

  getClips() { return this.clips; }

  selectClip(name) {
    const clip = this.clips.find(c => c.name === name) || null;
    if (this.action) this.action.stop();
    this.action = null;
    // 恢复初始姿态，避免切到只含部分关节的自制动作时残留上一动作姿态导致穿模
    if (this.model) {
      const exprSet = new Set([...(this.expressions?.exprNodes || [])].map(n => n.name));
      this.model.traverse((o) => {
        if (o === this.model) return; // 保留根节点的归一化缩放，避免被 restScales 覆盖
        if (this.restQuats[o.name] && !exprSet.has(o.name)) o.quaternion.copy(this.restQuats[o.name]);
        if (this.restScales[o.name] && !exprSet.has(o.name)) o.scale.copy(this.restScales[o.name]);
      });
    }
    this.currentClip = clip ? clip.name : '';
    if (clip && this.mixer) {
      this.action = this.mixer.clipAction(clip);
      this.action.reset().fadeIn(0.2).play();
    }
    const expr = (this.entry?.clipExpressions || {})[this.currentClip] || 'neutral';
    this.currentExpr = expr;
    if (this.expressions?.supported) {
      this.expressions.autoBlink = !(capStatic(this.capabilities) || ['sleepy', 'sleep'].includes(this.currentClip));
      this.expressions.set(expr);
    }
    this.onState(this.getState());
    return !!clip;
  }

  selectExpression(name) {
    if (!this.expressions?.supported) return false;
    this.currentExpr = name;
    this.expressions.autoBlink = name === 'neutral';
    this.expressions.set(name);
    this.onState(this.getState());
    return true;
  }

  getState() {
    return {
      character: this.entry?.id || null,
      clip: this.currentClip,
      expression: this.currentExpr,
      supportedExpressions: this.expressions?.supported
        ? ['neutral', 'blink', 'happy', 'shy', 'sleepy', 'surprised'] : [],
      capabilities: this.capabilities || null,
      stats: this.stats || null,
      paused: this.paused
    };
  }

  /** 动态贴地补偿：防止蹲坐/鞠躬/前倾等动作脚底或裙摆穿入地台 */
  applyGround(blend = 0.45) {
    if (!this.model) return;
    this.model.position.y = this.baseModelY;
    _box.setFromObject(this.model);
    const need = Math.max(0, 0.006 - _box.min.y);
    this.groundLift = blend >= 1 ? need : THREE.MathUtils.lerp(this.groundLift, need, blend);
    this.model.position.y = this.baseModelY + this.groundLift;
  }

  update(dt) {
    if (this.mixer && !this.paused) this.mixer.update(dt);
    this.groundTimer -= dt;
    if (this.groundTimer <= 0) { this.groundTimer = 0.05; this.applyGround(0.45); }
    if (this.expressions) this.expressions.update(dt, this.camera);
  }

  /** 自碰撞与关节限位自检：返回穿插帧列表 */
  checkFrame() {
    this.applyGround(1);
    if (!this.model || !this.capabilities?.skeleton) return { collisions: [], limitViolations: [] };
    this.model.updateMatrixWorld(true);
    const collisions = [];
    const limitViolations = [];
    const pos = (name) => {
      const n = this.model.getObjectByName(name);
      return n ? n.getWorldPosition(new THREE.Vector3()) : null;
    };

    const cfg = this.entry?.collisionConfig || {};
    const head = pos(cfg.head || 'Head');
    const skirt = pos(cfg.skirt || '鲸纹围裙与百褶裙');
    const tail = pos(cfg.tail || 'TailBend');
    const rest = this.restJointPos || {};
    const checkNear = (a, b, name, ratio, absMax) => {
      if (!a || !b) return;
      const d = a.distanceTo(b);
      const r = rest[name];
      // 相对初始姿态显著靠近才判为穿插，避免不同体型固定阈值误报
      if (d < (r ? r * ratio : absMax) && d < absMax) collisions.push(`${name} 过近 (${d.toFixed(3)})`);
    };
    for (const arm of ['ArmL', 'ElbowL', 'ArmR', 'ElbowR']) {
      const p = pos(arm);
      checkNear(p, head, `${arm}-头部`, 0.72, cfg.armHeadMax ?? 0.30);
      checkNear(p, skirt, `${arm}-裙摆`, 0.72, cfg.armSkirtMax ?? 0.16);
      if (cfg.wing && (arm === 'ArmL' || arm === 'ArmR')) {
        const wing = pos(arm === 'ArmL' ? 'WingL' : 'WingR');
        checkNear(p, wing, `${arm}-龙翼`, 0.72, 0.14);
      }
    }
    checkNear(tail, skirt, '鲸尾-裙摆', 0.72, 0.24);
    const bb = new THREE.Box3().setFromObject(this.model);
    const floor = bb.min.y - this.pivot.position.y;
    if (floor < -0.08) collisions.push(`模型最低点 ${floor.toFixed(3)} 低于地台（穿地板）`);

    for (const [name, lim] of Object.entries(JOINT_LIMITS)) {
      const n = this.model.getObjectByName(name);
      if (!n) continue;
      _euler.setFromQuaternion(n.quaternion, 'XYZ');
      for (const axis of ['x', 'y', 'z']) {
        if (_euler[axis] < lim[axis][0] - 0.02 || _euler[axis] > lim[axis][1] + 0.02) {
          limitViolations.push(`${name}.${axis}=${_euler[axis].toFixed(3)}`);
        }
      }
    }
    return { collisions, limitViolations };
  }
}

function capStatic(cap) {
  return !cap || cap.staticOnly;
}
