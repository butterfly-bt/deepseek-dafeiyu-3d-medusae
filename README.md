# 大肥鱼 3D · 深海动态壁纸 & 可旋转展厅

以 [jpweeks/particulate-medusae](https://github.com/jpweeks/particulate-medusae) 的深海粒子软体艺术架构为蓝本，使用 [PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model](https://github.com/PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model) 发布的真实 Q 版「大肥鱼」GLB 模型（蓝鲸女仆，含多段动画）制作的全屏壁纸站与 3D 展厅，并保留了最初的 2D Verlet 软体粒子模拟版。另保留两个基于标准模型的**失败品**页面，仅作存档对照，不推荐使用。

> 大肥鱼形象源自「溟月」（原型作者：上善无形）及 ZipZipPipe 的女仆鲸鱼娘二创，属社区非官方形象，非 DeepSeek 官方角色。

## 在线页面（共 4 个，与还原前数量一致）

| 页面 | 地址（GitHub Pages） | 状态与说明 |
|---|---|---|
| **深海动态壁纸站**（根目录入口） | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/ | ✅ 正式版：仿原作 Medusae 的全屏沉浸式艺术页，无面板、控件闲置自动隐藏、缓慢自转、浮尘与光束、点击冒气泡，可一键导出 1080P / 2K / 4K PNG 壁纸 |
| **Q 版 3D 动画展厅** | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/da-feiyu-3d/index.html | ✅ 正式版：真实 Q 版 GLB，16 段原生骨骼动画菜单、性能统计、光效与音效开关 |
| **DeepSeek 标准版展厅** | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/da-feiyu-3d/deepseek-classic.html | ❌ **失败品（已废弃）**：标准版静态网格无骨骼、无表情，仅作存档对照，页面顶部已标注 |
| **DeepSeek 迷你动作版** | https://butterfly-bt.github.io/deepseek-dafeiyu-3d-medusae/da-feiyu-3d/deepseek-mini.html | ❌ **失败品（已废弃）**：分区权重重定向存在表情错位与动作撕裂，仅作存档对照，页面顶部已标注 |

![大肥鱼 3D 展厅](da-feiyu-3d/preview-3d.png)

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
  assets/大肥鱼.glb              # 真实 GLB 模型（24.6 MB，含 12 张贴图 / 9 套蒙皮 / 16 段动画）
  vendor/                       # 本地化 Three.js r183 及 GLTFLoader / OrbitControls / RoomEnvironment
  preview-3d.png                # 展厅正面预览图
  preview-rotated.png           # 拖拽旋转后的预览图
  deepseek-classic.html         # 【失败品】标准版静态展厅（无骨骼/表情，仅存档）
  deepseek-mini.html            # 【失败品】迷你动作版（表情错位/动作撕裂，仅存档）
  assets/deepseek-classic-web.glb # 【失败品】标准版轻量化 GLB（7.94 MB）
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
| 下拉菜单 | 切换 16 段骨骼动画（idle / walk / read / sleep / fish / pet …） |
| `R` / `U` / `P` / `O` | 自动旋转 / 浮尘 / 光效 / 音效开关 |
| 「重置视角」 | 恢复初始机位 |

## 技术要点

- **3D 壁纸站与展厅**：Three.js r183 + GLTFLoader + OrbitControls + RoomEnvironment；真实蒙皮动画与 47 万三角面模型；深海渐变天空盒、光晕地台、柔光浮尘、点击射线拾取与 WebAudio 合成音效；壁纸站支持高分辨率离屏重绘导出 PNG。
- **2D 软体模拟（保留版）**：复刻原 `particulate-medusae` 的 Verlet 积分、207 条距离约束、软钉约束、伞盖式节律脉动与上浮、点排斥力、固定步长插值、浮尘粒子与 WebAudio 合成音效；以 Canvas 2D 绘制 Q 版大肥鱼（蓝色渐变长发、呆毛、鲸鱼耳鳍、蓝白女仆装、鲸尾、白饭碗）。

## 署名与许可

- 场景代码与本站编排：**AGPL-3.0**（见 `LICENSE`）
- `assets/大肥鱼.glb` 及角色形象：**CC BY-NC-SA 4.0**，版权归 PekolandBBQ，详见 `NOTICE.md`
- 原软体水母作品 **© Ash Weeks**，`particulate-medusae` 采用 The Artistic License 2.0
- Three.js 采用 MIT License
