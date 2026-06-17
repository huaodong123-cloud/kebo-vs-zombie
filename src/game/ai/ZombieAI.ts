import * as THREE from 'three';
import { Zombie } from '@/game/entities/Zombie';

export class ZombieAI {
  static update(zombie: Zombie, playerPos: THREE.Vector3, delta: number): 'spit' | null {
    if (zombie.dead) return null;

    const dir = new THREE.Vector3().subVectors(playerPos, zombie.position);
    dir.y = 0;
    const dist = dir.length();

    if (dist < 0.8) {
      zombie.attacking = true;
      return null;
    }

    zombie.attacking = false;
    dir.normalize();
    zombie.position.x += dir.x * zombie.speed * delta;
    zombie.position.z += dir.z * zombie.speed * delta;

    // Face player
    zombie.mesh.rotation.y = Math.atan2(dir.x, dir.z);

    // Walk animation wobble
    const wobble = Math.sin(Date.now() * 0.008) * 0.1;
    zombie.mesh.position.set(zombie.position.x, wobble, zombie.position.z);

    // Runner dash ability
    if (zombie.type === 'RUNNER' && !zombie.dashOnCooldown && dist > 3 && dist < 8) {
      zombie.position.x += dir.x * 5 * delta;
      zombie.position.z += dir.z * 5 * delta;
      zombie.dashOnCooldown = true;
      setTimeout(() => { zombie.dashOnCooldown = false; }, 3000);
    }

    // Giant spit ability
    if (zombie.type === 'GIANT' && !zombie.spitOnCooldown && dist > 4 && dist < 15) {
      zombie.spitOnCooldown = true;
      setTimeout(() => { zombie.spitOnCooldown = false; }, 4000);
      return 'spit';
    }

    return null;
  }
}
