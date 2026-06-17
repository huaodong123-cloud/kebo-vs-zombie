# Kobe vs Zombies Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an Electron + Three.js 3D desktop action game where Kobe fights waves of zombies across 4 levels with unique bosses.

**Architecture:** Electron shell hosts a React 18 UI layer (menus, HUD, shop) and a Three.js game engine (rendering, physics, AI). Zustand bridges the two — game writes state, React subscribes. All 3D models are procedural geometry. Physics via Cannon-es.

**Tech Stack:** Electron 28, React 18 + TypeScript, Three.js, Cannon-es, Zustand, Howler.js, Ant Design 5, Vite, electron-builder

**Project root:** `D:\workspace\develop\2026-06\kobe-vs-zombies`

---

## Task 0: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `electron/main.ts`
- Create: `electron/preload.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `electron-builder.yml`

- [ ] **Step 1: Initialize package.json**

```bash
cd /d/workspace/develop/2026-06/kobe-vs-zombies
npm init -y
```

- [ ] **Step 2: Install dependencies**

```bash
npm install react react-dom antd zustand three cannon-es howler
npm install -D typescript @types/react @types/react-dom @types/three vite @vitejs/plugin-react electron electron-builder concurrently wait-on cross-env
```

- [ ] **Step 3: Write tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "dist",
    "rootDir": ".",
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src", "electron"]
}
```

- [ ] **Step 4: Write vite.config.ts**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') }
  },
  build: {
    outDir: 'dist-renderer',
    emptyOutDir: true
  },
  server: { port: 5173 }
});
```

- [ ] **Step 5: Write electron/main.ts**

```typescript
import { app, BrowserWindow } from 'electron';
import path from 'path';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    resizable: true,
    fullscreenable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist-renderer/index.html'));
  }
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
```

- [ ] **Step 6: Write index.html**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kobe vs Zombies</title>
  <style>* { margin: 0; padding: 0; box-sizing: border-box; } body { overflow: hidden; background: #000; }</style>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

- [ ] **Step 7: Write src/main.tsx**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>
);
```

- [ ] **Step 8: Write minimal src/App.tsx**

```tsx
import { ConfigProvider } from 'antd';

export default function App() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#722ed1' } }}>
      <div style={{ width: '100vw', height: '100vh', background: '#1a1a2e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
        Kobe vs Zombies — Ready
      </div>
    </ConfigProvider>
  );
}
```

- [ ] **Step 9: Add npm scripts to package.json**

```json
{
  "scripts": {
    "dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && cross-env NODE_ENV=development electron .\"",
    "build": "vite build && tsc -p tsconfig.electron.json && electron-builder",
    "preview": "vite preview"
  },
  "main": "electron/main.js"
}
```

- [ ] **Step 10: Verify dev startup**

```bash
npm run dev
```

Expected: Electron window opens showing "Kobe vs Zombies — Ready" centered purple text on dark background.

- [ ] **Step 11: Commit**

```bash
cd /d/workspace/develop/2026-06/kobe-vs-zombies
git init
git add -A
git commit -m "chore: scaffold Electron + React + Three.js project"
```

---

## Task 1: Base Rendering Engine

**Files:**
- Create: `src/game/engine/SceneManager.ts`
- Create: `src/game/engine/CameraManager.ts`
- Create: `src/game/engine/InputManager.ts`
- Create: `src/game/engine/GameLoop.ts`
- Create: `src/ui/components/GameCanvas.tsx`
- Create: `src/utils/constants.ts`
- Modify: `src/App.tsx`

- [ ] **Step 1: Write constants**

```typescript
// src/utils/constants.ts
export const GAME = {
  ARENA_WIDTH: 40,
  ARENA_HEIGHT: 40,
  PLAYER_SPEED: 8,
  PLAYER_MAX_HP: 100,
  FPS: 60,
  PHYSICS_STEP: 1 / 60,
};

export const SKILLS = {
  ELBOW: { baseDamage: 30, baseCooldown: 2, range: 3, knockback: 5, maxLevel: 5 },
  BALL: { baseDamage: 50, baseCooldown: 5, speed: 20, pierce: 3, maxLevel: 5 },
  MAMBA: { baseCooldown: 30, duration: 5, cdReduction: 0.6, speedBoost: 0.3, maxLevel: 5 },
};

export const ZOMBIE_TYPES = {
  NORMAL: { hp: 50, speed: 1.0, damage: 10, gold: 10, color: 0x2d5a1e },
  FAT: { hp: 150, speed: 0.5, damage: 20, gold: 20, color: 0x4a6b2a, explode: true, explodeDamage: 50, explodeRange: 3 },
  RUNNER: { hp: 80, speed: 2.0, damage: 15, gold: 15, color: 0x6b8e23, dashCooldown: 3 },
  GIANT: { hp: 200, speed: 0.8, damage: 25, gold: 50, color: 0x8b0000, spitCooldown: 4, spitDamage: 30 },
};

export const LEVELS = {
  1: { name: '庭院球场', boss: '蔡徐坤', waves: 5, zombiesPerWave: [5, 8, 10, 12, 15] },
  2: { name: '街头球场', boss: '詹姆斯', waves: 5, zombiesPerWave: [8, 10, 12, 15, 18] },
  3: { name: '殿堂球馆', boss: '乔丹', waves: 5, zombiesPerWave: [10, 13, 15, 18, 20] },
  4: { name: '空港停机坪', boss: '直升机', waves: 5, zombiesPerWave: [12, 15, 18, 20, 25] },
};

export const BOSSES = {
  '蔡徐坤': { hp: 500, damage: 20, speed: 2.0, gold: 500 },
  '詹姆斯': { hp: 800, damage: 35, speed: 2.5, gold: 500 },
  '乔丹': { hp: 1000, damage: 50, speed: 1.8, gold: 500 },
  '直升机': { hp: 2000, damage: 40, speed: 1.5, gold: 1000 },
};

export const UPGRADE_COSTS = [0, 100, 300, 600, 1000, 1500]; // index = target level
export const SKIN_COST = 2000;
```

- [ ] **Step 2: Write SceneManager**

```typescript
// src/game/engine/SceneManager.ts
import * as THREE from 'three';
import { GAME } from '@/utils/constants';

export class SceneManager {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  clock: THREE.Clock;
  ground!: THREE.Mesh;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);
    this.scene.fog = new THREE.Fog(0x1a1a2e, 30, 80);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.clock = new THREE.Clock();

    this.setupLighting();
    this.createGround();
  }

  private setupLighting() {
    const ambient = new THREE.AmbientLight(0x404060, 0.5);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffeedd, 1.2);
    dirLight.position.set(0, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.left = -30;
    dirLight.shadow.camera.right = 30;
    dirLight.shadow.camera.top = 30;
    dirLight.shadow.camera.bottom = -30;
    this.scene.add(dirLight);

    // Basketball court orange sidelights
    const courtLight1 = new THREE.PointLight(0xff6b35, 0.6, 30);
    courtLight1.position.set(-15, 3, 0);
    this.scene.add(courtLight1);
    const courtLight2 = new THREE.PointLight(0xff6b35, 0.6, 30);
    courtLight2.position.set(15, 3, 0);
    this.scene.add(courtLight2);
  }

  private createGround() {
    // Basketball court floor
    const floorGeo = new THREE.PlaneGeometry(GAME.ARENA_WIDTH, GAME.ARENA_HEIGHT);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xc4843b, roughness: 0.4 });
    this.ground = new THREE.Mesh(floorGeo, floorMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    // Court lines
    const courtBorder = new THREE.Mesh(
      new THREE.PlaneGeometry(GAME.ARENA_WIDTH - 1, GAME.ARENA_HEIGHT - 1),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.15 })
    );
    courtBorder.rotation.x = -Math.PI / 2;
    courtBorder.position.y = 0.01;
    this.scene.add(courtBorder);

    // Center circle
    const circleGeo = new THREE.RingGeometry(3, 3.2, 64);
    const circleMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.3 });
    const circle = new THREE.Mesh(circleGeo, circleMat);
    circle.rotation.x = -Math.PI / 2;
    circle.position.y = 0.02;
    this.scene.add(circle);

    // Center line
    const lineGeo = new THREE.PlaneGeometry(0.2, GAME.ARENA_HEIGHT - 2);
    const line = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.3 }));
    line.rotation.x = -Math.PI / 2;
    line.position.y = 0.02;
    this.scene.add(line);
  }

  onResize(width: number, height: number) {
    this.renderer.setSize(width, height);
  }

  getDelta(): number { return Math.min(this.clock.getDelta(), 0.05); }

  render() { this.renderer.render(this.scene, this.scene.children.find(c => c instanceof THREE.Camera) as THREE.Camera); }
}
```

- [ ] **Step 3: Write CameraManager**

```typescript
// src/game/engine/CameraManager.ts
import * as THREE from 'three';

export class CameraManager {
  camera: THREE.PerspectiveCamera;
  private target: THREE.Vector3 = new THREE.Vector3();
  private offset: THREE.Vector3 = new THREE.Vector3(0, 15, 12);

  constructor() {
    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 100);
    this.camera.position.set(0, 15, 12);
    this.camera.lookAt(0, 0, 0);
  }

  follow(target: THREE.Vector3, delta: number) {
    this.target.copy(target);
    const desired = this.target.clone().add(this.offset);
    this.camera.position.lerp(desired, 4 * delta);
    this.camera.lookAt(this.target);
  }

  onResize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
}
```

- [ ] **Step 4: Write InputManager**

```typescript
// src/game/engine/InputManager.ts
export class InputManager {
  keys: Set<string> = new Set();
  mouseButtons: Set<number> = new Set();
  mouseX = 0;
  mouseY = 0;
  private justPressed: Set<string> = new Set();

  constructor() {
    window.addEventListener('keydown', (e) => {
      if (!this.keys.has(e.code)) this.justPressed.add(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('mousedown', (e) => {
      this.mouseButtons.add(e.button);
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });
    window.addEventListener('mouseup', (e) => this.mouseButtons.delete(e.button));
    window.addEventListener('mousemove', (e) => { this.mouseX = e.clientX; this.mouseY = e.clientY; });
    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  isDown(code: string): boolean { return this.keys.has(code); }
  wasJustPressed(code: string): boolean { return this.justPressed.has(code); }
  isMouseDown(button: number): boolean { return this.mouseButtons.has(button); }
  clearFrame() { this.justPressed.clear(); }

  getMovement(): { x: number; z: number } {
    let x = 0, z = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) z += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    const len = Math.sqrt(x * x + z * z);
    if (len > 0) { x /= len; z /= len; }
    return { x, z };
  }
}
```

- [ ] **Step 5: Write GameLoop**

```typescript
// src/game/engine/GameLoop.ts
type UpdateFn = (delta: number) => void;
type RenderFn = () => void;

export class GameLoop {
  private rafId = 0;
  private running = false;
  private update: UpdateFn;
  private render: RenderFn;

  constructor(update: UpdateFn, render: RenderFn) {
    this.update = update;
    this.render = render;
  }

  start() {
    this.running = true;
    this.tick();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  private tick = () => {
    if (!this.running) return;
    this.update(1 / 60);
    this.render();
    this.rafId = requestAnimationFrame(this.tick);
  };
}
```

- [ ] **Step 6: Write GameCanvas component**

