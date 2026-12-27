# 第三方资产署名与许可声明

本项目包含以下第三方作品或衍生资产，请按各自许可使用。

## 1. DeepSeek 鲸鱼女仆 · 标准版 3D 模型

- 来源：[dora2114/ai-girls-3d](https://github.com/dora2114/ai-girls-3d)（v1.0.0，`deepseek-classic.glb`，SHA-256 `97e6f53654606d5b38824957013aef253e5f8092f15ae0a14b740ae3daf367ed`）
- 本地文件：`da-feiyu-3d/assets/deepseek-classic-web.glb`（由原版经减面与贴图压缩得到的网页优化版：4,996,674 → 224,835 三角面，4096² → 2048² JPEG）
- 许可：**Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**
  https://creativecommons.org/licenses/by-nc-sa/4.0/
- 署名：DeepSeek 鲸鱼女仆 · 标准版 / 角色原型 **上善无形**（https://space.bilibili.com/4456176），DeepSeek 元素与女仆装设计 **ZipZipPipe**（https://www.pixiv.net/users/18604994），3D 改编 **AI Girls 3D**（Tripo）。非官方同人作品，限非商业使用；分享改作须沿用同一许可并注明修改。
- 本仓库对模型进行了减面与贴图压缩以便网页实时渲染，未改动角色造型与配色；并基于网页版衍生出 `da-feiyu-3d/assets/deepseek-mini-web.glb`（Q 版头身比缩放、正面朝向烘焙与顶点分区权重，造型与贴图未替换），该衍生文件同样按 CC BY-NC-SA 4.0 分发。

## 2. 大肥鱼 Q 版 3D 模型

- 来源：[PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model](https://github.com/PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model)（v1.0.2，`dafeiyu-maid.glb`）
- 本地文件：`da-feiyu-3d/assets/大肥鱼.glb`
- 许可：**Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**
  https://creativecommons.org/licenses/by-nc-sa/4.0/
- 形象源流：原型「溟月」由**上善无形**创作；女仆鲸鱼娘二创由 **ZipZipPipe** 设计；Q 版 3D 模型由 **PekolandBBQ** 制作并发布。属社区二创，非 DeepSeek 官方角色。
- 本仓库原样再分发 `大肥鱼.glb`，并从中提取 16 套关节/表情关键帧至 `da-feiyu-3d/assets/mini-anim.json` 用于驱动标准版迷你模型；原模型网格、贴图与骨骼数据未修改。

## 3. 原软体水母项目

- 来源：[jpweeks/particulate-medusae](https://github.com/jpweeks/particulate-medusae)
- 作者：**Ash Weeks** (milcktoast)
- 许可：**The Artistic License 2.0**
- 本项目参考其物理架构（Verlet 粒子、距离约束、脉动节律、排斥力、固定步长插值）与深海视觉氛围，未复制其源代码，2D 版为独立重写实现。

## 4. Three.js 及示例模块

- 来源：[mrdoob/three.js](https://github.com/mrdoob/three.js) r183（`three.module.js`、`three.core.js`、`GLTFLoader.js`、`OrbitControls.js`、`RoomEnvironment.js`、`BufferGeometryUtils.js`、`SkeletonUtils.js`）
- 许可：**MIT License**
  https://github.com/mrdoob/three.js/blob/master/LICENSE

## 5. 本项目自有代码

- 场景编排、交互控制、2D 软体模拟实现：见根目录 `LICENSE`（AGPL-3.0）。
- 注意：AGPL-3.0 适用于本项目自有代码，不覆盖上述第三方资产；模型资产仍按 CC BY-NC-SA 4.0 使用，不得用于商业用途。
