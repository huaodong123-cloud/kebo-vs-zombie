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
