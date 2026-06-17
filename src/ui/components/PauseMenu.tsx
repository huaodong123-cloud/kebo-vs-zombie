import { Button, Modal } from 'antd';
import { useGameStore } from '@/store/gameStore';

export default function PauseMenu() {
  const setGameState = useGameStore(s => s.setGameState);

  return (
    <Modal open title="⏸️ 暂停" footer={null} closable={false} centered>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
        <Button type="primary" size="large" style={{ width: 200 }} onClick={() => setGameState('playing')}>继续游戏</Button>
        <Button size="large" style={{ width: 200 }} onClick={() => setGameState('menu')}>返回主菜单</Button>
      </div>
    </Modal>
  );
}
