import * as THREE from 'three';
import { BOSSES } from '@/utils/constants';

export class Boss {
  mesh: THREE.Group;
  position: THREE.Vector3;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  gold: number;
  name: string;
  dead = false;
  private hpBar: THREE.Mesh;
  private hpBarBg: THREE.Mesh;
  private phase = 1;

  constructor(name: string, scene: THREE.Scene, model: THREE.Group) {
    this.name = name;
    const config = BOSSES[name];
    this.hp = config.hp;
    this.maxHp = config.hp;
    this.damage = config.damage;
    this.speed = config.speed;
    this.gold = config.gold;
    this.position = new THREE.Vector3(0, 0, -10);

    this.mesh = model;
    this.mesh.position.copy(this.position);
    scene.add(this.mesh);

    // Boss HP bar
    const bgGeo = new THREE.PlaneGeometry(2, 0.15);
    this.hpBarBg = new THREE.Mesh(bgGeo, new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide }));
    this.hpBarBg.position.y = 3.3;
    this.mesh.add(this.hpBarBg);

    const barGeo = new THREE.PlaneGeometry(1.98, 0.13);
    this.hpBar = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide }));
    this.hpBar.position.y = 3.3;
    this.hpBar.position.z = 0.01;
    this.mesh.add(this.hpBar);
  }

  takeDamage(amount: number): boolean {
    if (this.dead) return false;
    this.hp -= amount;
    const ratio = Math.max(0, this.hp / this.maxHp);
    this.hpBar.scale.x = ratio;
    this.hpBar.position.x = -(1 - ratio) * 0.99;

    // Phase transitions at 50% and 25% HP
    if (ratio < 0.5 && this.phase === 1) { this.phase = 2; this.speed *= 1.3; }
    if (ratio < 0.25 && this.phase === 2) { this.phase = 3; this.damage *= 1.5; }

    // Flash white on hit
    this.mesh.children.forEach(c => {
      const mat = (c as THREE.Mesh).material;
      if (mat && (mat as THREE.MeshStandardMaterial).emissive) {
        const m = mat as THREE.MeshStandardMaterial;
        const prev = m.emissiveIntensity;
        m.emissive = new THREE.Color(0xffffff);
        m.emissiveIntensity = 0.5;
        setTimeout(() => { m.emissiveIntensity = prev; }, 100);
      }
    });

    if (this.hp <= 0) { this.dead = true; return true; }
    return false;
  }

  getPhase(): number { return this.phase; }

  remove(scene: THREE.Scene) {
    scene.remove(this.mesh);
  }
}
