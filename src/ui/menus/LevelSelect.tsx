import { Button, Card, Typography, Row, Col, Tag } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { LEVEL_CONFIGS } from '@/game/levels/LevelConfigs';

export default function LevelSelect() {
  const setGameState = useGameStore(s => s.setGameState);
  const setLevel = useGameStore(s => s.setLevel);
  const unlockedLevels = useProgressStore(s => s.unlockedLevels);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'linear-gradient(135deg, #1a1a2e 0%, #2a1a4e 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 40, overflow: 'auto'
    }}>
      <Typography.Title style={{ color: '#ffd700', marginBottom: 32 }}>选择关卡</Typography.Title>
      <Row gutter={[24, 24]} justify="center" style={{ maxWidth: 900 }}>
        {LEVEL_CONFIGS.map(config => {
          const unlocked = config.id <= unlockedLevels;
          return (
            <Col key={config.id} xs={24} sm={12} md={6}>
              <Card hoverable={unlocked}
                style={{
                  textAlign: 'center',
                  background: unlocked ? 'rgba(107,63,160,0.3)' : 'rgba(0,0,0,0.3)',
                  border: unlocked ? '1px solid #6b3fa0' : '1px solid #333',
                  opacity: unlocked ? 1 : 0.5, cursor: unlocked ? 'pointer' : 'default'
                }}
                onClick={() => { if (!unlocked) return; setLevel(config.id); setGameState('playing'); }}>
                <Typography.Title level={3} style={{ color: unlocked ? '#fff' : '#666' }}>
                  {unlocked ? `关卡 ${config.id}` : <LockOutlined />}
                </Typography.Title>
                <Typography.Paragraph style={{ color: '#aaa' }}>{config.name}</Typography.Paragraph>
                <Tag color="red">{config.bossName}</Tag>
                {unlocked && <div style={{ color: '#ffd700', marginTop: 8 }}>波次: {config.waves}</div>}
              </Card>
            </Col>
          );
        })}
      </Row>
      <Button size="large" style={{ marginTop: 32 }} onClick={() => setGameState('menu')}>返回</Button>
    </div>
  );
}
