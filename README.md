# DeepSeek 鲸鱼女仆 · 标准版 3D & 大肥鱼 3D 深海壁纸

以 [jpweeks/particulate-medusae](https://github.com/jpweeks/particulate-medusae) 的深海粒子艺术氛围为蓝本，先后接入两套真实 GLB 模型：

- **标准版 · 迷你动作版**（当前根入口）：将标准版模型离线 Q 版小型化并写入分区顶点权重，重定向 Q 版 16 套动作与自动表情
- **标准版**：[dora2114/ai-girls-3d](https://github.com/dora2114/ai-girls-3d) 的 `deepseek-classic.glb`（长身比例、金色蝴蝶结、背后鲸尾，静态无骨骼）
- **Q 版动画版**：[PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model](https://github.com/PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model) 的 `大肥鱼.glb`（二头身、16 段骨骼动画）—— 动作与表情数据源、动态壁纸站与动画展厅
- 另保留最初的 2D Verlet 软体粒子模拟版

> 大肥鱼形象源自「溟月」（原型作者：上善无形）及 ZipZipPipe 的女仆鲸鱼娘二创，属社区非官方形象，非 DeepSeek 官方角色。

## 在线页面（GitHub Pages）

| 页面 | 地址 | 说明 |
|---|---|---|
| **DeepSeek 迷你动作版 · 16 套动作 + 自动表情**（根目录入口） | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/ | 标准模型 Q 版小型化、重定向 Q 版 16 套动作，自动眨眼与动作联动表情，360° 旋转与壁纸导出 |
| **DeepSeek 标准版 · 3D 可旋转展厅** | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/da-feiyu-3d/deepseek-classic.html | 标准比例真实 GLB，鼠标 360° 旋转、四向快捷视角、线框、浮尘、光效 |
| **深海动态壁纸站** | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/da-feiyu-3d/wallpaper.html | 仿原作 Medusae 的全屏沉浸页：控件闲置自动隐藏、缓慢自转、1080P / 2K / 4K PNG 壁纸导出 |
| **Q 版 3D 动画展厅** | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/da-feiyu-3d/index.html | 16 段骨骼动画菜单、性能统计、光效与音效开关 |

![DeepSeek 迷你动作版](da-feiyu-3d/preview-mini.png)

![DeepSeek 标准版正面](da-feiyu-3d/preview-classic.png)

### 标准版展厅交互

| 操作 | 效果 |
|---|---|
| 鼠标左键拖拽 / 滚轮 | 360° 环绕旋转 / 缩放 |
| 正面 · 侧面 · 背面 · 俯视 | 平滑过渡到对应视角（快捷键 `1`~`4`） |
| 点击模型 | 轻轻弹动、台词气泡与气泡音效 |
| `R` / `U` / `P` / `W` | 自动旋转 / 浮尘 / 光效 / 线框开关 |
| `S` | 导出当前视角 1920×1080 PNG 壁纸 |

**关于减面**：原版 `deepseek-classic.glb` 为 4,996,674 三角面、4096² 贴图、140.4 MiB（SHA-256 `97e6f53654606d5b38824957013aef253e5f8092f15ae0a14b740ae3daf367ed`），网页版使用经 meshoptimizer 减面 + 2048² 贴图压缩的 `deepseek-classic-web.glb`（224,835 三角面、7.94 MiB），保留完整造型与配色，可在浏览器中流畅实时旋转。原版请从 [发布页](https://github.com/dora2114/ai-girls-3d/releases/tag/v1.0.0) 下载。

## 目录结构

```text
index.html                              # 站点入口（跳转至迷你动作版）
da-feiyu-3d/
  deepseek-mini.html                    # 标准模型迷你动作版（当前默认入口，16 套动作 + 表情）
  assets/deepseek-mini-web.glb          # Q 版小型化标准模型（9.12 MB / 224,835 三角面 / 8 分区权重）
  assets/mini-anim.json                 # 从 Q 版 GLB 提取的 16 套关节与表情关键帧（1.24 MB）
  deepseek-classic.html                 # 标准比例 3D 可旋转展厅
  assets/deepseek-classic-web.glb       # 标准版轻量化 GLB（7.94 MB / 224,835 三角面）
  wallpaper.html                        # Q 版全屏深海动态壁纸站
  index.html                            # Q 版 3D 动画展厅
  assets/大肥鱼.glb                     # Q 版真实 GLB（24.6 MB / 16 段动画）
  vendor/                               # 本地化 Three.js r183 及加载器/控制器
  preview-classic.png / -back.png       # 标准版正面与背面预览图
  preview-3d.png / preview-rotated.png  # Q 版展厅预览图
da-feiyu-medusae/
  index.html                            # 旧入口跳转页
  2d-sim.html                           # 2D Verlet 软体粒子模拟版（单文件离线可运行）
NOTICE.md                               # 第三方署名与许可说明
LICENSE                                 # AGPL-3.0
```

## 本地运行

因使用 ES Module 与 `fetch()` 加载 GLB，需通过 HTTP 静态服务打开（直接双击 `file://` 会被浏览器 CORS 拦截）：

```bash
python -m http.server 8765
# 迷你动作版 http://127.0.0.1:8765/da-feiyu-3d/deepseek-mini.html
# 标准版     http://127.0.0.1:8765/da-feiyu-3d/deepseek-classic.html
# 壁纸站  http://127.0.0.1:8765/da-feiyu-3d/wallpaper.html
# Q 版展厅 http://127.0.0.1:8765/da-feiyu-3d/index.html
```

模型、贴图与 Three.js 依赖均已本地化，**运行时无需联网**。2D 版 `da-feiyu-medusae/2d-sim.html` 为单文件，可直接双击打开。

启用 GitHub Pages：仓库 Settings → Pages → Source 选择 `main` 分支根目录。

## 技术要点

- **3D 展厅与壁纸**：Three.js r183 + GLTFLoader + OrbitControls + RoomEnvironment；深海渐变氛围、光晕地台、柔光浮尘、点击射线拾取与 WebAudio 合成音效；壁纸导出通过临时调整渲染器尺寸与相机纵横比离屏重绘。
- **标准版轻量化**：@gltf-transform/core + meshoptimizer 减面（ratio 0.045 / error 0.015），sharp 将 4096² 内嵌贴图压缩为 2048² JPEG。
- **迷你动作版重定向**：离线将标准模型绕 Y 轴烘焙为正面 +Z，做头大身小的 Q 版比例变形，为每个顶点写入 8 通道归一化分区权重（头 / 躯干 / 双臂 / 裙摆 / 双腿 / 鲸尾）；网页端通过 `onBeforeCompile` 注入顶点着色器，按部位枢轴矩阵叠加位移，实时播放从 Q 版 GLB 提取的 16 套关键帧；表情由 CanvasTexture 眼睑 / 笑眼 / 腮红 / 嘴型叠加层随头部矩阵运动，与 `blink` / `smile` / `smileBlink` 时间轴及自动眨眼联动，侧背视角自动淡出。
- **2D 软体模拟（保留版）**：复刻原 `particulate-medusae` 的 Verlet 积分、207 条距离约束、软钉约束、伞盖式节律脉动与上浮、点排斥力、固定步长插值、浮尘粒子与 WebAudio 合成音效。

## 署名与许可

- 场景代码与本站编排：**AGPL-3.0**（见 `LICENSE`）
- 标准版模型 `deepseek-classic-web.glb` 衍生自 **CC BY-NC-SA 4.0** 的 `deepseek-classic.glb`，详见 `NOTICE.md`
- Q 版模型 `assets/大肥鱼.glb`：**CC BY-NC-SA 4.0**，详见 `NOTICE.md`
- 原软体水母作品 **© Ash Weeks**，`particulate-medusae` 采用 The Artistic License 2.0
- Three.js 采用 MIT License
