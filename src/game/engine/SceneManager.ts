import * as THREE from 'three';
import { GAME } from '@/utils/constants';

export class SceneManager {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  clock: THREE.Clock;
  ground!: THREE.Mesh;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);
    this.scene.fog = new THREE.Fog(0x1a1a2e, 30, 80);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.clock = new THREE.Clock();

    this.setupLighting();
    this.createGround();
  }

  private setupLighting() {
    const ambient = new THREE.AmbientLight(0x404060, 0.5);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffeedd, 1.2);
    dirLight.position.set(0, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.left = -30;
    dirLight.shadow.camera.right = 30;
    dirLight.shadow.camera.top = 30;
    dirLight.shadow.camera.bottom = -30;
    this.scene.add(dirLight);

    const courtLight1 = new THREE.PointLight(0xff6b35, 0.6, 30);
    courtLight1.position.set(-15, 3, 0);
    this.scene.add(courtLight1);
    const courtLight2 = new THREE.PointLight(0xff6b35, 0.6, 30);
    courtLight2.position.set(15, 3, 0);
    this.scene.add(courtLight2);
  }

  private createGround() {
    const floorGeo = new THREE.PlaneGeometry(GAME.ARENA_WIDTH, GAME.ARENA_HEIGHT);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xc4843b, roughness: 0.4 });
    this.ground = new THREE.Mesh(floorGeo, floorMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    const courtBorder = new THREE.Mesh(
      new THREE.PlaneGeometry(GAME.ARENA_WIDTH - 1, GAME.ARENA_HEIGHT - 1),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.15 })
    );
    courtBorder.rotation.x = -Math.PI / 2;
    courtBorder.position.y = 0.01;
    this.scene.add(courtBorder);

    const circleGeo = new THREE.RingGeometry(3, 3.2, 64);
    const circleMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.3 });
    const circle = new THREE.Mesh(circleGeo, circleMat);
    circle.rotation.x = -Math.PI / 2;
    circle.position.y = 0.02;
    this.scene.add(circle);

    const lineGeo = new THREE.PlaneGeometry(0.2, GAME.ARENA_HEIGHT - 2);
    const line = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.3 }));
    line.rotation.x = -Math.PI / 2;
    line.position.y = 0.02;
    this.scene.add(line);
  }

  onResize(width: number, height: number) {
    this.renderer.setSize(width, height);
  }

  getDelta(): number { return Math.min(this.clock.getDelta(), 0.05); }

  render(camera: THREE.Camera) { this.renderer.render(this.scene, camera); }
}