```tsx
// src/ui/components/GameCanvas.tsx
import { useEffect, useRef } from 'react';
import { SceneManager } from '@/game/engine/SceneManager';
import { CameraManager } from '@/game/engine/CameraManager';
import { InputManager } from '@/game/engine/InputManager';
import { GameLoop } from '@/game/engine/GameLoop';
import { useGameStore } from '@/store/gameStore';

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameState = useGameStore(s => s.gameState);

  useEffect(() => {
    if (gameState !== 'playing' || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const sceneManager = new SceneManager(canvas);
    const cameraManager = new CameraManager();
    const inputManager = new InputManager();

    sceneManager.scene.add(cameraManager.camera);

    const handleResize = () => {
      sceneManager.onResize(window.innerWidth, window.innerHeight);
      cameraManager.onResize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    const loop = new GameLoop(
      (delta) => {
        const move = inputManager.getMovement();
        // Movement will be handled by Player entity in later tasks
        cameraManager.follow(new THREE.Vector3(0, 0, 0), delta);
        inputManager.clearFrame();
      },
      () => sceneManager.render()
    );

    loop.start();

    return () => {
      loop.stop();
      window.removeEventListener('resize', handleResize);
    };
  }, [gameState]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', display: gameState === 'playing' ? 'block' : 'none' }}
    />
  );
}
```

- [ ] **Step 7: Create Zustand store skeleton**

```typescript
// src/store/gameStore.ts
import { create } from 'zustand';

export type GameState = 'menu' | 'playing' | 'paused' | 'victory' | 'defeat';

interface SkillState { level: number; cooldown: number; maxCooldown: number; damage: number; }

interface GameStore {
  gameState: GameState;
  playerHp: number;
  playerMaxHp: number;
  playerSpeed: number;
  gold: number;
  currentLevel: number;
  currentWave: number;
  skills: { elbowStrike: SkillState; ballThrow: SkillState; mambaMoment: SkillState };
  mambaActive: boolean;

  setGameState: (s: GameState) => void;
  setPlayerHp: (hp: number) => void;
  addGold: (n: number) => void;
  setLevel: (l: number) => void;
  setWave: (w: number) => void;
  updateCooldowns: (delta: number) => void;
  activateMamba: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: 'menu',
  playerHp: 100, playerMaxHp: 100, playerSpeed: 8,
  gold: 0, currentLevel: 1, currentWave: 1,
  skills: {
    elbowStrike: { level: 1, cooldown: 0, maxCooldown: 2, damage: 30 },
    ballThrow: { level: 1, cooldown: 0, maxCooldown: 5, damage: 50 },
    mambaMoment: { level: 1, cooldown: 0, maxCooldown: 30, damage: 0 },
  },
  mambaActive: false,

  setGameState: (s) => set({ gameState: s }),
  setPlayerHp: (hp) => set({ playerHp: Math.max(0, hp) }),
  addGold: (n) => set(s => ({ gold: s.gold + n })),
  setLevel: (l) => set({ currentLevel: l, currentWave: 1 }),
  setWave: (w) => set({ currentWave: w }),
  updateCooldowns: (delta) => set(s => {
    const cdMult = s.mambaActive ? (1 - s.skills.mambaMoment.level * 0.1) : 1;
    return {
      skills: {
        elbowStrike: { ...s.skills.elbowStrike, cooldown: Math.max(0, s.skills.elbowStrike.cooldown - delta * cdMult) },
        ballThrow: { ...s.skills.ballThrow, cooldown: Math.max(0, s.skills.ballThrow.cooldown - delta * cdMult) },
        mambaMoment: { ...s.skills.mambaMoment, cooldown: Math.max(0, s.skills.mambaMoment.cooldown - delta) },
      }
    };
  }),
  activateMamba: () => set(s => {
    if (s.skills.mambaMoment.cooldown > 0 || s.mambaActive) return {};
    const dur = 5 + s.skills.mambaMoment.level * 0.5;
    setTimeout(() => { useGameStore.setState({ mambaActive: false }); }, dur * 1000);
    return { mambaActive: true, skills: { ...s.skills, mambaMoment: { ...s.skills.mambaMoment, cooldown: s.skills.mambaMoment.maxCooldown } } };
  }),
}));
```

- [ ] **Step 8: Verify — start dev and confirm black Three.js canvas renders with court lines and lighting**

```bash
cd /d/workspace/develop/2026-06/kobe-vs-zombies && npm run dev
```

Expected: Dark window with 3D basketball court floor, center circle, court lines visible.

- [ ] **Step 9: Commit**

```bash
git add -A && git commit -m "feat: add Three.js scene, camera, input, and game loop"
```

---

## Task 2: Kobe Model & Player Movement

**Files:**
- Create: `src/game/models/KobeModel.ts`
- Create: `src/game/entities/Player.ts`
- Modify: `src/ui/components/GameCanvas.tsx`
- Modify: `src/store/gameStore.ts`

- [ ] **Step 1: Write KobeModel — procedural 3D geometry builder**

```typescript
// src/game/models/KobeModel.ts
import * as THREE from 'three';

export function createKobeModel(): THREE.Group {
  const group = new THREE.Group();

  // Body — purple cylinder with gold trim
  const bodyGeo = new THREE.CylinderGeometry(0.4, 0.5, 1.4, 16);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x6b3fa0, roughness: 0.3 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.7;
  body.castShadow = true;
  group.add(body);

  // Jersey number — 24 plane on chest
  const numCanvas = document.createElement('canvas');
  numCanvas.width = 64; numCanvas.height = 64;
  const ctx = numCanvas.getContext('2d')!;
  ctx.fillStyle = '#ffd700'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center';
  ctx.fillText('24', 32, 48);
  const numTex = new THREE.CanvasTexture(numCanvas);
  const numPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshBasicMaterial({ map: numTex, transparent: true, side: THREE.DoubleSide })
  );
  numPlane.position.set(0, 1.0, 0.41);
  group.add(numPlane);

  // Head — sphere
  const headGeo = new THREE.SphereGeometry(0.28, 16, 16);
  const headMat = new THREE.MeshStandardMaterial({ color: 0xd4a574, roughness: 0.4 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.65;
  head.castShadow = true;
  group.add(head);

  // Headband — thin ring
  const bandGeo = new THREE.TorusGeometry(0.27, 0.04, 8, 16);
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.3, emissive: 0xffd700, emissiveIntensity: 0.3 });
  const band = new THREE.Mesh(bandGeo, bandMat);
  band.position.y = 1.85;
  band.rotation.x = Math.PI / 2;
  group.add(band);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.05, 8, 8);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.1, 1.72, 0.24);
  group.add(leftEye);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.1, 1.72, 0.24);
  group.add(rightEye);

  // Arms — cylinders
  const armGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.8, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: 0xd4a574, roughness: 0.4 });
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.5, 1.2, 0);
  leftArm.rotation.z = 0.2;
  leftArm.castShadow = true;
  group.add(leftArm);
  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.5, 1.2, 0);
  rightArm.rotation.z = -0.2;
  rightArm.castShadow = true;
  group.add(rightArm);

  // Basketball in right hand
  const ballGeo = new THREE.SphereGeometry(0.15, 16, 16);
  const ballMat = new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.5 });
  const ball = new THREE.Mesh(ballGeo, ballMat);
  ball.position.set(0.7, 0.9, 0);
  ball.name = 'basketball';
  group.add(ball);

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.7, 8);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2a2a4a, roughness: 0.5 });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.15, 0.35, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.15, 0.35, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  // Shoes — small boxes
  const shoeGeo = new THREE.BoxGeometry(0.16, 0.08, 0.22);
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.3, emissive: 0xffd700, emissiveIntensity: 0.2 });
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(-0.15, 0.04, 0.05);
  group.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0.15, 0.04, 0.05);
  group.add(rightShoe);

  return group;
}

// Skin variants
export function createSkinModel(primaryColor: number, accentColor: number, skinColor: number, number: string): THREE.Group {
  const group = new THREE.Group();
  // Rebuild Kobe model with different colors — same geometry, different materials
  const bodyGeo = new THREE.CylinderGeometry(0.4, 0.5, 1.4, 16);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.3 }));
  body.position.y = 0.7; body.castShadow = true; group.add(body);

  const numCanvas = document.createElement('canvas');
  numCanvas.width = 64; numCanvas.height = 64;
  const ctx = numCanvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center';
  ctx.fillText(number, 32, 48);
  const numTex = new THREE.CanvasTexture(numCanvas);
  const numPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: numTex, transparent: true, side: THREE.DoubleSide }));
  numPlane.position.set(0, 1.0, 0.41); group.add(numPlane);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.4 }));
  head.position.y = 1.65; head.castShadow = true; group.add(head);

  const bandGeo = new THREE.TorusGeometry(0.27, 0.04, 8, 16);
  const band = new THREE.Mesh(bandGeo, new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.3, emissive: accentColor, emissiveIntensity: 0.3 }));
  band.position.y = 1.85; band.rotation.x = Math.PI / 2; group.add(band);

  const armGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.8, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.4 });
  const la = new THREE.Mesh(armGeo, armMat); la.position.set(-0.5, 1.2, 0); la.rotation.z = 0.2; la.castShadow = true; group.add(la);
  const ra = new THREE.Mesh(armGeo, armMat); ra.position.set(0.5, 1.2, 0); ra.rotation.z = -0.2; ra.castShadow = true; group.add(ra);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.5 }));
  ball.position.set(0.7, 0.9, 0); group.add(ball);

  const legGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.7, 8);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2a2a4a, roughness: 0.5 });
  const ll = new THREE.Mesh(legGeo, legMat); ll.position.set(-0.15, 0.35, 0); ll.castShadow = true; group.add(ll);
  const rl = new THREE.Mesh(legGeo, legMat); rl.position.set(0.15, 0.35, 0); rl.castShadow = true; group.add(rl);

  const shoeGeo = new THREE.BoxGeometry(0.16, 0.08, 0.22);
  const shoeMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.3, emissive: accentColor, emissiveIntensity: 0.15 });
  const ls = new THREE.Mesh(shoeGeo, shoeMat); ls.position.set(-0.15, 0.04, 0.05); group.add(ls);
  const rs = new THREE.Mesh(shoeGeo, shoeMat); rs.position.set(0.15, 0.04, 0.05); group.add(rs);

  return group;
}

export const SKINS = {
  default: { name: '经典紫金', primary: 0x6b3fa0, accent: 0xffd700, skin: 0xd4a574, number: '24' },
  blackMamba: { name: '黑曼巴', primary: 0x1a1a1a, accent: 0x8b0000, skin: 0xc4956a, number: '24' },
  allStar: { name: '全明星', primary: 0xcc0000, accent: 0x0066cc, skin: 0xd4a574, number: '8' },
  goldEdition: { name: '黄金传奇', primary: 0xffd700, accent: 0xffffff, skin: 0xc4956a, number: '24' },
};
```

- [ ] **Step 2: Write Player entity**

```typescript
// src/game/entities/Player.ts
import * as THREE from 'three';
import { createKobeModel, createSkinModel, SKINS } from '@/game/models/KobeModel';
import { GAME } from '@/utils/constants';
import { useGameStore } from '@/store/gameStore';

export class Player {
  mesh: THREE.Group;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  private skinName = 'default';

  constructor(scene: THREE.Scene) {
    this.mesh = createKobeModel();
    this.position = new THREE.Vector3(0, 0, 0);
    this.velocity = new THREE.Vector3();
    this.mesh.position.copy(this.position);
    scene.add(this.mesh);
  }

  update(delta: number, moveDir: { x: number; z: number }) {
    const speed = useGameStore.getState().playerSpeed * (useGameStore.getState().mambaActive ? 1.3 : 1);

    this.velocity.x = moveDir.x * speed * delta;
    this.velocity.z = moveDir.z * speed * delta;

    this.position.x += this.velocity.x;
    this.position.z += this.velocity.z;

    // Clamp to arena
    const halfW = GAME.ARENA_WIDTH / 2 - 1;
    const halfH = GAME.ARENA_HEIGHT / 2 - 1;
    this.position.x = Math.max(-halfW, Math.min(halfW, this.position.x));
    this.position.z = Math.max(-halfH, Math.min(halfH, this.position.z));

    // Face movement direction
    if (moveDir.x !== 0 || moveDir.z !== 0) {
      const angle = Math.atan2(moveDir.x, moveDir.z);
      this.mesh.rotation.y = THREE.MathUtils.lerp(this.mesh.rotation.y, angle, 10 * delta);
    }

    // Bob animation
    const bob = Math.sin(Date.now() * 0.01) * 0.05;
    this.mesh.position.set(this.position.x, bob, this.position.z);
  }

  getWorldPosition(): THREE.Vector3 {
    return this.position.clone();
  }

  applySkin(skinName: string, scene: THREE.Scene) {
    this.skinName = skinName;
    scene.remove(this.mesh);
    const skin = SKINS[skinName as keyof typeof SKINS] || SKINS.default;
    this.mesh = createSkinModel(skin.primary, skin.accent, skin.skin, skin.number);
    this.mesh.position.copy(this.position);
    scene.add(this.mesh);
  }
}
```

