import { Button, Typography } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useGameStore } from '@/store/gameStore';

export default function ShopPanel() {
  const setGameState = useGameStore(s => s.setGameState);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'linear-gradient(135deg, #1a1a2e 0%, #2a1a4e 100%)',
      padding: 40, color: '#fff'
    }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => setGameState('menu')} style={{ marginBottom: 24 }}>返回</Button>
      <Typography.Title style={{ color: '#ffd700' }}>💰 商店</Typography.Title>
      <Typography.Paragraph style={{ color: '#aaa' }}>商店功能开发中...</Typography.Paragraph>
    </div>
  );
}
