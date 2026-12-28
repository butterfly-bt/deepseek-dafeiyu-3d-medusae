# 大肥鱼 3D · 深海动态壁纸 & 可旋转展厅

以 [jpweeks/particulate-medusae](https://github.com/jpweeks/particulate-medusae) 的深海粒子软体艺术架构为蓝本，使用 [PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model](https://github.com/PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model) 发布的真实 Q 版「大肥鱼」GLB 模型（蓝鲸女仆，含 16 段原生动画与 4 组原生表情网格）制作全屏壁纸站与统一多角色 3D 展厅，并保留了最初的 2D Verlet 软体粒子模拟版。展厅由 `models/registry.json` 驱动，支持切换 Q 版大肥鱼 / DeepSeek 标准版（静态对照与自制绑定版）/ DeepSeek 小比例 / ChatGPT Q 版适配骨架 / 预留 AI 娘化角色槽位；另保留两个**失败品**历史页面，仅作存档对照，不推荐使用。

> 大肥鱼形象源自「溟月」（原型作者：上善无形）及 ZipZipPipe 的女仆鲸鱼娘二创，属社区非官方形象，非 DeepSeek 官方角色。

## 在线页面（共 4 个，与还原前数量一致）

| 页面 | 地址（GitHub Pages） | 状态与说明 |
|---|---|---|
| **深海动态壁纸站**（根目录入口） | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/ | ✅ 正式版：仿原作 Medusae 的全屏沉浸式艺术页，无面板、控件闲置自动隐藏、缓慢自转、浮尘与光束、点击冒气泡，可一键导出 1080P / 2K / 4K PNG 壁纸 |
| **Q 版 3D 动画展厅** | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/da-feiyu-3d/index.html | ✅ 正式版：统一多角色架构，23 段动作（16 原生 + 7 自制）、6 种面部表情、正/侧/背三视角自检、壁纸导出与能力标签 |
| **DeepSeek 标准版展厅** | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/da-feiyu-3d/deepseek-classic.html | ❌ **失败品（已废弃）**：标准版静态网格无骨骼、无表情，仅作存档对照，页面顶部已标注 |
| **DeepSeek 迷你动作版** | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/da-feiyu-3d/deepseek-mini.html | ❌ **失败品（已废弃）**：分区权重重定向存在表情错位与动作撕裂，仅作存档对照，页面顶部已标注 |

![大肥鱼 3D 展厅](da-feiyu-3d/preview-3d.png)

![六种表情自检](da-feiyu-3d/preview-expressions.png)

### 多角色注册表与能力矩阵

角色、动作库、表情集、台词与机位集中在 `da-feiyu-3d/models/registry.json`，由 `da-feiyu-3d/js/character-engine.js` 统一加载：

| 角色 ID | 骨骼 / 动画 | 表情 | 动作 | 说明 |
|---|---|---|---|---|
| `dafeiyu-chibi`（大肥鱼 · Q 版） | 197 节点层级 + 9 套蒙皮（原生） | 6 种（4 组原生表情网格 + 脸部子集） | 16 原生 + 7 自制 = 23 | 完整交互，默认角色 |
| `deepseek-classic`（DeepSeek · 标准版静态对照） | 无（原模型静态网格） | 无 | 无 | 保留原标准版静态条目；正面机位已校正为 +X |
| `deepseek-classic-rigged`（标准版 · 绑定版） | **31 骨自制骨架**（按标准版真实体型对齐；UV 缝焊接 + 测地热扩散自动权重 + 手工刷重，标准 `JOINTS_0`/`WEIGHTS_0`） | 无（贴图嘴部笑弧已修平为中性无表情底图） | 16 语义重定向 + 7 自制校正 = 23 | 原 UV/贴图槽/材质槽不变；与原件初始姿态逐像素对比仅嘴部像素变化；+Z→+X 朝向共轭校正、四元数 slerp |
| `deepseek-short`（DeepSeek · 小比例） | **31 骨按矮比例自制适配骨架**（关节位置/骨长/短裙与鲸尾独立权重） | 无（原贴图中性表情） | 16 语义重定向 + 7 自制 = 23 | 由 `dora2114/ai-girls-3d` 的 493 万面 `deepseek-short.glb` 减面而来（221,859 面），六角度自检 0 穿模 |
| `chatgpt-chibi`（ChatGPT · Q 版） | **32 骨按真实体型自制适配骨架**（含 `WingL`/`WingTipL`/`WingR`/`WingTipR` 龙翼骨 + 头发/裙摆骨） | 无（沿用统一表情机制，自动降级） | 16 语义重定向 + 7 自制校正 = 23 | 由 483 万面 `chatgpt-chibi.glb` 减面而来（217,548 面）；已按临时套用自检结果重做龙翼/头发分区权重与动作曲线，**已去掉「动作临时套用」标注** |
| `upcoming-ai-1` / `upcoming-ai-2` | 待接入 | 待接入 | 待接入 | 预留槽位，填入 GLB 路径即可自动接入 |

新增 AI 娘化角色：把 GLB 放入 `assets/`，在 `registry.json` 追加条目并填写 `url` / `views` / `clipLabels`；引擎自动检测骨骼、morph target 与动画，无骨骼模型自动降级为静态展示，无需修改页面代码。

### 表情与动作实现要点

- **表情**：优先使用 GLB 自带表情网格（`Smile` / `ClosedEyes` / `Blink` / `SmileBlink`，与脸部完全同几何、同 Head 层级，互斥显示）或 morph target；缺失时复制脸部网格子集并写入完全一致的 `skinIndex` / `skinWeight`，绑定到同一骨架。包含 `neutral / blink / happy / shy / sleepy / surprised`，支持自动眨眼与动作联动。**不使用独立 Plane / CanvasTexture 表情贴片，不使用手写矩阵近似跟随。**
- **自制动作**：基于原骨架用 `AnimationClip + QuaternionKeyframeTrack` 新增招手、歪头卖萌、拍手、鞠躬、点头、瞌睡、摇摇乐 7 段动作，四元数原生 slerp 插值并施加关节旋转限位；原生动画同样逐帧限位并剔除表情轨道，避免冲突。
- **无穿模**：贴面元素开启 `depthTest / depthWrite`，沿法线外推 0.005 并按视角法线淡出；手臂 / 裙摆 / 鲸尾 / 头发做限位与自碰撞检查，动态贴地补偿防止穿地台；Q 版 23 段动作 × 正/侧/背 69 帧自检全部通过（0 碰撞、0 限位违规、控制台 0 报错）。
- **自制骨架与语义重定向**：标准版与小比例 / ChatGPT Q 版均先减面再绑定，绑定后不改顶点顺序；通过 3D 位置焊接 UV 缝 → 高置信区域测地种子（Dijkstra）→ 分区骨骼链权重 → 图热扩散平滑 → Top-4 归一化，写出标准 `JOINTS_0`/`WEIGHTS_0`；严禁分区权重交错 accessor、`_W0` 大小写不一致、独立表情贴片或自定义 shader。重定向按语义骨骼名映射、+Z→+X 坐标系共轭校正、相对 rest 的四元数 slerp 与关节欧拉限位烘焙进 GLB；ChatGPT Q 版经临时套用六视角自检发现龙翼被头部拖拽、摆臂穿发与动作扭曲后，新增独立龙翼骨与头发/裙摆分区并重做曲线，最终各角度 0 穿模、0 扭曲。

### 壁纸站使用技巧

- 鼠标拖拽 360° 旋转，点击大肥鱼冒气泡；闲置 3 秒后控件自动淡出，只留纯净画面。
- `F` 全屏 · `空格` 暂停/恢复自转 · `A` 环境音 · `S` 保存壁纸 · `R` 重置视角 · `H` 锁定/隐藏控件 · `C` 切换动作。
- 网址加 `?side=right` 或 `?side=left`：把角色移到一侧，给桌面图标留白；`?clip=sleep` 指定初始动作。
- 「保存壁纸」直接导出当前视角的高清 PNG（1920×1080 / 2560×1440 / 3840×2160），背景光效一并烘焙进图片。

## 目录结构

```text
index.html                      # 站点入口（跳转至壁纸站，便于 GitHub Pages 直接托管）
da-feiyu-3d/
  wallpaper.html                # 全屏深海动态壁纸站（独立页面）
  index.html                    # 3D 可旋转展厅主页面
  assets/大肥鱼.glb              # 真实 Q 版 GLB 模型（24.6 MB，含 12 张贴图 / 9 套蒙皮 / 16 段动画 / 4 组表情网格）
  assets/deepseek-classic-web.glb    # 标准版轻量化原版 GLB（7.94 MB，静态对照，贴图未改）
  assets/deepseek-classic-rigged.glb # 标准版绑定版（13.15 MB，31 骨 + 23 动作 + 中性无笑容底图）
  assets/deepseek-short-web.glb      # DeepSeek 小比例绑定版（12.03 MB，31 骨 + 23 动作）
  assets/chatgpt-chibi-web.glb       # ChatGPT Q 版适配绑定版（11.87 MB，32 骨含龙翼 + 23 动作）
  models/registry.json          # 统一角色注册表（GLB / 动作库 / 表情集 / 台词 / 机位 / 能力标签）
  js/character-engine.js        # 统一引擎：表情系统、动作库、关节限位、自碰撞与静态降级
  vendor/                       # 本地化 Three.js r183 及 GLTFLoader / OrbitControls / RoomEnvironment
  preview-3d.png                # 展厅正面预览图
  preview-rotated.png           # 拖拽旋转后的预览图
  preview-expressions.png       # 6 种表情自检对比图
  preview-actions.png           # 自制与原生动作姿态对比图
  deepseek-classic.html         # 【失败品】旧标准版静态展厅（无骨骼/表情，仅存档）
  deepseek-mini.html            # 【失败品】迷你动作版（表情错位/动作撕裂，仅存档）
  assets/deepseek-mini-web.glb  # 【失败品】Q 版小型化标准模型（9.12 MB）
  assets/mini-anim.json         # 【失败品】提取的 16 套关节与表情关键帧（1.24 MB）
  preview-classic.png / -back.png / preview-mini.png # 【失败品】存档预览图
da-feiyu-medusae/
  index.html                    # 旧入口跳转页
  2d-sim.html                   # 2D Verlet 软体粒子模拟版（单文件离线可运行）
  preview.png                   # 2D 版预览图
NOTICE.md                       # 第三方署名与许可说明
LICENSE                         # AGPL-3.0
```

## 本地运行

由于使用了 ES Module 与 `fetch()` 加载 GLB，需要通过 HTTP 静态服务打开（直接双击 `file://` 会被浏览器 CORS 拦截）：

```bash
python -m http.server 8765
# 壁纸站   http://127.0.0.1:8765/da-feiyu-3d/wallpaper.html
# Q版展厅  http://127.0.0.1:8765/da-feiyu-3d/index.html
# 失败品   http://127.0.0.1:8765/da-feiyu-3d/deepseek-classic.html
# 失败品   http://127.0.0.1:8765/da-feiyu-3d/deepseek-mini.html
```

模型、贴图与 Three.js 依赖均已本地化，**运行时无需联网**。2D 版 `da-feiyu-medusae/2d-sim.html` 为单文件，可直接双击打开。

启用 GitHub Pages：仓库 Settings → Pages → Source 选择 `main` 分支根目录。

## 展厅交互说明

| 操作 | 效果 |
|---|---|
| 鼠标左键拖拽 | 360° 旋转模型（OrbitControls） |
| 滚轮 | 缩放视角 |
| 点击模型 | 戳一戳：弹跳、台词气泡、气泡音效 |
| 下拉菜单 | 切换角色 / 版本、23 段动作（16 原生 + 7 自制，自制带 ★ 前缀）、6 种表情 |
| `1`~`4` | 正面 / 侧面 / 背面 / 俯视机位 |
| `R` / `U` / `P` / `O` / `S` | 自动旋转 / 浮尘 / 光效 / 音效 / 保存 1920×1080 壁纸 |
| `E` | 循环切换表情 |
| 「重置视角」 | 恢复初始机位 |

## 技术要点

- **3D 壁纸站与统一展厅**：Three.js r183 + GLTFLoader + OrbitControls + RoomEnvironment；真实蒙皮动画与 47 万三角面模型；`models/registry.json` 驱动角色注册表，统一加载 GLB / 动作库 / 表情集 / 台词 / 机位，自动检测骨骼与 morph target 并静态降级；深海渐变天空盒、光晕地台、柔光浮尘、点击射线拾取与 WebAudio 合成音效；壁纸站支持 1080P / 2K / 4K 离屏重绘导出 PNG。
- **2D 软体模拟（保留版）**：复刻原 `particulate-medusae` 的 Verlet 积分、207 条距离约束、软钉约束、伞盖式节律脉动与上浮、点排斥力、固定步长插值、浮尘粒子与 WebAudio 合成音效；以 Canvas 2D 绘制 Q 版大肥鱼（蓝色渐变长发、呆毛、鲸鱼耳鳍、蓝白女仆装、鲸尾、白饭碗）。

## 署名与许可

- 场景代码与本站编排：**AGPL-3.0**（见 `LICENSE`）
- `assets/大肥鱼.glb` 及角色形象：**CC BY-NC-SA 4.0**，版权归 PekolandBBQ，详见 `NOTICE.md`
- DeepSeek 标准版 / 小比例、ChatGPT Q 版衍生 GLB：**CC BY-NC-SA 4.0**，原型/设计署名见 `NOTICE.md`（上善无形、ZipZipPipe、AI Girls 3D）；本站改动为减面、修平笑容、自制骨架与动作重定向
- 原软体水母作品 **© Ash Weeks**，`particulate-medusae` 采用 The Artistic License 2.0
- Three.js 采用 MIT License
