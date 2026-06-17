import * as THREE from 'three';
import { Zombie } from '@/game/entities/Zombie';
import { SKILLS } from '@/utils/constants';
import { useGameStore } from '@/store/gameStore';

export class ElbowStrike {
  private onCooldown = false;

  tryExecute(playerPos: THREE.Vector3, zombies: Zombie[], scene: THREE.Scene): boolean {
    if (this.onCooldown) return false;
    const skill = useGameStore.getState().skills.elbowStrike;
    if (skill.cooldown > 0) return false;

    const level = skill.level;
    const damage = SKILLS.ELBOW.baseDamage * (1 + (level - 1) * 0.2);
    const range = SKILLS.ELBOW.range + level * 0.3;

    // Damage and knockback all zombies in range
    for (const z of zombies) {
      if (z.dead) continue;
      const dist = playerPos.distanceTo(z.position);
      if (dist < range) {
        z.takeDamage(damage);
        // Knockback
        const dir = new THREE.Vector3().subVectors(z.position, playerPos).normalize();
        z.position.x += dir.x * SKILLS.ELBOW.knockback;
        z.position.z += dir.z * SKILLS.ELBOW.knockback;
      }
    }

    // Visual effect — expanding golden ring
    this.playEffect(playerPos, scene);

    // Set cooldown
    this.onCooldown = true;
    useGameStore.setState(s => ({
      skills: { ...s.skills, elbowStrike: { ...s.skills.elbowStrike, cooldown: s.skills.elbowStrike.maxCooldown } }
    }));
    // Reset local cooldown after maxCooldown seconds
    setTimeout(() => { this.onCooldown = false; }, skill.maxCooldown * 1000);

    return true;
  }

  private playEffect(pos: THREE.Vector3, scene: THREE.Scene) {
    const ringGeo = new THREE.TorusGeometry(1, 0.05, 8, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.8 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(pos);
    ring.position.y = 1;
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);

    const startTime = Date.now();
    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed > 0.4) { scene.remove(ring); ringGeo.dispose(); ringMat.dispose(); return; }
      ring.scale.setScalar(1 + elapsed * 5);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - elapsed / 0.4);
      requestAnimationFrame(animate);
    };
    animate();
  }
}
