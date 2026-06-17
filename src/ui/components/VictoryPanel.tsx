import { Button, Modal, Typography } from 'antd';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { LEVEL_CONFIGS } from '@/game/levels/LevelConfigs';

export default function VictoryPanel() {
  const setGameState = useGameStore(s => s.setGameState);
  const level = useGameStore(s => s.currentLevel);
  const gold = useGameStore(s => s.gold);
  const unlockLevel = useProgressStore(s => s.unlockLevel);
  const setTotalGold = useProgressStore(s => s.setTotalGold);

  const isFinalLevel = level >= 4;

  const handleNextLevel = () => {
    unlockLevel(level + 1);
    // Save gold to progress
    const gameGold = useGameStore.getState().gold;
    const progressGold = useProgressStore.getState().totalGold;
    setTotalGold(progressGold + gameGold);
    setGameState('levelSelect');
  };

  const handleMenu = () => {
    const gameGold = useGameStore.getState().gold;
    const progressGold = useProgressStore.getState().totalGold;
    setTotalGold(progressGold + gameGold);
    setGameState('menu');
  };

  const bossName = LEVEL_CONFIGS[level - 1]?.bossName || 'Boss';

  return (
    <Modal open title={isFinalLevel ? '🏆 全部通关！' : '🎉 胜利！'} footer={null} closable={false} centered>
      <Typography.Title level={3} style={{ textAlign: 'center' }}>
        {isFinalLevel ? '恭喜！你击败了直升机，拯救了篮球世界！' : `${bossName} 已被击败！`}
      </Typography.Title>
      <Typography.Paragraph style={{ textAlign: 'center', fontSize: 18 }}>
        获得金币：<span style={{ color: '#ffd700', fontWeight: 'bold' }}>{gold}</span>
      </Typography.Paragraph>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20 }}>
        {!isFinalLevel && (
          <Button type="primary" size="large" onClick={handleNextLevel}>下一关</Button>
        )}
        <Button size="large" onClick={() => setGameState('levelSelect')}>关卡选择</Button>
        <Button size="large" onClick={handleMenu}>返回主菜单</Button>
      </div>
    </Modal>
  );
}
