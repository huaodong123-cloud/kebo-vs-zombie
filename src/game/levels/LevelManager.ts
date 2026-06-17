import { WaveSpawner } from '@/game/entities/WaveSpawner';
import { Boss } from '@/game/entities/Boss';
import { BossAI, BossAction } from '@/game/ai/BossAI';
import { LEVEL_CONFIGS } from './LevelConfigs';
import {
  createCaiXukunModel, createLeBronModel,
  createJordanModel, createHelicopterModel
} from '@/game/models/BossModels';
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
  private lastAttackTick = -1;
  private bossDefeatedHandled = false;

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
    this.bossDefeatedHandled = false;

    const config = LEVEL_CONFIGS[levelId - 1];
    this.sceneManager.scene.background = new THREE.Color(config.arenaColor);
    (this.sceneManager.ground.material as THREE.MeshStandardMaterial).color.set(config.groundColor);

    useGameStore.getState().setLevel(levelId);
    useGameStore.getState().setWave(1);
    useGameStore.getState().setPlayerHp(100);
    this.waveSpawner.startWave(levelId, 1);
  }

  update(delta: number, playerPos: THREE.Vector3) {
    if (this.bossActive && this.boss && !this.boss.dead) {
      // Boss phase
      const actions = BossAI.update(this.boss, playerPos, delta);
      this.bossActions.push(...actions);

      // Process boss damage to player
      for (const action of actions) {
        if (action.type === 'skill1' && action.target) {
          const dist = playerPos.distanceTo(action.target);
          if (dist < 3 && action.damage) {
            useGameStore.getState().setPlayerHp(
              useGameStore.getState().playerHp - action.damage * (1 / 60)
            );
          }
        }
        // skill2 with spawnCount > 0 means spawn extra zombies during boss fight
        if (action.type === 'skill2' && action.spawnCount && action.spawnCount > 0) {
          // Spawn extra zombies during boss fight
          for (let i = 0; i < action.spawnCount; i++) {
            this.waveSpawner.spawnZombie();
          }
        }
        // skill2 with spawnCount == 0 is hurricane — constant damage if close
        if (action.type === 'skill2' && action.spawnCount === 0 && this.boss) {
          const dist = playerPos.distanceTo(this.boss.position);
          if (dist < 8) {
            useGameStore.getState().setPlayerHp(
              useGameStore.getState().playerHp - 0.5
            );
          }
        }
      }
      return;
    }

    // Wave phase
    if (!this.bossActive) {
      this.waveSpawner.update(delta, playerPos);

      if (this.waveSpawner.isWaveComplete()) {
        if (this.currentWave >= 5) {
          this.spawnBoss();
        } else {
          this.currentWave++;
          useGameStore.getState().setWave(this.currentWave);
          this.waveSpawner.startWave(this.currentLevel, this.currentWave);
        }
      }
    }

    // Check boss defeated (only once)
    if (this.boss && this.boss.dead && !this.bossDefeatedHandled) {
      this.bossDefeatedHandled = true;
      // Award boss gold
      useGameStore.getState().addGold(this.boss.gold);
      // Signal victory
      setTimeout(() => {
        useGameStore.getState().setGameState('victory');
      }, 1500);
    }
  }

  private spawnBoss() {
    const config = LEVEL_CONFIGS[this.currentLevel - 1];
    const factory = BOSS_MODEL_FACTORIES[config.bossName];
    if (!factory) return;

    const model = factory();
    this.boss = new Boss(config.bossName, this.sceneManager.scene, model);
    this.bossActive = true;
    this.waveSpawner.clear();
  }

  getActiveBossActions(): BossAction[] {
    const actions = [...this.bossActions];
    this.bossActions = [];
    return actions;
  }

  isBossActive(): boolean {
    return this.bossActive && this.boss !== null && !this.boss.dead;
  }

  getBoss(): Boss | null { return this.boss; }

  cleanup() {
    this.waveSpawner.clear();
    if (this.boss) {
      this.boss.remove(this.sceneManager.scene);
      this.boss = null;
    }
  }
}
