import * as THREE from 'three';
import { createKobeModel, createSkinModel, SKINS } from '@/game/models/KobeModel';
import { GAME } from '@/utils/constants';
import { useGameStore } from '@/store/gameStore';

export class Player {
  mesh: THREE.Group;
  position: THREE.Vector3;
  velocity: THREE.Vector3;

  constructor(scene: THREE.Scene) {
    this.mesh = createKobeModel();
    this.position = new THREE.Vector3(0, 0, 0);
    this.velocity = new THREE.Vector3();
    this.mesh.position.copy(this.position);
    scene.add(this.mesh);
  }

  update(delta: number, moveDir: { x: number; z: number }) {
    const speed = useGameStore.getState().playerSpeed * (useGameStore.getState().mambaActive ? 1.3 : 1);

    this.velocity.x = moveDir.x * speed * delta;
    this.velocity.z = moveDir.z * speed * delta;

    this.position.x += this.velocity.x;
    this.position.z += this.velocity.z;

    // Clamp to arena bounds
    const halfW = GAME.ARENA_WIDTH / 2 - 1;
    const halfH = GAME.ARENA_HEIGHT / 2 - 1;
    this.position.x = Math.max(-halfW, Math.min(halfW, this.position.x));
    this.position.z = Math.max(-halfH, Math.min(halfH, this.position.z));

    // Face movement direction with smooth rotation
    if (moveDir.x !== 0 || moveDir.z !== 0) {
      const angle = Math.atan2(moveDir.x, moveDir.z);
      this.mesh.rotation.y = THREE.MathUtils.lerp(this.mesh.rotation.y, angle, 10 * delta);
    }

    // Walk bob animation
    const bob = Math.sin(Date.now() * 0.01) * 0.05;
    this.mesh.position.set(this.position.x, bob, this.position.z);
  }

  getWorldPosition(): THREE.Vector3 {
    return this.position.clone();
  }

  applySkin(skinName: string, scene: THREE.Scene) {
    scene.remove(this.mesh);
    const skin = SKINS[skinName] || SKINS.default;
    this.mesh = createSkinModel(skin);
    this.mesh.position.copy(this.position);
    scene.add(this.mesh);
  }
}
