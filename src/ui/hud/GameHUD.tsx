import { Progress } from 'antd';
import { HeartOutlined, GoldOutlined } from '@ant-design/icons';
import { useGameStore } from '@/store/gameStore';

function SkillBadge({ name, cd, color, level, keyName, active }: {
  name: string; cd: number; color: string; level: number; keyName: string; active?: boolean;
}) {
  const formatCD = (cd: number) => cd > 0 ? `${cd.toFixed(1)}s` : '就绪';
  return (
    <div style={{
      background: 'rgba(0,0,0,0.6)', borderRadius: 8, padding: '6px 12px',
      border: active ? `2px solid ${color}` : `1px solid ${color}44`,
      textAlign: 'center', minWidth: 80
    }}>
      <div style={{ color, fontSize: 14, fontWeight: 'bold' }}>{name} Lv{level}</div>
      <div style={{ color: cd > 0 ? '#888' : '#0f0', fontSize: 12 }}>{formatCD(cd)}</div>
      <div style={{ color: '#666', fontSize: 10 }}>{keyName}</div>
    </div>
  );
}

export default function GameHUD() {
  const hp = useGameStore(s => s.playerHp);
  const maxHp = useGameStore(s => s.playerMaxHp);
  const gold = useGameStore(s => s.gold);
  const wave = useGameStore(s => s.currentWave);
  const level = useGameStore(s => s.currentLevel);
  const skills = useGameStore(s => s.skills);
  const mambaActive = useGameStore(s => s.mambaActive);

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: '12px 20px', display: 'flex', justifyContent: 'space-between',
      background: 'rgba(0,0,0,0.5)', pointerEvents: 'none'
    }}>
      {/* Left: HP + Level */}
      <div>
        <div style={{ color: '#ff4444', fontSize: 16, fontWeight: 'bold' }}>
          <HeartOutlined /> HP {Math.ceil(hp)}/{maxHp}
        </div>
        <Progress percent={Math.round(hp / maxHp * 100)} showInfo={false}
          strokeColor="#ff4444" trailColor="#333" size="small" style={{ width: 200 }} />
        <div style={{ color: '#aaa', fontSize: 13, marginTop: 2 }}>
          关卡 {level} · 第 {wave}/5 波
        </div>
      </div>

      {/* Center: Skills */}
      <div style={{ display: 'flex', gap: 16 }}>
        <SkillBadge name="肘击" cd={skills.elbowStrike.cooldown} color="#ffd700" level={skills.elbowStrike.level} keyName="🖱️左键" />
        <SkillBadge name="篮球" cd={skills.ballThrow.cooldown} color="#ff6b35" level={skills.ballThrow.level} keyName="🖱️右键" />
        <SkillBadge name="曼巴" cd={skills.mambaMoment.cooldown} color={mambaActive ? '#ff0000' : '#ff4500'}
          level={skills.mambaMoment.level} keyName="⌨️空格" active={mambaActive} />
      </div>

      {/* Right: Gold */}
      <div style={{ color: '#ffd700', fontSize: 20, fontWeight: 'bold' }}>
        <GoldOutlined /> {gold}
      </div>
    </div>
  );
}