- [ ] **Step 3: Integrate Player into GameCanvas.tsx**

Update `GameCanvas.tsx` — inside the `useEffect`, after creating `inputManager`, add:

```typescript
import { Player } from '@/game/entities/Player';

// Inside useEffect, after inputManager:
const player = new Player(sceneManager.scene);

// Replace loop creation with:
const loop = new GameLoop(
  (delta) => {
    const move = inputManager.getMovement();
    player.update(delta, move);
    cameraManager.follow(player.position, delta);
    useGameStore.getState().updateCooldowns(delta);
    inputManager.clearFrame();
  },
  () => sceneManager.render()
);

// In cleanup, remove player mesh:
return () => {
  loop.stop();
  sceneManager.scene.remove(player.mesh);
  window.removeEventListener('resize', handleResize);
};
```

- [ ] **Step 4: Verify — run dev, confirm Kobe visible on court, moves with WASD**

```bash
npm run dev
```

Expected: Purple Kobe model visible, WASD moves him across the court, camera follows.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add Kobe procedural model and WASD movement"
```

---

## Task 3: Zombie Models & Basic AI

**Files:**
- Create: `src/game/models/ZombieModels.ts`
- Create: `src/game/entities/Zombie.ts`
- Create: `src/game/ai/ZombieAI.ts`
- Create: `src/game/entities/WaveSpawner.ts`

- [ ] **Step 1: Write ZombieModels — 4 procedural zombie types**

```typescript
// src/game/models/ZombieModels.ts
import * as THREE from 'three';
import { ZOMBIE_TYPES } from '@/utils/constants';

function createZombieBase(color: number, bodyScale: number): THREE.Group {
  const group = new THREE.Group();

  const bodyGeo = new THREE.CylinderGeometry(0.3 * bodyScale, 0.35 * bodyScale, 1.2 * bodyScale, 8);
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.6 * bodyScale;
  body.castShadow = true;
  group.add(body);

  const headGeo = new THREE.SphereGeometry(0.22 * bodyScale, 8, 8);
  const headMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.0 * bodyScale + 0.4;
  head.castShadow = true;
  group.add(head);

  // Arms forward (zombie walk)
  const armGeo = new THREE.CylinderGeometry(0.06 * bodyScale, 0.08 * bodyScale, 0.8 * bodyScale, 6);
  const armMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.35 * bodyScale, 0.8 * bodyScale, -0.3);
  leftArm.rotation.x = Math.PI / 3;
  group.add(leftArm);
  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.35 * bodyScale, 0.8 * bodyScale, -0.3);
  rightArm.rotation.x = Math.PI / 3;
  group.add(rightArm);

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.08 * bodyScale, 0.1 * bodyScale, 0.6 * bodyScale, 6);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.8 });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.12 * bodyScale, 0.3 * bodyScale, 0);
  group.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.12 * bodyScale, 0.3 * bodyScale, 0);
  group.add(rightLeg);

  return group;
}

export function createNormalZombie(): THREE.Group {
  return createZombieBase(ZOMBIE_TYPES.NORMAL.color, 1.0);
}

export function createFatZombie(): THREE.Group {
  const group = new THREE.Group();
  // Fat zombie — big sphere body
  const bodyGeo = new THREE.SphereGeometry(0.6, 12, 12);
  const bodyMat = new THREE.MeshStandardMaterial({ color: ZOMBIE_TYPES.FAT.color, roughness: 0.7 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.65;
  body.castShadow = true;
  group.add(body);

  const headGeo = new THREE.SphereGeometry(0.2, 8, 8);
  const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: ZOMBIE_TYPES.FAT.color, roughness: 0.7 }));
  head.position.y = 1.3; head.castShadow = true;
  group.add(head);

  const armGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.5, 6);
  const armMat = new THREE.MeshStandardMaterial({ color: ZOMBIE_TYPES.FAT.color, roughness: 0.7 });
  const la = new THREE.Mesh(armGeo, armMat); la.position.set(-0.55, 0.7, -0.2); la.rotation.x = Math.PI / 3; group.add(la);
  const ra = new THREE.Mesh(armGeo, armMat); ra.position.set(0.55, 0.7, -0.2); ra.rotation.x = Math.PI / 3; group.add(ra);

  return group;
}

export function createRunnerZombie(): THREE.Group {
  const group = createZombieBase(ZOMBIE_TYPES.RUNNER.color, 0.7);
  // Lean forward
  group.children.forEach(c => { if (c instanceof THREE.Mesh) c.rotation.x = -0.2; });
  return group;
}

export function createGiantZombie(): THREE.Group {
  const group = createZombieBase(ZOMBIE_TYPES.GIANT.color, 1.8);
  // Add spikes on back
  const spikeGeo = new THREE.ConeGeometry(0.1, 0.4, 4);
  const spikeMat = new THREE.MeshStandardMaterial({ color: 0x660000, roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const spike = new THREE.Mesh(spikeGeo, spikeMat);
    spike.position.set(0, 0.5 + i * 0.25, -0.4);
    group.add(spike);
  }
  return group;
}

export function createZombieByType(type: string): THREE.Group {
  switch (type) {
    case 'FAT': return createFatZombie();
    case 'RUNNER': return createRunnerZombie();
    case 'GIANT': return createGiantZombie();
    default: return createNormalZombie();
  }
}
```

- [ ] **Step 2: Write ZombieAI — basic seek behavior**

```typescript
// src/game/ai/ZombieAI.ts
import * as THREE from 'three';
import { Zombie } from '@/game/entities/Zombie';

export class ZombieAI {
  static update(zombie: Zombie, playerPos: THREE.Vector3, delta: number) {
    if (zombie.dead) return;

    const dir = new THREE.Vector3().subVectors(playerPos, zombie.position);
    dir.y = 0;
    const dist = dir.length();

    if (dist < 0.8) {
      // Attack range — damage player (handled in collision)
      zombie.attacking = true;
      return;
    }

    zombie.attacking = false;
    dir.normalize();
    zombie.position.x += dir.x * zombie.speed * delta;
    zombie.position.z += dir.z * zombie.speed * delta;

    // Face player
    zombie.mesh.rotation.y = Math.atan2(dir.x, dir.z);

    // Walk animation
    const wobble = Math.sin(Date.now() * 0.008) * 0.1;
    zombie.mesh.position.set(zombie.position.x, wobble, zombie.position.z);

    // Runner dash
    if (zombie.type === 'RUNNER' && !zombie.dashOnCooldown && dist > 3 && dist < 8) {
      zombie.position.x += dir.x * 5 * delta;
      zombie.position.z += dir.z * 5 * delta;
      zombie.dashOnCooldown = true;
      setTimeout(() => { zombie.dashOnCooldown = false; }, 3000);
    }

    // Giant spit — fire projectile towards player
    if (zombie.type === 'GIANT' && !zombie.spitOnCooldown && dist > 4 && dist < 15) {
      zombie.spitOnCooldown = true;
      setTimeout(() => { zombie.spitOnCooldown = false; }, 4000);
      return 'spit'; // signal to Spawner to create projectile
    }

    return null;
  }
}
```

- [ ] **Step 3: Write Zombie entity**

```typescript
// src/game/entities/Zombie.ts
import * as THREE from 'three';
import { createZombieByType } from '@/game/models/ZombieModels';
import { ZOMBIE_TYPES } from '@/utils/constants';

export class Zombie {
  mesh: THREE.Group;
  position: THREE.Vector3;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  gold: number;
  type: string;
  dead = false;
  attacking = false;
  dashOnCooldown = false;
  spitOnCooldown = false;
  explode = false;
  explodeDamage = 0;
  explodeRange = 0;
  private hpBar: THREE.Mesh;
  private hpBarBg: THREE.Mesh;

  constructor(type: string, pos: THREE.Vector3, scene: THREE.Scene) {
    const config = ZOMBIE_TYPES[type as keyof typeof ZOMBIE_TYPES];
    this.type = type;
    this.hp = config.hp;
    this.maxHp = config.hp;
    this.speed = config.speed;
    this.damage = config.damage;
    this.gold = config.gold;
    this.position = pos.clone();
    this.explode = config.explode || false;
    this.explodeDamage = config.explodeDamage || 0;
    this.explodeRange = config.explodeRange || 0;

    this.mesh = createZombieByType(type);
    this.mesh.position.copy(this.position);
    scene.add(this.mesh);

    // HP bar background
    const bgGeo = new THREE.PlaneGeometry(0.6, 0.08);
    const bgMat = new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide });
    this.hpBarBg = new THREE.Mesh(bgGeo, bgMat);
    this.hpBarBg.position.y = 1.8;
    this.mesh.add(this.hpBarBg);

    // HP bar foreground
    const barGeo = new THREE.PlaneGeometry(0.58, 0.06);
    const barMat = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide });
    this.hpBar = new THREE.Mesh(barGeo, barMat);
    this.hpBar.position.set(-0.29, 1.8, 0.01);
    this.hpBar.geometry.translate(0.29, 0, 0);
    this.mesh.add(this.hpBar);
  }

  takeDamage(amount: number): boolean {
    this.hp -= amount;
    const ratio = Math.max(0, this.hp / this.maxHp);
    this.hpBar.scale.x = ratio;
    this.hpBar.position.x = -0.29 * (1 - ratio);

    // Flash red
    this.mesh.children.forEach(c => {
      if (c instanceof THREE.Mesh && (c.material as THREE.MeshStandardMaterial).color) {
        (c.material as THREE.MeshStandardMaterial).emissive?.set(0xff0000);
        (c.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5;
        setTimeout(() => {
          (c.material as THREE.MeshStandardMaterial).emissive?.set(0x000000);
          (c.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
        }, 100);
      }
    });

    if (this.hp <= 0) {
      this.dead = true;
      return true;
    }
    return false;
  }

  remove(scene: THREE.Scene) {
    scene.remove(this.mesh);
  }
}
```

- [ ] **Step 4: Write WaveSpawner**

```typescript
// src/game/entities/WaveSpawner.ts
import * as THREE from 'three';
import { Zombie } from './Zombie';
import { ZombieAI } from '@/game/ai/ZombieAI';
import { GAME, LEVELS } from '@/utils/constants';
import { useGameStore } from '@/store/gameStore';

export class WaveSpawner {
  zombies: Zombie[] = [];
  private scene: THREE.Scene;
  private waveComplete = false;
  private spawnTimer = 0;
  private waveDef: { count: number; spawned: number };

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.waveDef = { count: 0, spawned: 0 };
  }

  startWave(level: number, wave: number) {
    this.zombies.forEach(z => z.remove(this.scene));
    this.zombies = [];
    this.waveComplete = false;
    this.spawnTimer = 0;

    const count = LEVELS[level as keyof typeof LEVELS].zombiesPerWave[wave - 1] || 10;
    this.waveDef = { count, spawned: 0 };
  }

  update(delta: number, playerPos: THREE.Vector3) {
    if (this.waveComplete) return;

    // Spawn zombies gradually
    this.spawnTimer += delta;
    if (this.spawnTimer > 0.8 && this.waveDef.spawned < this.waveDef.count) {
      this.spawnTimer = 0;
      this.spawnZombie();
    }

    // Update AI
    for (const z of this.zombies) {
      if (!z.dead) {
        ZombieAI.update(z, playerPos, delta);
      }
    }

    // Check wave complete
    const alive = this.zombies.filter(z => !z.dead);
    if (this.waveDef.spawned >= this.waveDef.count && alive.length === 0) {
      this.waveComplete = true;
    }
  }

  private spawnZombie() {
    const level = useGameStore.getState().currentLevel;

    // Distribute types based on level
    const types: string[] = ['NORMAL'];
    if (level >= 2) types.push('FAT');
    if (level >= 3) types.push('RUNNER');
    if (level >= 4) types.push('GIANT');

    const type = types[Math.floor(Math.random() * types.length)];

    // Spawn at arena edge
    const angle = Math.random() * Math.PI * 2;
    const halfW = GAME.ARENA_WIDTH / 2 + 2;
    const halfH = GAME.ARENA_HEIGHT / 2 + 2;
    const pos = new THREE.Vector3(
      Math.cos(angle) * halfW,
      0,
      Math.sin(angle) * halfH
    );

    const zombie = new Zombie(type, pos, this.scene);
    this.zombies.push(zombie);
    this.waveDef.spawned++;
  }

  getAliveZombies(): Zombie[] {
    return this.zombies.filter(z => !z.dead);
  }

  isWaveComplete(): boolean { return this.waveComplete; }

  clear() {
    this.zombies.forEach(z => z.remove(this.scene));
    this.zombies = [];
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add zombie models, AI, and wave spawner"
```

---

## Task 4: Skill System

**Files:**
- Create: `src/game/skills/SkillManager.ts`
- Create: `src/game/skills/ElbowStrike.ts`
- Create: `src/game/skills/BallThrow.ts`
- Create: `src/game/skills/MambaMoment.ts`
- Modify: `src/game/engine/InputManager.ts` (add skill trigger detection)
- Modify: `src/ui/components/GameCanvas.tsx` (wire skills into loop)
- Modify: `src/store/gameStore.ts` (add skill trigger methods)

- [ ] **Step 1: Add skill input detection to InputManager**

```typescript
// Add to InputManager class:
wasSkillTriggered(): { elbow: boolean; ball: boolean; mamba: boolean } {
  const elbow = this.isMouseDown(0); // left click
  const ball = this.isMouseDown(2);  // right click
  const mamba = this.wasJustPressed('Space');
  return { elbow, ball, mamba };
}
```

- [ ] **Step 2: Write ElbowStrike**

```typescript
// src/game/skills/ElbowStrike.ts
import * as THREE from 'three';
import { Zombie } from '@/game/entities/Zombie';
import { SKILLS } from '@/utils/constants';
import { useGameStore } from '@/store/gameStore';

export class ElbowStrike {
  private onCooldown = false;
  private effectGroup: THREE.Group | null = null;

  tryExecute(playerPos: THREE.Vector3, zombies: Zombie[], scene: THREE.Scene): boolean {
    if (this.onCooldown) return false;
    const skill = useGameStore.getState().skills.elbowStrike;
    if (skill.cooldown > 0) return false;

    const level = skill.level;
    const damage = SKILLS.ELBOW.baseDamage * (1 + (level - 1) * 0.2);
    const range = SKILLS.ELBOW.range + level * 0.3;

    // Damage and knockback all zombies in range
    for (const z of zombies) {
      if (z.dead) continue;
      const dist = playerPos.distanceTo(z.position);
      if (dist < range) {
        z.takeDamage(damage);
        // Knockback
        const dir = new THREE.Vector3().subVectors(z.position, playerPos).normalize();
        z.position.x += dir.x * SKILLS.ELBOW.knockback;
        z.position.z += dir.z * SKILLS.ELBOW.knockback;
      }
    }

    // Visual effect — expanding ring
    this.playEffect(playerPos, scene);

    // Set cooldown
    this.onCooldown = true;
    useGameStore.setState(s => ({
      skills: { ...s.skills, elbowStrike: { ...s.skills.elbowStrike, cooldown: s.skills.elbowStrike.maxCooldown } }
    }));

    return true;
  }

  private playEffect(pos: THREE.Vector3, scene: THREE.Scene) {
    const ringGeo = new THREE.TorusGeometry(1, 0.05, 8, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.8 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(pos);
    ring.position.y = 1;
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);

    const startTime = Date.now();
    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed > 0.4) { scene.remove(ring); return; }
      ring.scale.setScalar(1 + elapsed * 5);
      ring.material.opacity = 0.8 * (1 - elapsed / 0.4);
      requestAnimationFrame(animate);
    };
    animate();
  }
}
```

- [ ] **Step 3: Write BallThrow (projectile-based)**

```typescript
// src/game/skills/BallThrow.ts
import * as THREE from 'three';
import { Zombie } from '@/game/entities/Zombie';
import { SKILLS } from '@/utils/constants';
import { useGameStore } from '@/store/gameStore';

