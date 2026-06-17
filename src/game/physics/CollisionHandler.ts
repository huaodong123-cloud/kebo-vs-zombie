import * as THREE from 'three';
import { PhysicsWorld } from './PhysicsWorld';
import { Zombie } from '@/game/entities/Zombie';
import { Player } from '@/game/entities/Player';
import { useGameStore } from '@/store/gameStore';

export class CollisionHandler {
  constructor(private physics: PhysicsWorld) {}

  checkZombiePlayerCollisions(zombies: Zombie[], player: Player) {
    const playerPos = player.position;
    let totalDamage = 0;

    for (const z of zombies) {
      if (z.dead) continue;
      const dist = playerPos.distanceTo(z.position);
      if (dist < 1.0) {
        // Damage is per-frame-scaled so it's approximately 1 hit per second per zombie
        totalDamage += z.damage * (1 / 60);
        // Push zombie back slightly so they don't stack on player
        const dir = new THREE.Vector3().subVectors(z.position, playerPos).normalize();
        z.position.x += dir.x * 0.2;
        z.position.z += dir.z * 0.2;
      }
    }

    if (totalDamage > 0) {
      const currentHp = useGameStore.getState().playerHp;
      useGameStore.getState().setPlayerHp(currentHp - totalDamage);
    }
  }

  checkFatExplosion(zombie: Zombie, allZombies: Zombie[], player: Player) {
    if (!zombie.dead || !zombie.explode) return;
    zombie.explode = false; // Only explode once

    const pos = zombie.position;

    // Damage nearby zombies
    for (const z of allZombies) {
      if (z === zombie || z.dead) continue;
      if (z.position.distanceTo(pos) < zombie.explodeRange) {
        z.takeDamage(zombie.explodeDamage);
      }
    }

    // Damage player if close
    if (player.position.distanceTo(pos) < zombie.explodeRange) {
      const currentHp = useGameStore.getState().playerHp;
      useGameStore.getState().setPlayerHp(currentHp - zombie.explodeDamage);
    }
  }
}
