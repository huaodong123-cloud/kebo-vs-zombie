import { create } from 'zustand';

interface ProgressStore {
  equippedSkin: string;
  unlockedSkins: string[];
  unlockedLevels: number;
  totalGold: number;
  setEquippedSkin: (skin: string) => void;
  unlockSkin: (skin: string) => void;
  unlockLevel: (level: number) => void;
  setTotalGold: (gold: number) => void;
}

export const useProgressStore = create<ProgressStore>((set) => ({
  equippedSkin: 'default',
  unlockedSkins: ['default'],
  unlockedLevels: 1,
  totalGold: 0,
  setEquippedSkin: (skin) => set({ equippedSkin: skin }),
  unlockSkin: (skin) => set(s => ({ unlockedSkins: [...s.unlockedSkins, skin] })),
  unlockLevel: (level) => set(s => ({ unlockedLevels: Math.max(s.unlockedLevels, level) })),
  setTotalGold: (gold) => set(s => ({ totalGold: s.totalGold + gold })),
}));