interface BallProjectile {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  pierced: Set<Zombie>;
  maxPierce: number;
}

export class BallThrow {
  private onCooldown = false;
  private projectiles: BallProjectile[] = [];

  tryExecute(playerPos: THREE.Vector3, mouseWorldPos: THREE.Vector3, zombies: Zombie[], scene: THREE.Scene): boolean {
    if (this.onCooldown) return false;
    const skill = useGameStore.getState().skills.ballThrow;
    if (skill.cooldown > 0) return false;

    const level = skill.level;
    const damage = SKILLS.BALL.baseDamage * (1 + (level - 1) * 0.2);
    const maxPierce = SKILLS.BALL.pierce + Math.floor(level / 2);

    // Create basketball projectile
    const ballGeo = new THREE.SphereGeometry(0.2, 12, 12);
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.3, emissive: 0xff6b35, emissiveIntensity: 0.5 });
    const ball = new THREE.Mesh(ballGeo, ballMat);
    ball.position.copy(playerPos);
    ball.position.y = 1.2;
    ball.castShadow = true;
    scene.add(ball);

    // Direction towards mouse world position
    const dir = new THREE.Vector3().subVectors(mouseWorldPos, playerPos).normalize();
    const proj: BallProjectile = {
      mesh: ball,
      velocity: dir.multiplyScalar(SKILLS.BALL.speed),
      pierced: new Set(),
      maxPierce,
    };
    this.projectiles.push(proj);

    this.onCooldown = true;
    useGameStore.setState(s => ({
      skills: { ...s.skills, ballThrow: { ...s.skills.ballThrow, cooldown: s.skills.ballThrow.maxCooldown } }
    }));

    return true;
  }

  update(delta: number, zombies: Zombie[], bounds: { minX: number; maxX: number; minZ: number; maxZ: number }) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.mesh.position.x += p.velocity.x * delta;
      p.mesh.position.z += p.velocity.z * delta;

      // Check bounds — remove if out of arena
      if (Math.abs(p.mesh.position.x) > bounds.maxX + 5 || Math.abs(p.mesh.position.z) > bounds.maxZ + 5) {
        p.mesh.parent?.remove(p.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }

      // Check zombie hits
      for (const z of zombies) {
        if (z.dead || p.pierced.has(z)) continue;
        const dist = p.mesh.position.distanceTo(z.position);
        if (dist < 0.6) {
          const level = useGameStore.getState().skills.ballThrow.level;
          const damage = SKILLS.BALL.baseDamage * (1 + (level - 1) * 0.2);
          z.takeDamage(damage);
          p.pierced.add(z);
          if (p.pierced.size >= p.maxPierce) {
            p.mesh.parent?.remove(p.mesh);
            this.projectiles.splice(i, 1);
            break;
          }
        }
      }
    }
  }

  getActiveProjectiles(): BallProjectile[] { return this.projectiles; }
}
```

- [ ] **Step 4: Write MambaMoment**

```typescript
// src/game/skills/MambaMoment.ts
import * as THREE from 'three';
import { useGameStore } from '@/store/gameStore';
import { SKILLS } from '@/utils/constants';

export class MambaMoment {
  private onCooldown = false;

  tryExecute(scene: THREE.Scene): boolean {
    if (this.onCooldown) return false;
    const state = useGameStore.getState();
    if (state.skills.mambaMoment.cooldown > 0 || state.mambaActive) return false;

    const level = state.skills.mambaMoment.level;
    const duration = SKILLS.MAMBA.duration + level * 0.5;

    // Activate in store
    useGameStore.getState().activateMamba();

    // Visual effect — golden aura
    this.playAuraEffect(state.playerHp > 0 ? new THREE.Vector3(0, 0, 0) : new THREE.Vector3(), scene, duration);

    this.onCooldown = true;
    setTimeout(() => { this.onCooldown = false; }, state.skills.mambaMoment.maxCooldown * 1000);

    return true;
  }

  private playAuraEffect(playerPos: THREE.Vector3, scene: THREE.Scene, duration: number) {
    const auraGeo = new THREE.RingGeometry(0.5, 2, 32);
    const auraMat = new THREE.MeshBasicMaterial({ color: 0xffd700, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.position.copy(playerPos);
    aura.position.y = 0.05;
    aura.rotation.x = -Math.PI / 2;
    scene.add(aura);

    const startTime = Date.now();
    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed > duration) { scene.remove(aura); return; }
      aura.position.copy(playerPos);
      aura.position.y = 0.05;
      aura.rotation.z += 0.03;
      aura.material.opacity = 0.4 * (1 - elapsed / duration);
      requestAnimationFrame(animate);
    };
    animate();
  }
}
```

- [ ] **Step 5: Wire skills into GameCanvas game loop**

In `GameCanvas.tsx`, after creating player and waveSpawner, add to the update function:

```typescript
import { ElbowStrike } from '@/game/skills/ElbowStrike';
import { BallThrow } from '@/game/skills/BallThrow';
import { MambaMoment } from '@/game/skills/MambaMoment';

// Create skill instances
const elbowStrike = new ElbowStrike();
const ballThrow = new BallThrow();
const mambaMoment = new MambaMoment();

