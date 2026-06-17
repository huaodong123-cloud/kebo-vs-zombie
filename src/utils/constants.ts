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

export const ZOMBIE_TYPES: Record<string, { hp: number; speed: number; damage: number; gold: number; color: number; explode?: boolean; explodeDamage?: number; explodeRange?: number; dashCooldown?: number; spitCooldown?: number; spitDamage?: number }> = {
  NORMAL: { hp: 50, speed: 1.0, damage: 10, gold: 10, color: 0x2d5a1e },
  FAT: { hp: 150, speed: 0.5, damage: 20, gold: 20, color: 0x4a6b2a, explode: true, explodeDamage: 50, explodeRange: 3 },
  RUNNER: { hp: 80, speed: 2.0, damage: 15, gold: 15, color: 0x6b8e23, dashCooldown: 3 },
  GIANT: { hp: 200, speed: 0.8, damage: 25, gold: 50, color: 0x8b0000, spitCooldown: 4, spitDamage: 30 },
};

export const LEVELS: Record<number, { name: string; boss: string; waves: number; zombiesPerWave: number[] }> = {
  1: { name: '庭院球场', boss: '蔡徐坤', waves: 5, zombiesPerWave: [5, 8, 10, 12, 15] },
  2: { name: '街头球场', boss: '詹姆斯', waves: 5, zombiesPerWave: [8, 10, 12, 15, 18] },
  3: { name: '殿堂球馆', boss: '乔丹', waves: 5, zombiesPerWave: [10, 13, 15, 18, 20] },
  4: { name: '空港停机坪', boss: '直升机', waves: 5, zombiesPerWave: [12, 15, 18, 20, 25] },
};

export const BOSSES: Record<string, { hp: number; damage: number; speed: number; gold: number }> = {
  '蔡徐坤': { hp: 500, damage: 20, speed: 2.0, gold: 500 },
  '詹姆斯': { hp: 800, damage: 35, speed: 2.5, gold: 500 },
  '乔丹': { hp: 1000, damage: 50, speed: 1.8, gold: 500 },
  '直升机': { hp: 2000, damage: 40, speed: 1.5, gold: 1000 },
};

export const UPGRADE_COSTS = [0, 100, 300, 600, 1000, 1500];
export const SKIN_COST = 2000;
