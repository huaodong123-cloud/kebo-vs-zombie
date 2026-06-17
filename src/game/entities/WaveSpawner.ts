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

    const levelData = LEVELS[level];
    const count = levelData ? levelData.zombiesPerWave[wave - 1] || 10 : 10;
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

    // Update AI for all alive zombies
    for (const z of this.zombies) {
      if (!z.dead) {
        ZombieAI.update(z, playerPos, delta);
      }
    }

    // Check wave completion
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