// In game loop update:
const skills = inputManager.wasSkillTriggered();
if (skills.elbow) elbowStrike.tryExecute(player.position, waveSpawner.zombies, sceneManager.scene);
if (skills.ball) {
  // Calculate mouse world position on ground plane
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2(
    (inputManager.mouseX / window.innerWidth) * 2 - 1,
    -(inputManager.mouseY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(mouse, cameraManager.camera);
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const target = new THREE.Vector3();
  raycaster.ray.intersectPlane(groundPlane, target);
  if (target) ballThrow.tryExecute(player.position, target, waveSpawner.zombies, sceneManager.scene);
}
if (skills.mamba) mambaMoment.tryExecute(sceneManager.scene);

ballThrow.update(delta, waveSpawner.zombies, { minX: -20, maxX: 20, minZ: -20, maxZ: 20 });
```

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: add skill system — elbow strike, ball throw, mamba moment"
```

---

## Task 5: Physics, Collisions & Damage

**Files:**
- Create: `src/game/physics/PhysicsWorld.ts`
- Create: `src/game/physics/CollisionHandler.ts`
- Create: `src/game/entities/Pickup.ts`
- Modify: `src/ui/components/GameCanvas.tsx`

- [ ] **Step 1: Write PhysicsWorld**

```typescript
// src/game/physics/PhysicsWorld.ts
import * as CANNON from 'cannon-es';
import { Zombie } from '@/game/entities/Zombie';
import { Player } from '@/game/entities/Player';

export class PhysicsWorld {
  world: CANNON.World;
  private playerBody: CANNON.Body;
  private zombieBodies: Map<Zombie, CANNON.Body> = new Map();

  constructor() {
    this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, 0, 0) });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.defaultContactMaterial.friction = 0;

    // Ground plane
    const groundBody = new CANNON.Body({ type: CANNON.Body.STATIC, shape: new CANNON.Plane() });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(groundBody);

    // Player body (kinematic — we control position directly)
    this.playerBody = new CANNON.Body({
      type: CANNON.Body.KINEMATIC,
      shape: new CANNON.Cylinder(0.4, 0.4, 1.4, 8)
    });
    this.world.addBody(this.playerBody);
  }

  syncPlayer(pos: { x: number; z: number }) {
    this.playerBody.position.set(pos.x, 0.7, pos.z);
  }

  addZombieBody(zombie: Zombie) {
    const shape = zombie.type === 'FAT'
      ? new CANNON.Sphere(0.6)
      : new CANNON.Cylinder(zombie.type === 'GIANT' ? 0.5 : 0.3, zombie.type === 'GIANT' ? 0.6 : 0.35, zombie.type === 'GIANT' ? 2.0 : 1.2, 8);
    const body = new CANNON.Body({ mass: 1, shape });
    body.position.set(zombie.position.x, 0.6, zombie.position.z);
    body.linearDamping = 0.9;
    this.world.addBody(body);
    this.zombieBodies.set(zombie, body);
    return body;
  }

  removeZombieBody(zombie: Zombie) {
    const body = this.zombieBodies.get(zombie);
    if (body) { this.world.removeBody(body); this.zombieBodies.delete(zombie); }
  }

  syncZombie(zombie: Zombie) {
    const body = this.zombieBodies.get(zombie);
    if (body && !zombie.dead) {
      body.position.set(zombie.position.x, 0.6, zombie.position.z);
    }
  }

  step(delta: number) {
    this.world.step(delta);
  }
}
```

- [ ] **Step 2: Write CollisionHandler**

```typescript
// src/game/physics/CollisionHandler.ts
import { PhysicsWorld } from './PhysicsWorld';
import { Zombie } from '@/game/entities/Zombie';
import { Player } from '@/game/entities/Player';
import { useGameStore } from '@/store/gameStore';
import * as THREE from 'three';

export class CollisionHandler {
  constructor(private physics: PhysicsWorld) {}

  checkZombiePlayerCollisions(zombies: Zombie[], player: Player, scene: THREE.Scene) {
    const playerPos = player.position;
    let totalDamage = 0;

    for (const z of zombies) {
      if (z.dead) continue;
      const dist = playerPos.distanceTo(z.position);
      if (dist < 1.0) {
        totalDamage += z.damage;
        // Push zombie back slightly
        const dir = new THREE.Vector3().subVectors(z.position, playerPos).normalize();
        z.position.x += dir.x * 0.2;
        z.position.z += dir.z * 0.2;
      }
    }

    if (totalDamage > 0) {
      const hp = useGameStore.getState().playerHp;
      useGameStore.getState().setPlayerHp(hp - totalDamage * (1 / 60)); // damage per frame at 60fps ~ 1 DPS per zombie
    }
  }

  checkFatExplosion(zombie: Zombie, allZombies: Zombie[], player: Player) {
    if (!zombie.dead || !zombie.explode) return;
    zombie.explode = false; // only explode once

    const pos = zombie.position;

    // Damage nearby zombies
    for (const z of allZombies) {
      if (z === zombie || z.dead) continue;
      if (z.position.distanceTo(pos) < zombie.explodeRange) {
        z.takeDamage(zombie.explodeDamage);
      }
    }

    // Damage player if close
    if (player.position.distanceTo(pos) < zombie.explodeRange) {
      useGameStore.getState().setPlayerHp(useGameStore.getState().playerHp - zombie.explodeDamage);
    }
  }
}
```

- [ ] **Step 3: Write Pickup (gold coins)**

```typescript
// src/game/entities/Pickup.ts
import * as THREE from 'three';

export class GoldPickup {
  mesh: THREE.Mesh;
  position: THREE.Vector3;
  collected = false;
  value: number;

  constructor(pos: THREE.Vector3, value: number, scene: THREE.Scene) {
    this.position = pos.clone();
    this.position.y = 0.3;
    this.value = value;

    // Gold coin geometry
    const coinGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.04, 16);
    const coinMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.2, emissive: 0xffd700, emissiveIntensity: 0.4 });
    this.mesh = new THREE.Mesh(coinGeo, coinMat);
    this.mesh.position.copy(this.position);
    this.mesh.rotation.x = Math.PI / 2;
    scene.add(this.mesh);

    // Float animation
    const startY = this.position.y;
    const startTime = Date.now();
    const floatInterval = setInterval(() => {
      if (this.collected) { clearInterval(floatInterval); return; }
      this.mesh.position.y = startY + Math.sin((Date.now() - startTime) * 0.005) * 0.1;
      this.mesh.rotation.z += 0.05;
    }, 16);
  }

  checkPickup(playerPos: THREE.Vector3): boolean {
    if (this.collected) return false;
    const dist = playerPos.distanceTo(this.position);
    if (dist < 1.0) {
      this.collected = true;
      this.mesh.parent?.remove(this.mesh);
      return true;
    }
    return false;
  }
}
```

- [ ] **Step 5: Wire physics and collisions into GameCanvas**

```typescript
// In GameCanvas.tsx, add:
import { PhysicsWorld } from '@/game/physics/PhysicsWorld';
import { CollisionHandler } from '@/game/physics/CollisionHandler';
import { GoldPickup } from '@/game/entities/Pickup';

const physics = new PhysicsWorld();
const collisionHandler = new CollisionHandler(physics);
const pickups: GoldPickup[] = [];

// In update loop:
physics.syncPlayer(player.position);
waveSpawner.getAliveZombies().forEach(z => physics.syncZombie(z));
physics.step(delta);
collisionHandler.checkZombiePlayerCollisions(waveSpawner.zombies, player, sceneManager.scene);

// Spawn gold when zombie dies — check each frame
for (const z of waveSpawner.zombies) {
  if (z.dead && !z['looted']) {
    (z as any)['looted'] = true;
    pickups.push(new GoldPickup(z.position, z.gold, sceneManager.scene));
    collisionHandler.checkFatExplosion(z, waveSpawner.zombies, player);
  }
}

// Check pickup collection
for (const p of pickups) {
  if (!p.collected && p.checkPickup(player.position)) {
    useGameStore.getState().addGold(p.value);
  }
}
```

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: add physics, collision handling, and gold pickups"
```

---

## Task 6: Boss Models & AI

**Files:**
- Create: `src/game/models/BossModels.ts`
- Create: `src/game/entities/Boss.ts`
- Create: `src/game/ai/BossAI.ts`
- Modify: `src/ui/components/GameCanvas.tsx`

- [ ] **Step 1: Write BossModels — 4 unique boss models**

```typescript
// src/game/models/BossModels.ts
import * as THREE from 'three';

export function createCaiXukunModel(): THREE.Group {
  const group = new THREE.Group();

  // Body — white suit
  const bodyGeo = new THREE.CylinderGeometry(0.45, 0.5, 1.6, 16);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.2 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.8; body.castShadow = true; group.add(body);

  // Head
  const headGeo = new THREE.SphereGeometry(0.3, 16, 16);
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffdbac, roughness: 0.3 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.8; head.castShadow = true; group.add(head);

  // Iconic hair — multiple small cubes
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
  for (let i = 0; i < 8; i++) {
    const hairGeo = new THREE.BoxGeometry(0.08, 0.3, 0.08);
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.set((i - 3.5) * 0.07, 2.05 + Math.random() * 0.15, -0.1);
    hair.rotation.z = (Math.random() - 0.5) * 0.3;
    group.add(hair);
  }

  // Basketball prop
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.4 })
  );
  ball.position.set(0.6, 1.0, 0); group.add(ball);

  // Boss name floating above
  const labelPlane = createLabel('蔡徐坤');
  labelPlane.position.y = 2.4; group.add(labelPlane);

  return group;
}

function createLabel(text: string): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ff0000'; ctx.font = 'bold 36px Arial'; ctx.textAlign = 'center';
  ctx.fillText(text, 128, 44);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
  return new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.4), mat);
}

export function createLeBronModel(): THREE.Group {
  const group = new THREE.Group();

  const bodyGeo = new THREE.CylinderGeometry(0.55, 0.6, 1.8, 16);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.3 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.9; body.castShadow = true; group.add(body);

  const headGeo = new THREE.SphereGeometry(0.32, 16, 16);
  const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.3 }));
  head.position.y = 2.0; head.castShadow = true; group.add(head);

  // Headband
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(0.31, 0.04, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xff0000 })
  );
  band.position.y = 2.2; band.rotation.x = Math.PI / 2; group.add(band);

  // Large arms
  const armGeo = new THREE.CylinderGeometry(0.15, 0.18, 1.0, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.3 });
  const la = new THREE.Mesh(armGeo, armMat); la.position.set(-0.65, 1.2, 0); group.add(la);
  const ra = new THREE.Mesh(armGeo, armMat); ra.position.set(0.65, 1.2, 0); group.add(ra);

  const labelPlane = createLabel('詹姆斯');
  labelPlane.position.y = 2.6; group.add(labelPlane);

  return group;
}

export function createJordanModel(): THREE.Group {
  const group = new THREE.Group();

  const bodyGeo = new THREE.CylinderGeometry(0.45, 0.52, 1.7, 16);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xcc0000, roughness: 0.3 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.85; body.castShadow = true; group.add(body);

  // Bald head (Jordan)
  const headGeo = new THREE.SphereGeometry(0.3, 16, 16);
  const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.2 }));
  head.position.y = 1.9; head.castShadow = true; group.add(head);

  // 23 jersey
  const numCanvas = document.createElement('canvas');
  numCanvas.width = 64; numCanvas.height = 64;
  const ctx = numCanvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center';
  ctx.fillText('23', 32, 44);
  const numPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(numCanvas), transparent: true, side: THREE.DoubleSide })
  );
  numPlane.position.set(0, 1.2, 0.47); group.add(numPlane);

  const labelPlane = createLabel('乔丹');
  labelPlane.position.y = 2.5; group.add(labelPlane);

  return group;
}

export function createHelicopterModel(): THREE.Group {
  const group = new THREE.Group();

  // Fuselage — elongated sphere
  const bodyGeo = new THREE.SphereGeometry(0.8, 1.5, 16, 12);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4, metalness: 0.6 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.scale.set(1, 0.6, 0.6);
  body.position.y = 2.5; body.castShadow = true; group.add(body);

  // Tail
  const tailGeo = new THREE.CylinderGeometry(0.15, 0.2, 2, 8);
  const tail = new THREE.Mesh(tailGeo, bodyMat);
  tail.rotation.x = Math.PI / 2;
  tail.position.set(0, 2.5, -1.5); group.add(tail);

  // Main rotor — spinning blades
  const bladeGroup = new THREE.Group();
  bladeGroup.position.y = 2.9;
  const bladeGeo = new THREE.BoxGeometry(3, 0.05, 0.2);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8 });
  const blade1 = new THREE.Mesh(bladeGeo, bladeMat);
  bladeGroup.add(blade1);
  const blade2 = new THREE.Mesh(bladeGeo, bladeMat);
  blade2.rotation.y = Math.PI / 2;
  bladeGroup.add(blade2);
  group.add(bladeGroup);
  group.userData = { bladeGroup };

  // Tail rotor
  const tailBlade = new THREE.Group();
  tailBlade.position.set(0, 2.6, -2.5);
  const tBladeGeo = new THREE.BoxGeometry(0.05, 0.3, 0.05);
  const tb1 = new THREE.Mesh(tBladeGeo, bladeMat); tailBlade.add(tb1);
  const tb2 = new THREE.Mesh(tBladeGeo, bladeMat); tb2.rotation.z = Math.PI / 2; tailBlade.add(tb2);
  group.add(tailBlade);
  group.userData.tailBlade = tailBlade;

  // Landing skids
  const skidGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8);
  const skidMat = new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.5 });
  const leftSkid = new THREE.Mesh(skidGeo, skidMat);
  leftSkid.position.set(-0.5, 1.5, 0); leftSkid.rotation.z = Math.PI / 2; group.add(leftSkid);
  const rightSkid = new THREE.Mesh(skidGeo, skidMat);
  rightSkid.position.set(0.5, 1.5, 0); rightSkid.rotation.z = Math.PI / 2; group.add(rightSkid);
  const crossBarGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8);
  const cross = new THREE.Mesh(crossBarGeo, skidMat);
  cross.rotation.x = Math.PI / 2; cross.position.y = 1.3; group.add(cross);

  const labelPlane = createLabel('🚁 直升机');
  labelPlane.position.y = 3.8; group.add(labelPlane);

  return group;
}
```

- [ ] **Step 2: Write Boss entity**

```typescript
// src/game/entities/Boss.ts
import * as THREE from 'three';
import { BOSSES } from '@/utils/constants';

