import { create } from 'zustand';

interface ProgressStore {
  skillLevels: Record<string, number>;
  ownedSkins: string[];
  equippedSkin: string;
  unlockedLevels: number;
  totalGold: number;
  upgradeSkill: (skillKey: string) => void;
  buySkin: (skinKey: string) => void;
  equipSkin: (skinKey: string) => void;
  unlockLevel: (level: number) => void;
  setTotalGold: (gold: number) => void;
}

export const useProgressStore = create<ProgressStore>((set) => ({
  skillLevels: { elbowStrike: 1, ballThrow: 1, mambaMoment: 1 },
  ownedSkins: ['default'],
  equippedSkin: 'default',
  unlockedLevels: 1,
  totalGold: 0,
  upgradeSkill: (skillKey) => set(s => ({
    skillLevels: { ...s.skillLevels, [skillKey]: Math.min((s.skillLevels[skillKey] || 1) + 1, 5) }
  })),
  buySkin: (skinKey) => set(s => ({
    ownedSkins: s.ownedSkins.includes(skinKey) ? s.ownedSkins : [...s.ownedSkins, skinKey]
  })),
  equipSkin: (skinKey) => set({ equippedSkin: skinKey }),
  unlockLevel: (level) => set(s => ({ unlockedLevels: Math.max(s.unlockedLevels, level) })),
  setTotalGold: (gold) => set({ totalGold: gold }),
}));
