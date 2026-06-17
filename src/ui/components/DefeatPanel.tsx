import { Button, Modal, Typography } from 'antd';
import { useGameStore } from '@/store/gameStore';

export default function DefeatPanel() {
  const setGameState = useGameStore(s => s.setGameState);

  return (
    <Modal open title="💀 被僵尸击败了！" footer={null} closable={false} centered>
      <Typography.Title level={4} style={{ textAlign: 'center' }}>Mamba 不会放弃...</Typography.Title>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20 }}>
        <Button type="primary" size="large" onClick={() => setGameState('playing')}>再试一次</Button>
        <Button size="large" onClick={() => setGameState('menu')}>返回主菜单</Button>
      </div>
    </Modal>
  );
}
