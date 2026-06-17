import { ConfigProvider } from 'antd';

export default function App() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#722ed1' } }}>
      <div style={{ width: '100vw', height: '100vh', background: '#1a1a2e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
        Kobe vs Zombies — Ready
      </div>
    </ConfigProvider>
  );
}
