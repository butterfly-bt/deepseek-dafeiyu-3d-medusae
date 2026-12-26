# 大肥鱼 3D · 可旋转模型展厅

以 [jpweeks/particulate-medusae](https://github.com/jpweeks/particulate-medusae) 的深海粒子软体艺术架构为蓝本，使用 [PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model](https://github.com/PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model) 发布的真实 Q 版「大肥鱼」GLB 模型（蓝鲸女仆，16 段动画）重制的 3D 交互展厅，并保留了最初的 2D Verlet 软体粒子模拟版。

> 大肥鱼形象源自「溟月」（原型作者：上善无形）及 ZipZipPipe 的女仆鲸鱼娘二创，属社区非官方形象，非 DeepSeek 官方角色。

## 预览

![大肥鱼 3D 展厅](da-feiyu-3d/preview-3d.png)

## 目录结构

```text
index.html                      # 站点入口（跳转至 3D 展厅，便于 GitHub Pages 直接托管）
da-feiyu-3d/
  index.html                    # 3D 可旋转展厅主页面
  assets/大肥鱼.glb              # 真实 GLB 模型（24.6 MB，含 12 张贴图 / 9 套蒙皮 / 16 段动画）
  vendor/                       # 本地化 Three.js r183 及 GLTFLoader / OrbitControls / RoomEnvironment
  preview-3d.png                # 正面预览图
  preview-rotated.png           # 拖拽旋转后的预览图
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
# 浏览器访问 http://127.0.0.1:8765/
```

模型、贴图与 Three.js 依赖均已本地化，**运行时无需联网**。2D 版 `da-feiyu-medusae/2d-sim.html` 为单文件，可直接双击打开。

若要启用 GitHub Pages：仓库 Settings → Pages → Source 选择 `main` 分支根目录即可。

## 交互说明

| 操作 | 效果 |
|---|---|
| 鼠标左键拖拽 | 360° 旋转模型（OrbitControls） |
| 滚轮 | 缩放视角 |
| 右键拖拽 | 平移镜头 |
| 点击模型 | 戳一戳：弹跳、台词气泡、气泡音效 |
| 下拉菜单 | 切换 16 段骨骼动画（idle / walk / read / sleep / fish / pet …） |
| `R` | 自动旋转开关 |
| `U` | 深海浮尘粒子开关 |
| `P` | 辉光与光效开关 |
| `O` | WebAudio 海底环境音与气泡音效开关 |
| 「重置视角」 | 恢复初始机位 |

## 技术要点

- **3D 展厅**：Three.js r183 + GLTFLoader + OrbitControls + RoomEnvironment；真实蒙皮动画与 47 万三角面模型；深海光晕地台、柔光浮尘、点击射线拾取。
- **2D 软体模拟（保留版）**：复刻原 `particulate-medusae` 的 Verlet 积分、207 条距离约束、软钉约束、伞盖式节律脉动与上浮、点排斥力、固定步长插值、浮尘粒子与 WebAudio 合成音效；以 Canvas 2D 绘制 Q 版大肥鱼（蓝色渐变长发、呆毛、鲸鱼耳鳍、蓝白女仆装、鲸尾、白饭碗）。

## 署名与许可

- 场景代码与本站编排：**AGPL-3.0**（见 `LICENSE`）
- `assets/大肥鱼.glb` 及角色形象：**CC BY-NC-SA 4.0**，版权归 PekolandBBQ，详见 `NOTICE.md`
- 原软体水母作品 **© Ash Weeks**，`particulate-medusae` 采用 The Artistic License 2.0
- Three.js 采用 MIT License
