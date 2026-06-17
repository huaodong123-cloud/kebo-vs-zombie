import * as THREE from 'three';
import { Boss } from '@/game/entities/Boss';
import { GAME } from '@/utils/constants';

export interface BossAction {
  type: 'move' | 'skill1' | 'skill2';
  target?: THREE.Vector3;
  damage?: number;
  spawnCount?: number;
}

export class BossAI {
  static update(boss: Boss, playerPos: THREE.Vector3, delta: number): BossAction[] {
    if (boss.dead) return [];
    const actions: BossAction[] = [];

    const dir = new THREE.Vector3().subVectors(playerPos, boss.position);
    dir.y = 0;
    const dist = dir.length();
    dir.normalize();

    // Preferred distance depends on boss type
    const preferredDist = boss.name === '直升机' ? 12 : 3;

    if (dist > preferredDist + 2) {
      boss.position.x += dir.x * boss.speed * delta;
      boss.position.z += dir.z * boss.speed * delta;
    } else if (dist < preferredDist - 2 && boss.name !== '直升机') {
      boss.position.x -= dir.x * boss.speed * delta;
      boss.position.z -= dir.z * boss.speed * delta;
    }

    // Face player
    boss.mesh.rotation.y = Math.atan2(dir.x, dir.z);

    // Helicopter specific — hover + rotor spin
    if (boss.name === '直升机') {
      boss.position.y = 1.5 + Math.sin(Date.now() * 0.002) * 0.5;
      if (boss.mesh.userData.bladeGroup) {
        (boss.mesh.userData.bladeGroup as THREE.Group).rotation.y += 15 * delta;
      }
      if (boss.mesh.userData.tailBlade) {
        (boss.mesh.userData.tailBlade as THREE.Group).rotation.x += 20 * delta;
      }
    } else {
      boss.position.y = 0;
    }

    // Boss attack patterns — deterministic timer-based
    // Use a global-ish tick counter via ms
    const tick = Math.floor(Date.now() / 1000);
    if (tick % 4 === 0 && tick !== (boss as any)['lastAttackTick']) {
      (boss as any)['lastAttackTick'] = tick;

      switch (boss.name) {
        case '蔡徐坤':
          if (Math.random() < 0.4) {
            actions.push({ type: 'skill2', spawnCount: 5 }); // 鸡你太美: spawn 5 fan zombies
            actions.push({ type: 'skill1', target: playerPos.clone(), damage: boss.damage }); // 篮球舞步
          } else {
            actions.push({ type: 'skill1', target: playerPos.clone(), damage: boss.damage });
          }
          break;

        case '詹姆斯':
          if (Math.random() < 0.35) {
            actions.push({ type: 'skill2', target: playerPos.clone(), damage: boss.damage * 2 }); // 战斧劈扣
          } else {
            actions.push({ type: 'skill1', target: playerPos.clone(), damage: boss.damage * 1.5 }); // 坦克冲撞
          }
          break;

        case '乔丹':
          if (Math.random() < 0.3) {
            actions.push({ type: 'skill2' }); // 空中滞停 (invincibility)
          } else {
            actions.push({ type: 'skill1', target: playerPos.clone(), damage: boss.damage * 2 }); // 后仰跳投
          }
          break;

        case '直升机':
          {
            const r = Math.random();
            if (r < 0.33) {
              actions.push({ type: 'skill1', damage: boss.damage * 0.5 }); // 机枪扫射
            } else if (r < 0.66) {
              actions.push({ type: 'skill2', spawnCount: 3 }); // 空投增援
            } else {
              actions.push({ type: 'skill2', spawnCount: 0 }); // 螺旋桨飓风 (spawnCount=0 = hurricane)
            }
          }
          break;
      }
    }

    // Clamp to arena
    const halfW = GAME.ARENA_WIDTH / 2 - 2;
    const halfH = GAME.ARENA_HEIGHT / 2 - 2;
    boss.position.x = Math.max(-halfW, Math.min(halfW, boss.position.x));
    boss.position.z = Math.max(-halfH, Math.min(halfH, boss.position.z));

    boss.mesh.position.copy(boss.position);
    return actions;
  }
}