export class Boss {
  mesh: THREE.Group;
  position: THREE.Vector3;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  gold: number;
  name: string;
  dead = false;
  private hpBar: THREE.Mesh;
  private attackCooldown = 0;
  private phase = 1;

  constructor(name: string, scene: THREE.Scene, modelFactory: () => THREE.Group) {
    this.name = name;
    const config = BOSSES[name as keyof typeof BOSSES];

    this.hp = config.hp;
    this.maxHp = config.hp;
    this.damage = config.damage;
    this.speed = config.speed;
    this.gold = config.gold;
    this.position = new THREE.Vector3(0, 0, -10);

    this.mesh = modelFactory();
    this.mesh.position.copy(this.position);
    scene.add(this.mesh);

    // Boss HP bar — big, at top of screen handled by UI
    const barGeo = new THREE.PlaneGeometry(2, 0.15);
    const barBg = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide }));
    barBg.position.y = 3.3; this.mesh.add(barBg);

    const hpBarGeo = new THREE.PlaneGeometry(1.98, 0.13);
    this.hpBar = new THREE.Mesh(hpBarGeo, new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide }));
    this.hpBar.position.set(-0.99, 3.3, 0.01); this.hpBar.geometry.translate(0.99, 0, 0);
    this.mesh.add(this.hpBar);
  }

  takeDamage(amount: number): boolean {
    this.hp -= amount;
    const ratio = Math.max(0, this.hp / this.maxHp);
    this.hpBar.scale.x = ratio;
    this.hpBar.position.x = -0.99 * (1 - ratio);

    // Phase transitions
    if (ratio < 0.5 && this.phase === 1) { this.phase = 2; this.speed *= 1.3; }
    if (ratio < 0.25 && this.phase === 2) { this.phase = 3; this.damage *= 1.5; }

    if (this.hp <= 0) { this.dead = true; return true; }
    return false;
  }

  getAttackCooldown(): number { return this.attackCooldown; }
  setAttackCooldown(t: number) { this.attackCooldown = t; }
  reduceAttackCooldown(delta: number) { this.attackCooldown = Math.max(0, this.attackCooldown - delta); }
}
```

- [ ] **Step 3: Write BossAI**

```typescript
// src/game/ai/BossAI.ts
import * as THREE from 'three';
import { Boss } from '@/game/entities/Boss';
import { GAME } from '@/utils/constants';

export interface BossAction {
  type: 'move' | 'skill1' | 'skill2';
  target?: THREE.Vector3;
  damage?: number;
  spawnCount?: number;
}

export class BossAI {
  static update(boss: Boss, playerPos: THREE.Vector3, delta: number): BossAction[] {
    if (boss.dead) return [];
    const actions: BossAction[] = [];
    boss.reduceAttackCooldown(delta);

    const dir = new THREE.Vector3().subVectors(playerPos, boss.position);
    dir.y = 0;
    const dist = dir.length();
    dir.normalize();

    // Movement — maintain distance based on boss type
    const preferredDist = boss.name === '直升机' ? 12 : 3;
    if (dist > preferredDist + 2) {
      boss.position.x += dir.x * boss.speed * delta;
      boss.position.z += dir.z * boss.speed * delta;
    } else if (dist < preferredDist - 2 && boss.name !== '直升机') {
      boss.position.x -= dir.x * boss.speed * delta;
      boss.position.z -= dir.z * boss.speed * delta;
    }

    // Face player
    boss.mesh.rotation.y = Math.atan2(dir.x, dir.z);

    // Helicopter — always floating
    if (boss.name === '直升机') {
      boss.position.y = 1.5 + Math.sin(Date.now() * 0.002) * 0.5;
      // Spin rotors
      if (boss.mesh.userData.bladeGroup) {
        boss.mesh.userData.bladeGroup.rotation.y += 15 * delta;
      }
      if (boss.mesh.userData.tailBlade) {
        boss.mesh.userData.tailBlade.rotation.x += 20 * delta;
      }
    }

    // Boss-specific attacks
    if (boss.getAttackCooldown() <= 0) {
      switch (boss.name) {
        case '蔡徐坤':
          if (Math.random() < 0.4) {
            actions.push({ type: 'skill2', spawnCount: 5 }); // 鸡你太美
            boss.setAttackCooldown(8);
          } else {
            actions.push({ type: 'skill1', target: playerPos.clone(), damage: boss.damage }); // 篮球舞步
            boss.setAttackCooldown(4);
          }
          break;

        case '詹姆斯':
          if (Math.random() < 0.35) {
            actions.push({ type: 'skill2', target: playerPos.clone(), damage: boss.damage * 2 }); // 战斧劈扣
            boss.setAttackCooldown(6);
          } else {
            actions.push({ type: 'skill1', target: playerPos.clone(), damage: boss.damage * 1.5 }); // 坦克冲撞
            boss.setAttackCooldown(3);
          }
          break;

        case '乔丹':
          if (Math.random() < 0.3) {
            actions.push({ type: 'skill2' }); // 空中滞停(无敌)
            boss.setAttackCooldown(10);
          } else {
            actions.push({ type: 'skill1', target: playerPos.clone(), damage: boss.damage * 2 }); // 后仰跳投
            boss.setAttackCooldown(4);
          }
          break;

        case '直升机':
          const r = Math.random();
          if (r < 0.33) {
            actions.push({ type: 'skill1', damage: boss.damage * 0.5 }); // 机枪扫射
            boss.setAttackCooldown(3);
          } else if (r < 0.66) {
            actions.push({ type: 'skill2', spawnCount: 3 }); // 空投增援
            boss.setAttackCooldown(6);
          } else {
            actions.push({ type: 'skill2', spawnCount: 0 }); // 螺旋桨飓风 (spawnCount=0 means hurricane)
            boss.setAttackCooldown(10);
          }
          break;
      }
    }

    // Clamp to arena
    const halfW = GAME.ARENA_WIDTH / 2 - 2;
    const halfH = GAME.ARENA_HEIGHT / 2 - 2;
    boss.position.x = Math.max(-halfW, Math.min(halfW, boss.position.x));
    boss.position.z = Math.max(-halfH, Math.min(halfH, boss.position.z));

    boss.mesh.position.copy(boss.position);
    return actions;
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: add 4 boss models and AI behavior patterns"
```

---

## Task 7: Levels, Waves & Boss Battles

**Files:**
- Create: `src/game/levels/LevelManager.ts`
- Create: `src/game/levels/LevelConfigs.ts`
- Modify: `src/ui/components/GameCanvas.tsx` (integrate level flow)

- [ ] **Step 1: Write LevelConfigs**

```typescript
// src/game/levels/LevelConfigs.ts
import { LEVELS } from '@/utils/constants';

export interface LevelConfig {
  id: number;
  name: string;
  bossName: string;
  waves: number;
  zombiesPerWave: number[];
  arenaColor: number;
  groundColor: number;
}

export const LEVEL_CONFIGS: LevelConfig[] = [
  { id: 1, name: '庭院球场', bossName: '蔡徐坤', waves: 5, zombiesPerWave: [5, 8, 10, 12, 15], arenaColor: 0x1a1a2e, groundColor: 0xc4843b },
  { id: 2, name: '街头球场', bossName: '詹姆斯', waves: 5, zombiesPerWave: [8, 10, 12, 15, 18], arenaColor: 0x1a1a3e, groundColor: 0x888888 },
  { id: 3, name: '殿堂球馆', bossName: '乔丹', waves: 5, zombiesPerWave: [10, 13, 15, 18, 20], arenaColor: 0x1a1a3e, groundColor: 0xb8860b },
  { id: 4, name: '空港停机坪', bossName: '直升机', waves: 5, zombiesPerWave: [12, 15, 18, 20, 25], arenaColor: 0x1a2a3e, groundColor: 0x555555 },
];
```

- [ ] **Step 2: Write LevelManager**

```typescript
// src/game/levels/LevelManager.ts
import { WaveSpawner } from '@/game/entities/WaveSpawner';
import { Boss } from '@/game/entities/Boss';
import { BossAI, BossAction } from '@/game/ai/BossAI';
import { LEVEL_CONFIGS } from './LevelConfigs';
import { createCaiXukunModel, createLeBronModel, createJordanModel, createHelicopterModel } from '@/game/models/BossModels';
import { SceneManager } from '@/game/engine/SceneManager';
import { useGameStore } from '@/store/gameStore';
import * as THREE from 'three';

const BOSS_MODEL_FACTORIES: Record<string, () => THREE.Group> = {
  '蔡徐坤': createCaiXukunModel,
  '詹姆斯': createLeBronModel,
  '乔丹': createJordanModel,
  '直升机': createHelicopterModel,
};

export class LevelManager {
  waveSpawner: WaveSpawner;
  boss: Boss | null = null;
  private sceneManager: SceneManager;
  private currentLevel = 0;
  private currentWave = 1;
  private bossActive = false;
  private bossActions: BossAction[] = [];

  constructor(sceneManager: SceneManager) {
    this.sceneManager = sceneManager;
    this.waveSpawner = new WaveSpawner(sceneManager.scene);
  }

  startLevel(levelId: number) {
    this.currentLevel = levelId;
    this.currentWave = 1;
    this.bossActive = false;
    this.boss = null;
    this.bossActions = [];

    const config = LEVEL_CONFIGS[levelId - 1];
    this.sceneManager.scene.background = new THREE.Color(config.arenaColor);
    (this.sceneManager.ground.material as THREE.MeshStandardMaterial).color.set(config.groundColor);

    useGameStore.getState().setLevel(levelId);
    useGameStore.getState().setWave(1);
    this.waveSpawner.startWave(levelId, 1);
  }

  update(delta: number, playerPos: THREE.Vector3) {
    if (this.bossActive && this.boss && !this.boss.dead) {
      this.bossActions = BossAI.update(this.boss, playerPos, delta);
      return;
    }

    if (!this.bossActive) {
      this.waveSpawner.update(delta, playerPos);

      if (this.waveSpawner.isWaveComplete()) {
        if (this.currentWave >= 5) {
          // Spawn boss
          this.spawnBoss();
        } else {
          // Next wave
          this.currentWave++;
          useGameStore.getState().setWave(this.currentWave);
          this.waveSpawner.startWave(this.currentLevel, this.currentWave);
        }
      }
    }

    // Check boss defeated
    if (this.boss?.dead) {
      useGameStore.getState().setGameState('victory');
    }
  }

  private spawnBoss() {
    const config = LEVEL_CONFIGS[this.currentLevel - 1];
    const factory = BOSS_MODEL_FACTORIES[config.bossName];
    if (!factory) return;

    this.boss = new Boss(config.bossName, this.sceneManager.scene, factory);
    this.bossActive = true;
    this.waveSpawner.clear();
  }

  getActiveBossActions(): BossAction[] {
    const actions = this.bossActions;
    this.bossActions = [];
    return actions;
  }

  isBossActive(): boolean { return this.bossActive && this.boss !== null && !this.boss.dead; }

  cleanup() {
    this.waveSpawner.clear();
    if (this.boss) {
      this.sceneManager.scene.remove(this.boss.mesh);
      this.boss = null;
    }
  }
}
```

- [ ] **Step 3: Integrate LevelManager into GameCanvas**

Replace the standalone WaveSpawner with LevelManager:

```typescript
// In GameCanvas.tsx, replace:
// const waveSpawner = new WaveSpawner(sceneManager.scene);
// with:
import { LevelManager } from '@/game/levels/LevelManager';
const levelManager = new LevelManager(sceneManager);
const currentLevel = useGameStore.getState().currentLevel;
levelManager.startLevel(currentLevel);

// In update loop, replace waveSpawner references:
levelManager.update(delta, player.position);
// ... skills use levelManager.waveSpawner.getAliveZombies()
// ... collision uses levelManager.waveSpawner.zombies

// Process boss actions:
const bossActions = levelManager.getActiveBossActions();
for (const action of bossActions) {
  if (action.type === 'skill1') {
    // Damage player if in range
    const target = action.target;
    if (target && player.position.distanceTo(target) < 3) {
      useGameStore.getState().setPlayerHp(useGameStore.getState().playerHp - (action.damage || 20));
    }
  }
  if (action.type === 'skill2' && action.spawnCount && action.spawnCount > 0) {
    // Spawn extra zombies mid-boss-fight
    for (let i = 0; i < action.spawnCount; i++) {
      levelManager.waveSpawner['spawnZombie']?.();
    }
  }
}
```

- [ ] **Step 4: Handle game over and victory transitions**

```typescript
// Check player death
if (useGameStore.getState().playerHp <= 0) {
  useGameStore.getState().setGameState('defeat');
}

// Check boss defeat
if (levelManager.boss?.dead) {
  // Award boss gold + unlock next level
  useGameStore.getState().addGold(levelManager.boss.gold);
  const progress = useGameStore.getState();
  // Unlock next level via progress store
  setTimeout(() => useGameStore.getState().setGameState('victory'), 1000);
}
```

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add level manager with wave progression and boss battles"
```

---

## Task 8: React UI — Menus, HUD, Level Select

**Files:**
- Create: `src/ui/menus/MainMenu.tsx`
- Create: `src/ui/menus/LevelSelect.tsx`
- Create: `src/ui/hud/GameHUD.tsx`
- Create: `src/ui/components/VictoryPanel.tsx`
- Create: `src/ui/components/DefeatPanel.tsx`
- Create: `src/ui/components/PauseMenu.tsx`
- Modify: `src/App.tsx` (wire everything together)
- Modify: `src/store/gameStore.ts` (add menu navigation)
- Create: `src/store/progressStore.ts`

- [ ] **Step 1: Write progressStore (localStorage)**

```typescript
// src/store/progressStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressStore {
  unlockedLevels: number;
  ownedSkins: string[];
  equippedSkin: string;
  skillLevels: { elbowStrike: number; ballThrow: number; mambaMoment: number };
  totalGold: number;

  unlockLevel: (level: number) => void;
  buySkin: (skinName: string) => void;
  equipSkin: (skinName: string) => void;
  upgradeSkill: (skill: string) => void;
  setTotalGold: (g: number) => void;
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      unlockedLevels: 1,
      ownedSkins: ['default'],
      equippedSkin: 'default',
      skillLevels: { elbowStrike: 1, ballThrow: 1, mambaMoment: 1 },
      totalGold: 0,

      unlockLevel: (level) => set(s => ({ unlockedLevels: Math.max(s.unlockedLevels, level) })),
      buySkin: (skin) => set(s => ({ ownedSkins: [...new Set([...s.ownedSkins, skin])] })),
      equipSkin: (skin) => set({ equippedSkin: skin }),
      upgradeSkill: (skill) => set(s => ({
        skillLevels: { ...s.skillLevels, [skill]: Math.min(s.skillLevels[skill as keyof typeof s.skillLevels] + 1, 5) }
      })),
      setTotalGold: (g) => set({ totalGold: g }),
    }),
    { name: 'kobe-vs-zombies-progress' }
  )
);
```

- [ ] **Step 2: Write MainMenu**

```tsx
// src/ui/menus/MainMenu.tsx
import { Button, Typography } from 'antd';
import { PlayCircleOutlined, ShopOutlined, SettingOutlined } from '@ant-design/icons';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';

const { Title } = Typography;

export default function MainMenu() {
  const setGameState = useGameStore(s => s.setGameState);

  return (
    <div style={{
      width: '100vw', height: '100vh',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #4a1a6b 50%, #1a1a2e 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: 24
    }}>
      <Title style={{ color: '#ffd700', fontSize: 48, marginBottom: 8, textShadow: '0 0 20px rgba(255,215,0,0.5)' }}>
        🏀 Kobe vs Zombies
      </Title>
      <Title level={3} style={{ color: '#aaa', marginBottom: 40, fontWeight: 400 }}>
        Mamba Forever
      </Title>

      <Button
        type="primary" size="large" icon={<PlayCircleOutlined />}
        style={{ width: 240, height: 56, fontSize: 20, background: '#ffd700', borderColor: '#ffd700', color: '#1a1a2e', fontWeight: 'bold' }}
        onClick={() => setGameState('playing')}
      >
        开始游戏
      </Button>

      <Button
        size="large" icon={<ShopOutlined />}
        style={{ width: 240, height: 48, fontSize: 18 }}
        onClick={() => setGameState('shop' as any)}
      >
        商店
      </Button>

      <div style={{ position: 'absolute', bottom: 40, color: '#666', fontSize: 14 }}>
        v1.0 — Electron + Three.js
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write GameHUD**

```tsx
// src/ui/hud/GameHUD.tsx
import { useGameStore } from '@/store/gameStore';
import { Progress, Badge, Space } from 'antd';
import { HeartOutlined, ThunderboltOutlined, GoldOutlined } from '@ant-design/icons';

export default function GameHUD() {
  const hp = useGameStore(s => s.playerHp);
  const maxHp = useGameStore(s => s.playerMaxHp);
  const gold = useGameStore(s => s.gold);
  const wave = useGameStore(s => s.currentWave);
  const level = useGameStore(s => s.currentLevel);
  const skills = useGameStore(s => s.skills);
  const mambaActive = useGameStore(s => s.mambaActive);

  const formatCD = (cd: number) => cd > 0 ? `${cd.toFixed(1)}s` : '就绪';

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0,
      padding: '12px 20px', display: 'flex', justifyContent: 'space-between',
      background: 'rgba(0,0,0,0.5)', zIndex: 100, pointerEvents: 'none'
    }}>
      {/* Left: HP + Level */}
      <Space direction="vertical" size={4}>
        <div style={{ color: '#ff4444', fontSize: 16, fontWeight: 'bold' }}>
          <HeartOutlined /> HP {Math.ceil(hp)}/{maxHp}
        </div>
        <Progress percent={Math.round(hp / maxHp * 100)} showInfo={false} strokeColor="#ff4444" trailColor="#333" size="small" style={{ width: 200 }} />
        <div style={{ color: '#aaa', fontSize: 13 }}>
          关卡 {level} · 第 {wave}/5 波
        </div>
      </Space>

