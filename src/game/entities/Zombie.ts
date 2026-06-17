import * as THREE from 'three';
import { createZombieByType } from '@/game/models/ZombieModels';
import { ZOMBIE_TYPES } from '@/utils/constants';

export class Zombie {
  mesh: THREE.Group;
  position: THREE.Vector3;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  gold: number;
  type: string;
  dead = false;
  attacking = false;
  dashOnCooldown = false;
  spitOnCooldown = false;
  explode = false;
  explodeDamage = 0;
  explodeRange = 0;
  private hpBar: THREE.Mesh;

  constructor(type: string, pos: THREE.Vector3, scene: THREE.Scene) {
    const config = ZOMBIE_TYPES[type];
    this.type = type;
    this.hp = config.hp;
    this.maxHp = config.hp;
    this.speed = config.speed;
    this.damage = config.damage;
    this.gold = config.gold;
    this.position = pos.clone();
    this.explode = config.explode || false;
    this.explodeDamage = config.explodeDamage || 0;
    this.explodeRange = config.explodeRange || 0;

    this.mesh = createZombieByType(type);
    this.mesh.position.copy(this.position);
    scene.add(this.mesh);

    // HP bar background
    const bgGeo = new THREE.PlaneGeometry(0.6, 0.08);
    const bg = new THREE.Mesh(bgGeo, new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide }));
    bg.position.y = 1.8;
    this.mesh.add(bg);

    // HP bar foreground
    const barGeo = new THREE.PlaneGeometry(0.58, 0.06);
    this.hpBar = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide }));
    this.hpBar.position.set(0, 1.8, 0.01);
    this.mesh.add(this.hpBar);
  }

  takeDamage(amount: number): boolean {
    if (this.dead) return false;
    this.hp -= amount;
    const ratio = Math.max(0, this.hp / this.maxHp);
    this.hpBar.scale.x = ratio;
    this.hpBar.position.x = -0.29 * (1 - ratio);

    if (this.hp <= 0) {
      this.dead = true;
      return true;
    }
    return false;
  }

  remove(scene: THREE.Scene) {
    scene.remove(this.mesh);
  }
}
