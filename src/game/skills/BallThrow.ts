import * as THREE from 'three';
import { Zombie } from '@/game/entities/Zombie';
import { SKILLS } from '@/utils/constants';
import { useGameStore } from '@/store/gameStore';

interface BallProjectile {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  pierced: Set<Zombie>;
  maxPierce: number;
  lifetime: number;
}

export class BallThrow {
  private onCooldown = false;
  projectiles: BallProjectile[] = [];

  tryExecute(playerPos: THREE.Vector3, targetPos: THREE.Vector3, scene: THREE.Scene): boolean {
    if (this.onCooldown) return false;
    const skill = useGameStore.getState().skills.ballThrow;
    if (skill.cooldown > 0) return false;

    const level = skill.level;
    const maxPierce = SKILLS.BALL.pierce + Math.floor(level / 2);

    // Create basketball projectile
    const ballGeo = new THREE.SphereGeometry(0.2, 12, 12);
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.3, emissive: 0xff6b35, emissiveIntensity: 0.5 });
    const ball = new THREE.Mesh(ballGeo, ballMat);
    ball.position.copy(playerPos);
    ball.position.y = 1.2;
    ball.castShadow = true;
    scene.add(ball);

    // Direction towards target
    const dir = new THREE.Vector3().subVectors(targetPos, playerPos).normalize();
    const proj: BallProjectile = {
      mesh: ball,
      velocity: dir.multiplyScalar(SKILLS.BALL.speed),
      pierced: new Set(),
      maxPierce,
      lifetime: 2.0,
    };
    this.projectiles.push(proj);

    this.onCooldown = true;
    useGameStore.setState(s => ({
      skills: { ...s.skills, ballThrow: { ...s.skills.ballThrow, cooldown: s.skills.ballThrow.maxCooldown } }
    }));
    setTimeout(() => { this.onCooldown = false; }, skill.maxCooldown * 1000);

    return true;
  }

  update(delta: number, zombies: Zombie[], bounds: { minX: number; maxX: number; minZ: number; maxZ: number }) {
    const state = useGameStore.getState();
    const skillLevel = state.skills.ballThrow.level;
    const damage = SKILLS.BALL.baseDamage * (1 + (skillLevel - 1) * 0.2);

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.lifetime -= delta;

      p.mesh.position.x += p.velocity.x * delta;
      p.mesh.position.z += p.velocity.z * delta;

      // Spin the ball
      p.mesh.rotation.x += 10 * delta;
      p.mesh.rotation.z += 5 * delta;

      // Remove if out of bounds or expired
      if (p.lifetime <= 0 ||
          Math.abs(p.mesh.position.x) > bounds.maxX + 5 ||
          Math.abs(p.mesh.position.z) > bounds.maxZ + 5) {
        p.mesh.parent?.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        p.mesh.geometry.dispose();
        this.projectiles.splice(i, 1);
        continue;
      }

      // Check zombie hits
      for (const z of zombies) {
        if (z.dead || p.pierced.has(z)) continue;
        const dist = p.mesh.position.distanceTo(z.position);
        if (dist < 0.6) {
          z.takeDamage(damage);
          p.pierced.add(z);

          // Hit flash
          const flash = new THREE.Mesh(
            new THREE.SphereGeometry(0.3, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xff6b35, transparent: true, opacity: 0.5 })
          );
          flash.position.copy(p.mesh.position);
          p.mesh.parent?.add(flash);
          setTimeout(() => { flash.parent?.remove(flash); flash.material.dispose(); flash.geometry.dispose(); }, 150);

          if (p.pierced.size >= p.maxPierce) {
            p.mesh.parent?.remove(p.mesh);
            (p.mesh.material as THREE.Material).dispose();
            p.mesh.geometry.dispose();
            this.projectiles.splice(i, 1);
            break;
          }
        }
      }
    }
  }

  getActiveProjectiles(): BallProjectile[] { return this.projectiles; }
}
