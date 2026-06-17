import * as THREE from 'three';
import { useGameStore } from '@/store/gameStore';
import { SKILLS } from '@/utils/constants';

export class MambaMoment {
  private onCooldown = false;

  tryExecute(playerPos: THREE.Vector3, scene: THREE.Scene): boolean {
    if (this.onCooldown) return false;
    const state = useGameStore.getState();
    if (state.skills.mambaMoment.cooldown > 0 || state.mambaActive) return false;

    const level = state.skills.mambaMoment.level;
    const duration = SKILLS.MAMBA.duration + level * 0.5;

    // Activate in store
    useGameStore.getState().activateMamba();

    // Visual effect — golden aura ring that follows player
    this.playAuraEffect(playerPos, scene, duration);

    this.onCooldown = true;
    setTimeout(() => { this.onCooldown = false; }, state.skills.mambaMoment.maxCooldown * 1000);

    return true;
  }

  private playAuraEffect(playerPos: THREE.Vector3, scene: THREE.Scene, duration: number) {
    const auraGeo = new THREE.RingGeometry(0.5, 2, 32);
    const auraMat = new THREE.MeshBasicMaterial({ color: 0xffd700, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.position.copy(playerPos);
    aura.position.y = 0.05;
    aura.rotation.x = -Math.PI / 2;
    scene.add(aura);

    const startTime = Date.now();
    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed > duration) {
        scene.remove(aura);
        auraGeo.dispose();
        auraMat.dispose();
        return;
      }
      aura.position.set(playerPos.x, 0.05, playerPos.z);
      aura.rotation.z += 0.03;
      (aura.material as THREE.MeshBasicMaterial).opacity = 0.4 * (1 - elapsed / duration);
      requestAnimationFrame(animate);
    };
    animate();
  }
}
