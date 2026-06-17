import * as CANNON from 'cannon-es';
import { Zombie } from '@/game/entities/Zombie';
import { Player } from '@/game/entities/Player';

export class PhysicsWorld {
  world: CANNON.World;
  private playerBody: CANNON.Body;
  private zombieBodies: Map<Zombie, CANNON.Body> = new Map();

  constructor() {
    this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, 0, 0) });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.defaultContactMaterial.friction = 0;

    // Ground plane (static)
    const groundBody = new CANNON.Body({ type: CANNON.Body.STATIC, shape: new CANNON.Plane() });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(groundBody);

    // Player body (kinematic — we set position directly)
    this.playerBody = new CANNON.Body({
      mass: 0,
      type: CANNON.Body.KINEMATIC,
      shape: new CANNON.Cylinder(0.4, 0.4, 1.4, 8)
    });
    this.world.addBody(this.playerBody);
  }

  syncPlayer(pos: { x: number; z: number }) {
    this.playerBody.position.set(pos.x, 0.7, pos.z);
  }

  addZombieBody(zombie: Zombie): CANNON.Body {
    const shape = zombie.type === 'FAT'
      ? new CANNON.Sphere(0.6)
      : new CANNON.Cylinder(zombie.type === 'GIANT' ? 0.5 : 0.3, zombie.type === 'GIANT' ? 0.6 : 0.35, zombie.type === 'GIANT' ? 2.0 : 1.2, 8);
    const body = new CANNON.Body({ mass: 1, shape });
    body.position.set(zombie.position.x, 0.6, zombie.position.z);
    body.linearDamping = 0.9;
    this.world.addBody(body);
    this.zombieBodies.set(zombie, body);
    return body;
  }

  removeZombieBody(zombie: Zombie) {
    const body = this.zombieBodies.get(zombie);
    if (body) {
      this.world.removeBody(body);
      this.zombieBodies.delete(zombie);
    }
  }

  syncZombie(zombie: Zombie) {
    const body = this.zombieBodies.get(zombie);
    if (body && !zombie.dead) {
      body.position.set(zombie.position.x, 0.6, zombie.position.z);
    }
  }

  step(delta: number) {
    this.world.step(delta);
  }
}
