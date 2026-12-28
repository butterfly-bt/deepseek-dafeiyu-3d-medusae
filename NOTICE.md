# 第三方资产署名与许可声明

本项目包含以下第三方作品或衍生资产，请按各自许可使用。

## 1. DeepSeek 鲸鱼女仆 · 标准版 3D 模型

- 来源：[dora2114/ai-girls-3d](https://github.com/dora2114/ai-girls-3d)（v1.0.0，`deepseek-classic.glb`，SHA-256 `97e6f53654606d5b38824957013aef253e5f8092f15ae0a14b740ae3daf367ed`）
- 本地文件：`da-feiyu-3d/assets/deepseek-classic-web.glb`（由原版经减面与贴图压缩得到的网页优化版：4,996,674 → 224,835 三角面，4096² → 2048² JPEG）
- 许可：**Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**
  https://creativecommons.org/licenses/by-nc-sa/4.0/
- 署名：DeepSeek 鲸鱼女仆 · 标准版 / 角色原型 **上善无形**（https://space.bilibili.com/4456176），DeepSeek 元素与女仆装设计 **ZipZipPipe**（https://www.pixiv.net/users/18604994），3D 改编 **AI Girls 3D**（Tripo）。非官方同人作品，限非商业使用；分享改作须沿用同一许可并注明修改。
- 本仓库对模型进行了减面与贴图压缩以便网页实时渲染，未改动角色造型与配色；并基于网页版衍生出 `da-feiyu-3d/assets/deepseek-mini-web.glb`（历史失败品，顶点分区权重方案，仅存档），该衍生文件同样按 CC BY-NC-SA 4.0 分发。
- 另基于 `deepseek-classic-web.glb` 制作 `da-feiyu-3d/assets/deepseek-classic-rigged.glb`：仅局部修平嘴部笑弧为中性无表情（其余贴图与颜色逐像素不变），按标准版真实体型自制 31 骨骨架，**按拓扑/部件显式权重**（非整模自动权重/热扩散，每顶点最多 4 骨并归一化）绑定，并烘焙 23 段语义重定向动作；原 UV、材质槽、造型与顶点顺序未改。

## 1b. DeepSeek 鲸鱼女仆 · 小比例 3D 模型

- 来源：[dora2114/ai-girls-3d](https://github.com/dora2114/ai-girls-3d)（v1.0.0，`deepseek-short.glb`，4,930,646 三角面，SHA-256 `7a13548215335e15cd10df56197450af7aad78aafb3c4ee4854c1424215749bd`）
- 本地文件：`da-feiyu-3d/assets/deepseek-short-web.glb`（减面至 221,859 三角面、贴图压缩至 2048² 后按矮比例自制 31 骨骨架、按部件显式权重绑定与 23 段动作）
- 许可：**CC BY-NC-SA 4.0**
- 署名：DeepSeek 鲸鱼女仆 · 小比例 / 角色原型 **上善无形**，女仆二设 **ZipZipPipe**，3D 改编 **AI Girls 3D**（Tripo）；改作：减面、自制适配骨架与动作重定向。

## 1c. ChatGPT 白龙娘 · Q 版 3D 模型

- 来源：[dora2114/ai-girls-3d](https://github.com/dora2114/ai-girls-3d)（v1.0.0，`chatgpt-chibi.glb`，4,834,464 三角面，SHA-256 `ed05cab1901e356135d0bfb3fbc0152d941155b5ab38d4280c165fc5e162cf65`）
- 本地文件：`da-feiyu-3d/assets/chatgpt-chibi-web.glb`（减面至 217,548 三角面、贴图压缩至 2048² 后按真实体型自制 32 骨适配骨架，含独立龙翼骨，按部件显式权重绑定，与 23 段校正动作）
- 许可：**CC BY-NC-SA 4.0**（原仓库标注「署名 · 非商业」；本仓库按同一非商业署名要求沿用）
- 署名：ChatGPT 白龙娘 · Q 版 / 角色设计 **ZipZipPipe**，3D 改编 **AI Girls 3D**（Tripo）；改作：减面、自制龙翼/头发/裙摆适配骨架与动作重定向。

## 2. 大肥鱼 Q 版 3D 模型

- 来源：[PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model](https://github.com/PekolandBBQ/Deepseek-Dafeiyu-Chibi-3D-Model)（v1.0.2，`dafeiyu-maid.glb`）
- 本地文件：`da-feiyu-3d/assets/大肥鱼.glb`
- 许可：**Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**
  https://creativecommons.org/licenses/by-nc-sa/4.0/
- 形象源流：原型「溟月」由**上善无形**创作；女仆鲸鱼娘二创由 **ZipZipPipe** 设计；Q 版 3D 模型由 **PekolandBBQ** 制作并发布。属社区二创，非 DeepSeek 官方角色。
- 本仓库再分发 `大肥鱼.glb`，并从中提取 16 套关节/表情关键帧至 `da-feiyu-3d/assets/mini-anim.json` 用于驱动标准版迷你模型。**改动说明**：为修复待机眨眼时的蓝白眼球残影，仅将 `Blink`(tex#3) 与 `ClosedEyes`(tex#2) 贴图中闭眼睑区域用同 UV 的 `Smile`(tex#1) 闭眼睑像素合成覆盖（羽化 9px），其余贴图、网格、骨骼与动画数据未改动；分享该改作须沿用 CC BY-NC-SA 4.0 并注明修改。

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
