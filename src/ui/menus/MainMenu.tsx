import { Button, Typography } from 'antd';
import { PlayCircleOutlined, ShopOutlined } from '@ant-design/icons';
import { useGameStore } from '@/store/gameStore';

export default function MainMenu() {
  const setGameState = useGameStore(s => s.setGameState);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'linear-gradient(135deg, #1a1a2e 0%, #4a1a6b 50%, #1a1a2e 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: 24
    }}>
      <Typography.Title style={{ color: '#ffd700', fontSize: 48, marginBottom: 8, textShadow: '0 0 20px rgba(255,215,0,0.5)' }}>
        🏀 Kobe vs Zombies
      </Typography.Title>
      <Typography.Title level={3} style={{ color: '#aaa', marginBottom: 40, fontWeight: 400 }}>
        Mamba Forever
      </Typography.Title>

      <Button type="primary" size="large" icon={<PlayCircleOutlined />}
        style={{ width: 240, height: 56, fontSize: 20, background: '#ffd700', borderColor: '#ffd700', color: '#1a1a2e', fontWeight: 'bold' }}
        onClick={() => setGameState('levelSelect')}
      >
        开始游戏
      </Button>

      <Button size="large" icon={<ShopOutlined />}
        style={{ width: 240, height: 48, fontSize: 18 }}
        onClick={() => setGameState('shop')}
      >
        商店
      </Button>
    </div>
  );
}
