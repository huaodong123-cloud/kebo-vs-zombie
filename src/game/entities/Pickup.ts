import * as THREE from 'three';

export class GoldPickup {
  mesh: THREE.Mesh;
  position: THREE.Vector3;
  collected = false;
  value: number;
  private animInterval: ReturnType<typeof setInterval>;

  constructor(pos: THREE.Vector3, value: number, scene: THREE.Scene) {
    this.position = pos.clone();
    this.position.y = 0.3;
    this.value = value;

    // Gold coin — flat cylinder
    const coinGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.04, 16);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd700, roughness: 0.2,
      emissive: 0xffd700, emissiveIntensity: 0.4
    });
    this.mesh = new THREE.Mesh(coinGeo, coinMat);
    this.mesh.position.copy(this.position);
    this.mesh.rotation.x = Math.PI / 2;
    scene.add(this.mesh);

    // Float + spin animation
    const startY = this.position.y;
    const startTime = Date.now();
    this.animInterval = setInterval(() => {
      if (this.collected) {
        clearInterval(this.animInterval);
        return;
      }
      this.mesh.position.y = startY + Math.sin((Date.now() - startTime) * 0.005) * 0.1;
      this.mesh.rotation.z += 0.05;
    }, 16);
  }

  checkPickup(playerPos: THREE.Vector3): boolean {
    if (this.collected) return false;
    const dist = playerPos.distanceTo(this.position);
    if (dist < 1.0) {
      this.collected = true;
      clearInterval(this.animInterval);
      this.mesh.parent?.remove(this.mesh);
      (this.mesh.material as THREE.Material).dispose();
      this.mesh.geometry.dispose();
      return true;
    }
    return false;
  }
}
