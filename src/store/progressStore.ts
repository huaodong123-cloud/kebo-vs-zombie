import { create } from 'zustand';

interface ProgressStore {
  equippedSkin: string;
  unlockedSkins: string[];
  setEquippedSkin: (skin: string) => void;
  unlockSkin: (skin: string) => void;
}

export const useProgressStore = create<ProgressStore>((set) => ({
  equippedSkin: 'default',
  unlockedSkins: ['default'],
  setEquippedSkin: (skin) => set({ equippedSkin: skin }),
  unlockSkin: (skin) => set(s => ({ unlockedSkins: [...s.unlockedSkins, skin] })),
}));