      {/* Center: Skills */}
      <Space size={16}>
        <SkillBadge name="肘击" cd={skills.elbowStrike.cooldown} color="#ffd700" level={skills.elbowStrike.level} leftClick />
        <SkillBadge name="篮球" cd={skills.ballThrow.cooldown} color="#ff6b35" level={skills.ballThrow.level} rightClick />
        <SkillBadge name="曼巴" cd={skills.mambaMoment.cooldown} color={mambaActive ? '#ff0000' : '#ff4500'} level={skills.mambaMoment.level} spaceKey active={mambaActive} />
      </Space>

      {/* Right: Gold */}
      <div style={{ color: '#ffd700', fontSize: 20, fontWeight: 'bold' }}>
        <GoldOutlined /> {gold}
      </div>
    </div>
  );
}

function SkillBadge({ name, cd, color, level, leftClick, rightClick, spaceKey, active }: any) {
  return (
    <div style={{
      background: 'rgba(0,0,0,0.6)', borderRadius: 8, padding: '6px 12px',
      border: active ? `2px solid ${color}` : `1px solid ${color}44`,
      textAlign: 'center', minWidth: 80
    }}>
      <div style={{ color, fontSize: 14, fontWeight: 'bold' }}>{name} Lv{level}</div>
      <div style={{ color: cd > 0 ? '#888' : '#0f0', fontSize: 12 }}>{formatCD(cd)}</div>
      <div style={{ color: '#666', fontSize: 10 }}>
        {leftClick && '🖱️左键'}
        {rightClick && '🖱️右键'}
        {spaceKey && '⌨️空格'}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Write VictoryPanel, DefeatPanel, PauseMenu**

```tsx
// src/ui/components/VictoryPanel.tsx
import { Button, Modal, Typography } from 'antd';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { LEVELS } from '@/utils/constants';

export default function VictoryPanel() {
  const setGameState = useGameStore(s => s.setGameState);
  const level = useGameStore(s => s.currentLevel);
  const gold = useGameStore(s => s.gold);
  const unlockLevel = useProgressStore(s => s.unlockLevel);

  const isFinalLevel = level >= 4;

  return (
    <Modal open title={isFinalLevel ? '🏆 全部通关！' : '🎉 胜利！'} footer={null} closable={false} centered>
      <Typography.Title level={3} style={{ textAlign: 'center' }}>
        {isFinalLevel ? '恭喜！你击败了直升机，拯救了篮球世界！' : `${LEVELS[level as keyof typeof LEVELS].boss} 已被击败！`}
      </Typography.Title>
      <Typography.Paragraph style={{ textAlign: 'center', fontSize: 18 }}>
        获得金币：<span style={{ color: '#ffd700', fontWeight: 'bold' }}>{gold}</span>
      </Typography.Paragraph>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20 }}>
        {!isFinalLevel && (
          <Button type="primary" size="large" onClick={() => { unlockLevel(level + 1); setGameState('levelSelect' as any); }}>
            下一关
          </Button>
        )}
        <Button size="large" onClick={() => setGameState('levelSelect' as any)}>关卡选择</Button>
        <Button size="large" onClick={() => setGameState('menu')}>返回主菜单</Button>
      </div>
    </Modal>
  );
}

// src/ui/components/DefeatPanel.tsx
export function DefeatPanel() {
  const setGameState = useGameStore(s => s.setGameState);

  return (
    <Modal open title="💀 被僵尸击败了！" footer={null} closable={false} centered>
      <Typography.Title level={4} style={{ textAlign: 'center' }}>Mamba 不会放弃...</Typography.Title>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20 }}>
        <Button type="primary" size="large" onClick={() => setGameState('playing')}>再试一次</Button>
        <Button size="large" onClick={() => setGameState('menu')}>返回主菜单</Button>
      </div>
    </Modal>
  );
}

// src/ui/components/PauseMenu.tsx
export function PauseMenu() {
  const setGameState = useGameStore(s => s.setGameState);

  return (
    <Modal open title="⏸️ 暂停" footer={null} closable={false} centered>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
        <Button type="primary" size="large" style={{ width: 200 }} onClick={() => setGameState('playing')}>继续游戏</Button>
        <Button size="large" style={{ width: 200 }} onClick={() => setGameState('menu')}>返回主菜单</Button>
      </div>
    </Modal>
  );
}
```

- [ ] **Step 5: Write LevelSelect**

```tsx
// src/ui/menus/LevelSelect.tsx
import { Button, Card, Typography, Row, Col, Tag } from 'antd';
import { LockOutlined, TrophyOutlined } from '@ant-design/icons';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { LEVEL_CONFIGS } from '@/game/levels/LevelConfigs';

export default function LevelSelect() {
  const setGameState = useGameStore(s => s.setGameState);
  const setLevel = useGameStore(s => s.setLevel);
  const unlockedLevels = useProgressStore(s => s.unlockedLevels);

  return (
    <div style={{
      width: '100vw', height: '100vh',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #2a1a4e 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 40
    }}>
      <Typography.Title style={{ color: '#ffd700', marginBottom: 32 }}>选择关卡</Typography.Title>

      <Row gutter={[24, 24]} justify="center" style={{ maxWidth: 900 }}>
        {LEVEL_CONFIGS.map(config => {
          const unlocked = config.id <= unlockedLevels;
          return (
            <Col key={config.id} xs={24} sm={12} md={6}>
              <Card
                hoverable={unlocked}
                style={{
                  textAlign: 'center',
                  background: unlocked ? 'rgba(107,63,160,0.3)' : 'rgba(0,0,0,0.3)',
                  border: unlocked ? '1px solid #6b3fa0' : '1px solid #333',
                  opacity: unlocked ? 1 : 0.5
                }}
                onClick={() => {
                  if (!unlocked) return;
                  setLevel(config.id);
                  setGameState('playing');
                }}
              >
                <Typography.Title level={3} style={{ color: unlocked ? '#fff' : '#666' }}>
                  {unlocked ? `关卡 ${config.id}` : <LockOutlined />}
                </Typography.Title>
                <Typography.Paragraph style={{ color: '#aaa' }}>{config.name}</Typography.Paragraph>
                <Tag color="red">{config.bossName}</Tag>
                {unlocked && <div style={{ color: '#ffd700', marginTop: 8 }}>波次: {config.waves}</div>}
              </Card>
            </Col>
          );
        })}
      </Row>

      <Button size="large" style={{ marginTop: 32 }} onClick={() => setGameState('menu')}>返回</Button>
    </div>
  );
}
```

- [ ] **Step 6: Update App.tsx to wire all states**

```tsx
// src/App.tsx
import { ConfigProvider } from 'antd';
import { useGameStore, GameState } from '@/store/gameStore';
import GameCanvas from '@/ui/components/GameCanvas';
import MainMenu from '@/ui/menus/MainMenu';
import LevelSelect from '@/ui/menus/LevelSelect';
import GameHUD from '@/ui/hud/GameHUD';
import VictoryPanel from '@/ui/components/VictoryPanel';
import { DefeatPanel } from '@/ui/components/DefeatPanel';
import { PauseMenu } from '@/ui/components/PauseMenu';
import ShopPanel from '@/ui/shop/ShopPanel';
import { useEffect } from 'react';

export default function App() {
  const gameState = useGameStore(s => s.gameState);

  // Global keyboard listener for pause
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        const state = useGameStore.getState().gameState;
        if (state === 'playing') useGameStore.getState().setGameState('paused');
        else if (state === 'paused') useGameStore.getState().setGameState('playing');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#722ed1' } }}>
      <GameCanvas />
      {gameState === 'menu' && <MainMenu />}
      {gameState === 'levelSelect' && <LevelSelect />}
      {gameState === 'playing' && <GameHUD />}
      {gameState === 'paused' && <PauseMenu />}
      {gameState === 'victory' && <VictoryPanel />}
      {gameState === 'defeat' && <DefeatPanel />}
      {gameState === 'shop' && <ShopPanel />}
    </ConfigProvider>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: add full UI — menus, HUD, level select, victory/defeat panels"
```

---

## Task 9: Shop — Skill Upgrades & Skins

**Files:**
- Create: `src/ui/shop/ShopPanel.tsx`
- Modify: `src/store/progressStore.ts`

- [ ] **Step 1: Write ShopPanel**

```tsx
// src/ui/shop/ShopPanel.tsx
import { Button, Card, Typography, Row, Col, Progress, Modal, message } from 'antd';
import { ArrowLeftOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { SKILLS, UPGRADE_COSTS, SKIN_COST } from '@/utils/constants';
import { SKINS } from '@/game/models/KobeModel';

export default function ShopPanel() {
  const setGameState = useGameStore(s => s.setGameState);
  const progress = useProgressStore();

  const handleUpgrade = (skill: string, currentLevel: number) => {
    const cost = UPGRADE_COSTS[currentLevel + 1];
    if (currentLevel >= 5) { message.warning('已满级'); return; }
    if (progress.totalGold < cost) { message.error('金币不足'); return; }
    progress.setTotalGold(progress.totalGold - cost);
    progress.upgradeSkill(skill);
    message.success('升级成功！');
  };

  const handleBuySkin = (skinKey: string, skinName: string) => {
    if (progress.ownedSkins.includes(skinKey)) {
      progress.equipSkin(skinKey);
      message.success(`已装备：${skinName}`);
      return;
    }
    if (progress.totalGold < SKIN_COST) { message.error('金币不足'); return; }
    progress.setTotalGold(progress.totalGold - SKIN_COST);
    progress.buySkin(skinKey);
    progress.equipSkin(skinKey);
    message.success(`购买成功：${skinName}`);
  };

  return (
    <div style={{
      width: '100vw', height: '100vh', overflow: 'auto',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #2a1a4e 100%)',
      padding: 40, color: '#fff'
    }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => setGameState('menu')} style={{ marginBottom: 24 }}>返回</Button>

      <Typography.Title style={{ color: '#ffd700' }}>💰 商店</Typography.Title>
      <Typography.Title level={4} style={{ color: '#ffd700' }}>
        金币余额：{progress.totalGold}
      </Typography.Title>

      {/* Skill Upgrades */}
      <Typography.Title level={3} style={{ color: '#fff', marginTop: 32 }}>技能升级</Typography.Title>
      <Row gutter={[16, 16]}>
        {['elbowStrike', 'ballThrow', 'mambaMoment'].map(skillKey => {
          const level = progress.skillLevels[skillKey as keyof typeof progress.skillLevels];
          const names: Record<string, string> = { elbowStrike: '肘击', ballThrow: '篮球砸', mambaMoment: '曼巴时刻' };
          const cost = UPGRADE_COSTS[level + 1] || 0;
          return (
            <Col key={skillKey} xs={24} md={8}>
              <Card style={{ background: 'rgba(107,63,160,0.3)', border: '1px solid #6b3fa0' }}>
                <Typography.Title level={4} style={{ color: '#ffd700' }}>{names[skillKey]}</Typography.Title>
                <Progress percent={level * 20} format={() => `Lv${level}/5`} strokeColor="#ffd700" />
                <div style={{ marginTop: 12, color: '#aaa' }}>
                  伤害/效果：+{level * 20}%
                </div>
                {level < 5 ? (
                  <Button
                    type="primary" icon={<ShoppingCartOutlined />}
                    style={{ marginTop: 12, background: '#ffd700', borderColor: '#ffd700', color: '#1a1a2e' }}
                    onClick={() => handleUpgrade(skillKey, level)}
                  >
                    升级 — {cost} 💰
                  </Button>
                ) : (
                  <Button disabled style={{ marginTop: 12 }}>已满级</Button>
                )}
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Skins */}
      <Typography.Title level={3} style={{ color: '#fff', marginTop: 40 }}>科比皮肤</Typography.Title>
      <Row gutter={[16, 16]}>
        {Object.entries(SKINS).map(([key, skin]) => {
          const owned = progress.ownedSkins.includes(key);
          const equipped = progress.equippedSkin === key;
          return (
            <Col key={key} xs={12} md={6}>
              <Card
                style={{
                  background: equipped ? 'rgba(255,215,0,0.2)' : 'rgba(0,0,0,0.3)',
                  border: equipped ? '2px solid #ffd700' : '1px solid #333',
                  textAlign: 'center'
                }}
              >
                <div style={{
                  width: 80, height: 80, borderRadius: '50%',
                  background: `#${skin.primary.toString(16).padStart(6, '0')}`,
                  margin: '0 auto 12px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `3px solid #${skin.accent.toString(16).padStart(6, '0')}`
                }}>
                  <span style={{ color: '#fff', fontSize: 32 }}>🏀</span>
                </div>
                <Typography.Text style={{ color: '#fff' }}>{skin.name}</Typography.Text>
                <div style={{ color: '#aaa', fontSize: 12, marginBottom: 8 }}>#{skin.number}</div>
                {equipped ? (
                  <Button disabled size="small" style={{ background: '#ffd700', color: '#1a1a2e' }}>已装备</Button>
                ) : (
                  <Button
                    size="small"
                    style={{ background: owned ? '#6b3fa0' : '#ffd700', borderColor: 'transparent', color: '#1a1a2e' }}
                    onClick={() => handleBuySkin(key, skin.name)}
                  >
                    {owned ? '装备' : `购买 — ${SKIN_COST}💰`}
                  </Button>
                )}
              </Card>
            </Col>
          );
        })}
      </Row>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: add shop — skill upgrades and skin purchases"
