export class AudioManager {
  private muted = false;

  playSfx(name: string) {
    if (this.muted) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      switch (name) {
        case 'elbow': osc.frequency.value = 200; osc.type = 'sawtooth'; gain.gain.value = 0.3; break;
        case 'ball': osc.frequency.value = 500; osc.type = 'sine'; gain.gain.value = 0.2; break;
        case 'mamba': osc.frequency.value = 800; osc.type = 'triangle'; gain.gain.value = 0.4; break;
        case 'hit': osc.frequency.value = 100; osc.type = 'square'; gain.gain.value = 0.3; break;
        case 'zombieDie': osc.frequency.value = 60; osc.type = 'sawtooth'; gain.gain.value = 0.2; break;
        case 'bossHit': osc.frequency.value = 120; osc.type = 'square'; gain.gain.value = 0.3; break;
        case 'bossDie': osc.frequency.value = [80, 60, 40][Math.floor(Math.random() * 3)]; osc.type = 'sawtooth'; gain.gain.value = 0.4; break;
        case 'coin': osc.frequency.value = 1200; osc.type = 'sine'; gain.gain.value = 0.15; break;
      }

      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.stop(ctx.currentTime + 0.3);

      // Cleanup context after sound finishes
      setTimeout(() => { ctx.close(); }, 400);
    } catch {
      // Audio not supported, silently ignore
    }
  }

  toggleMute() { this.muted = !this.muted; return this.muted; }
  isMuted() { return this.muted; }
}

export const audio = new AudioManager();
