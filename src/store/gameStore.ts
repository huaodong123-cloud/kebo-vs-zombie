import { create } from 'zustand';

export type GameState = 'menu' | 'playing' | 'paused' | 'victory' | 'defeat' | 'levelSelect' | 'shop';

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
  resetSkills: () => void;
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
    const cdMult = s.mambaActive ? (1 - 0.6) : 1;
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
    const dur = 5;
    setTimeout(() => { useGameStore.setState({ mambaActive: false }); }, dur * 1000);
    return { mambaActive: true, skills: { ...s.skills, mambaMoment: { ...s.skills.mambaMoment, cooldown: s.skills.mambaMoment.maxCooldown } } };
  }),
  resetSkills: () => set({
    skills: {
      elbowStrike: { level: 1, cooldown: 0, maxCooldown: 2, damage: 30 },
      ballThrow: { level: 1, cooldown: 0, maxCooldown: 5, damage: 50 },
      mambaMoment: { level: 1, cooldown: 0, maxCooldown: 30, damage: 0 },
    }
  }),
}));