```

---

## Task 10: Packaging & Polish

**Files:**
- Modify: `electron-builder.yml`
- Modify: `electron/main.ts`
- Create: `src/utils/audio.ts`

- [ ] **Step 1: Write electron-builder.yml**

```yaml
appId: com.kobevszombies.app
productName: Kobe vs Zombies
directories:
  output: release
files:
  - dist-renderer/**/*
  - electron/**/*.js
  - package.json
win:
  target: portable
  icon: assets/icon.ico
extraResources:
  - from: assets
    to: assets
```

- [ ] **Step 2: Write audio manager**

```typescript
// src/utils/audio.ts
import { Howl } from 'howler';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Map<string, Howl> = new Map();
  private muted = false;

  constructor() {
    // Generate simple SFX programmatically using Web Audio API — no external files needed
    // BGM — silent for now, can add later
  }

  playSfx(name: string) {
    if (this.muted) return;
    // Play simple tone using OscillatorNode for different sound effects
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (name) {
      case 'elbow': osc.frequency.value = 200; osc.type = 'sawtooth'; gain.gain.value = 0.3; break;
      case 'ball': osc.frequency.value = 500; osc.type = 'sine'; gain.gain.value = 0.2; break;
      case 'mamba': osc.frequency.value = 800; osc.type = 'triangle'; gain.gain.value = 0.4; break;
      case 'hit': osc.frequency.value = 100; osc.type = 'square'; gain.gain.value = 0.3; break;
      case 'zombieDie': osc.frequency.value = 60; osc.type = 'sawtooth'; gain.gain.value = 0.2; break;
    }

    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.stop(ctx.currentTime + 0.3);
  }

  toggleMute() { this.muted = !this.muted; return this.muted; }
}

export const audio = new AudioManager();
```

- [ ] **Step 3: Update package.json build script**

```json
{
  "scripts": {
    "dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && cross-env NODE_ENV=development electron .\"",
    "build:renderer": "vite build",
    "build:electron": "tsc -p tsconfig.electron.json",
    "build": "npm run build:renderer && npm run build:electron && electron-builder",
    "pack": "npm run build:renderer && npm run build:electron && electron-builder --dir",
    "dist": "npm run build:renderer && npm run build:electron && electron-builder --win portable"
  }
}
```

- [ ] **Step 4: Create tsconfig.electron.json for Electron main process**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "electron",
    "rootDir": "electron-src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["electron-src"]
}
```

Note: move `electron/main.ts` to `electron-src/main.ts` so compiled JS goes to `electron/main.js`.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add packaging config, audio system, and electron-builder setup"
```

---

## Task 11: Integration Testing & Final Polish

- [ ] **Step 1: Run dev and test full flow**

```bash
cd /d/workspace/develop/2026-06/kobe-vs-zombies && npm run dev
```

Test checklist:
1. Main menu displays
2. Click "开始游戏" → Kobe on court, WASD moves
3. Zombies spawn, approach, take damage from skills
4. Left click = elbow strike, right click = ball throw, space = mamba
5. Gold drops on zombie kill, HUD updates
6. After 5 waves → Boss spawns
7. Defeat boss → Victory screen → Next level unlocks
8. Shop: upgrade skills, buy skins
9. Pause with Escape

- [ ] **Step 2: Fix any issues found during integration testing**

Common issues to check:
- Module resolution (adjust `@/` alias if needed in vite.config.ts)
- Three.js import style (`import * as THREE from 'three'` consistently)
- Cannon-es types
- Zustand selector performance

- [ ] **Step 3: Final packaging build**

```bash
npm run dist
```

Expected: `release/Kobe vs Zombies.exe` produced.

- [ ] **Step 4: Final commit**

```bash
git add -A && git commit -m "chore: integration fixes and final polish"
```
