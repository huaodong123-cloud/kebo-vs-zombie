# 🏀 Kobe vs Zombies

> Mamba Forever —— 致敬科比·布莱恩特

一款 Electron + Three.js 3D 桌面动作游戏。操控科比，用肘击、篮球砸和曼巴时刻对抗源源不断的僵尸，挑战 4 个 Boss，用金币升级技能、购买皮肤。

---

## 🎮 玩法

| 操作 | 动作 |
|------|------|
| WASD | 移动 |
| 鼠标左键 | 肘击（近战 360° 范围伤害 + 击退） |
| 鼠标右键 | 篮球砸（直线穿透多个敌人） |
| 空格键 | 曼巴时刻（持续 5s，技能 CD -60%，移速 +30%） |
| Esc | 暂停 |

---

## 🧟 敌人

| 类型 | 特点 |
|------|------|
| 普通僵尸 | 基础敌人，速度慢 |
| 胖僵尸 | 血量高，死亡时会爆炸伤害周围 |
| 跑尸 | 速度快，会周期性冲刺 |
| 巨尸 | 血厚，远程喷射毒液 |

---

## 👑 Boss

| 关卡 | Boss | 技能 |
|------|------|------|
| 1 · 庭院球场 | 🕺 蔡徐坤 | 篮球舞步 + 鸡你太美（召唤粉丝僵尸） |
| 2 · 街头球场 | 👑 詹姆斯 | 坦克冲撞 + 战斧劈扣 |
| 3 · 殿堂球馆 | 🐐 乔丹 | 后仰跳投 + 空中滞停（短暂无敌） |
| 4 · 空港停机坪 | 🚁 直升机 | 机枪扫射 + 空投增援 + 螺旋桨飓风 |

---

## 💰 经济系统

- 击杀僵尸掉落金币（10~50）
- Boss 掉落 500~1000 金币
- 3 个技能各 5 级可升级
- 4 款科比皮肤可购买

---

## 🛠️ 技术栈

| 层 | 技术 |
|---|------|
| 桌面外壳 | Electron |
| 3D 渲染 | Three.js |
| 物理引擎 | Cannon-es |
| UI | React 18 + Ant Design 5 + TypeScript |
| 状态管理 | Zustand |
| 音效 | Web Audio API（程序生成） |
| 打包 | electron-builder |

---

## 🚀 开发指南

```bash
# 克隆项目
cd D:\workspace\develop\2026-06\kobe-vs-zombies

# 安装依赖
npm install

# 开发模式启动
npm run dev

# 构建生产版本
npm run build

# 打包 Windows exe
npm run dist
```

---

## 📂 项目结构

```
src/
├── game/
│   ├── engine/          # 渲染引擎、场景、摄像机、输入、游戏循环
│   ├── entities/        # 实体：Kobe、僵尸、Boss、金币掉落
│   ├── models/          # 程序化 3D 建模（全部几何体生成）
│   ├── skills/          # 三个技能：肘击、篮球砸、曼巴时刻
│   ├── physics/         # Cannon-es 物理世界 + 碰撞处理
│   ├── ai/              # 僵尸 AI + Boss AI
│   └── levels/          # 关卡配置 + 关卡管理器
├── ui/
│   ├── menus/           # 主菜单、关卡选择
│   ├── hud/             # 游戏内 HUD（血量、技能 CD、金币）
│   ├── shop/            # 商店（技能升级、皮肤购买）
│   └── components/      # GameCanvas、胜负面板、暂停
├── store/               # Zustand 状态（gameStore + progressStore）
└── utils/               # 常量、音效管理
```

---

## 🎨 程序化建模

所有角色模型均由 Three.js 几何体程序化构建，无任何外部 3D 模型文件：

- **科比**：紫色圆柱身体 + 球头 + 金色发带环 + 24 号贴片 + 手臂篮球
- **僵尸**：按类型不同，包括球形胖僵尸、前倾跑尸、带背刺巨尸
- **Boss**：蔡徐坤（发型方块）、詹姆斯（大臂+头带）、乔丹（光头+23号）、直升机（旋转叶片+起落架）

---

## 📝 开发日志

全部 11 步开发计划已完成，详见 `docs/superpowers/plans/2026-06-16-kobe-vs-zombies-plan.md`。

设计文档见 `docs/superpowers/specs/2026-06-16-kobe-vs-zombies-design.md`。

---

*Built with ❤️ and Three.js — Mamba out.*
