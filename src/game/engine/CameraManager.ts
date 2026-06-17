import * as THREE from 'three';

export class CameraManager {
  camera: THREE.PerspectiveCamera;
  private target: THREE.Vector3 = new THREE.Vector3();
  private offset: THREE.Vector3 = new THREE.Vector3(0, 15, 12);

  constructor() {
    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 100);
    this.camera.position.set(0, 15, 12);
    this.camera.lookAt(0, 0, 0);
  }

  follow(target: THREE.Vector3, delta: number) {
    this.target.copy(target);
    const desired = this.target.clone().add(this.offset);
    this.camera.position.lerp(desired, 4 * delta);
    this.camera.lookAt(this.target);
  }

  onResize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
}
