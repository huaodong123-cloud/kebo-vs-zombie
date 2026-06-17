import { ConfigProvider } from 'antd';
import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import GameCanvas from '@/ui/components/GameCanvas';
import MainMenu from '@/ui/menus/MainMenu';
import LevelSelect from '@/ui/menus/LevelSelect';
import GameHUD from '@/ui/hud/GameHUD';
import VictoryPanel from '@/ui/components/VictoryPanel';
import DefeatPanel from '@/ui/components/DefeatPanel';
import PauseMenu from '@/ui/components/PauseMenu';
import ShopPanel from '@/ui/shop/ShopPanel';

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
