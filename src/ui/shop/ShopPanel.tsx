import { Button, Card, Typography, Row, Col, Progress, message } from 'antd';
import { ArrowLeftOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { SKILLS, UPGRADE_COSTS, SKIN_COST } from '@/utils/constants';
import { SKINS } from '@/game/models/KobeModel';

export default function ShopPanel() {
  const setGameState = useGameStore(s => s.setGameState);
  const gameGold = useGameStore(s => s.gold);
  const progress = useProgressStore();

  const totalGold = progress.totalGold + gameGold;

  const handleUpgrade = (skillKey: string, currentLevel: number) => {
    const cost = UPGRADE_COSTS[currentLevel + 1];
    if (!cost) { message.warning('已满级'); return; }
    if (totalGold < cost) { message.error('金币不足'); return; }

    // Deduct from game gold first, then progress
    const remaining = gameGold - cost;
    if (remaining >= 0) {
      useGameStore.getState().addGold(-cost);
    } else {
      useGameStore.getState().addGold(-gameGold);
      progress.setTotalGold(progress.totalGold + remaining);
    }
    progress.upgradeSkill(skillKey);
    message.success('升级成功！');
  };

  const handleBuySkin = (skinKey: string, skinName: string) => {
    if (progress.ownedSkins.includes(skinKey)) {
      progress.equipSkin(skinKey);
      message.success(`已装备：${skinName}`);
      return;
    }
    if (totalGold < SKIN_COST) { message.error('金币不足'); return; }

    const remaining = gameGold - SKIN_COST;
    if (remaining >= 0) {
      useGameStore.getState().addGold(-SKIN_COST);
    } else {
      useGameStore.getState().addGold(-gameGold);
      progress.setTotalGold(progress.totalGold + remaining);
    }
    progress.buySkin(skinKey);
    progress.equipSkin(skinKey);
    message.success(`购买成功：${skinName}`);
  };

  const skillNames: Record<string, string> = {
    elbowStrike: '肘击', ballThrow: '篮球砸', mambaMoment: '曼巴时刻'
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'linear-gradient(135deg, #1a1a2e 0%, #2a1a4e 100%)',
      padding: 40, color: '#fff', overflow: 'auto'
    }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => setGameState('menu')} style={{ marginBottom: 24 }}>
        返回
      </Button>

      <Typography.Title style={{ color: '#ffd700' }}>💰 商店</Typography.Title>
      <Typography.Title level={4} style={{ color: '#ffd700', marginBottom: 32 }}>
        金币余额：{totalGold} 💰
      </Typography.Title>

      {/* Skill Upgrades */}
      <Typography.Title level={3} style={{ color: '#fff', marginTop: 32 }}>技能升级</Typography.Title>
      <Row gutter={[16, 16]}>
        {Object.entries(progress.skillLevels).map(([skillKey, level]) => {
          const cost = UPGRADE_COSTS[level + 1] || 0;
          const skillConfig = SKILLS[skillKey.toUpperCase().replace('STRIKE', '').replace('THROW', '').replace('MOMENT', '') as keyof typeof SKILLS];
          return (
            <Col key={skillKey} xs={24} md={8}>
              <Card style={{ background: 'rgba(107,63,160,0.3)', border: '1px solid #6b3fa0' }}>
                <Typography.Title level={4} style={{ color: '#ffd700' }}>{skillNames[skillKey]}</Typography.Title>
                <Progress percent={level * 20} format={() => `Lv${level}/5`} strokeColor="#ffd700" />
                <div style={{ marginTop: 12, color: '#aaa' }}>
                  {skillKey === 'elbowStrike' && `伤害：${Math.round(SKILLS.ELBOW.baseDamage * (1 + (level - 1) * 0.2))} · 范围：${(SKILLS.ELBOW.range + level * 0.3).toFixed(1)}m`}
                  {skillKey === 'ballThrow' && `伤害：${Math.round(SKILLS.BALL.baseDamage * (1 + (level - 1) * 0.2))} · 穿透：${SKILLS.BALL.pierce + Math.floor(level / 2)}个`}
                  {skillKey === 'mambaMoment' && `持续时间：${(SKILLS.MAMBA.duration + level * 0.5).toFixed(1)}s · CD减免：${Math.round(SKILLS.MAMBA.cdReduction * 100)}%`}
                </div>
                {level < 5 ? (
                  <Button type="primary" icon={<ShoppingCartOutlined />}
                    style={{ marginTop: 12, background: '#ffd700', borderColor: '#ffd700', color: '#1a1a2e' }}
                    onClick={() => handleUpgrade(skillKey, level)}
                  >
                    升级 — {cost} 💰
                  </Button>
                ) : (
                  <Button disabled style={{ marginTop: 12 }}>已满级</Button>
                )}
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Skins */}
      <Typography.Title level={3} style={{ color: '#fff', marginTop: 40 }}>科比皮肤</Typography.Title>
      <Row gutter={[16, 16]}>
        {Object.entries(SKINS).map(([key, skin]) => {
          const owned = progress.ownedSkins.includes(key);
          const equipped = progress.equippedSkin === key;
          return (
            <Col key={key} xs={12} md={6}>
              <Card style={{
                background: equipped ? 'rgba(255,215,0,0.2)' : 'rgba(0,0,0,0.3)',
                border: equipped ? '2px solid #ffd700' : '1px solid #333',
                textAlign: 'center'
              }}>
                <div style={{
                  width: 80, height: 80, borderRadius: '50%', margin: '0 auto 12px',
                  background: `#${skin.primary.toString(16).padStart(6, '0')}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `3px solid #${skin.accent.toString(16).padStart(6, '0')}`
                }}>
                  <span style={{ color: '#fff', fontSize: 32 }}>🏀</span>
                </div>
                <Typography.Text style={{ color: '#fff', display: 'block' }}>{skin.name}</Typography.Text>
                <div style={{ color: '#aaa', fontSize: 12, marginBottom: 8 }}>#{skin.number}</div>
                {equipped ? (
                  <Button disabled size="small" style={{ background: '#ffd700', color: '#1a1a2e' }}>已装备</Button>
                ) : owned ? (
                  <Button size="small" style={{ background: '#6b3fa0', borderColor: 'transparent', color: '#fff' }}
                    onClick={() => handleBuySkin(key, skin.name)}>装备</Button>
                ) : (
                  <Button size="small" style={{ background: '#ffd700', borderColor: 'transparent', color: '#1a1a2e' }}
                    onClick={() => handleBuySkin(key, skin.name)}>购买 — {SKIN_COST}💰</Button>
                )}
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Skill level sync note */}
      <div style={{ marginTop: 40, padding: 16, background: 'rgba(255,215,0,0.1)', borderRadius: 8, color: '#aaa', fontSize: 13 }}>
        <Typography.Text style={{ color: '#ffd700' }}>💡 提示：</Typography.Text>
        技能升级后会在下一局游戏中生效。皮肤装备后即时生效。
      </div>
    </div>
  );
}
