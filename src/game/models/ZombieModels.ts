import * as THREE from 'three';
import { ZOMBIE_TYPES } from '@/utils/constants';

function createZombieBase(color: number, bodyScale: number): THREE.Group {
  const group = new THREE.Group();

  const bodyGeo = new THREE.CylinderGeometry(0.3 * bodyScale, 0.35 * bodyScale, 1.2 * bodyScale, 8);
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.6 * bodyScale;
  body.castShadow = true;
  group.add(body);

  const headGeo = new THREE.SphereGeometry(0.22 * bodyScale, 8, 8);
  const headMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.0 * bodyScale + 0.4;
  head.castShadow = true;
  group.add(head);

  // Arms forward (zombie walk)
  const armGeo = new THREE.CylinderGeometry(0.06 * bodyScale, 0.08 * bodyScale, 0.8 * bodyScale, 6);
  const armMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.35 * bodyScale, 0.8 * bodyScale, -0.3);
  leftArm.rotation.x = Math.PI / 3;
  group.add(leftArm);
  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.35 * bodyScale, 0.8 * bodyScale, -0.3);
  rightArm.rotation.x = Math.PI / 3;
  group.add(rightArm);

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.08 * bodyScale, 0.1 * bodyScale, 0.6 * bodyScale, 6);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.8 });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.12 * bodyScale, 0.3 * bodyScale, 0);
  group.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.12 * bodyScale, 0.3 * bodyScale, 0);
  group.add(rightLeg);

  return group;
}

export function createNormalZombie(): THREE.Group {
  return createZombieBase(ZOMBIE_TYPES.NORMAL.color, 1.0);
}

export function createFatZombie(): THREE.Group {
  const group = new THREE.Group();
  const bodyGeo = new THREE.SphereGeometry(0.6, 12, 12);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: ZOMBIE_TYPES.FAT.color, roughness: 0.7 }));
  body.position.y = 0.65;
  body.castShadow = true;
  group.add(body);

  const headGeo = new THREE.SphereGeometry(0.2, 8, 8);
  const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: ZOMBIE_TYPES.FAT.color, roughness: 0.7 }));
  head.position.y = 1.3; head.castShadow = true;
  group.add(head);

  const armGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.5, 6);
  const armMat = new THREE.MeshStandardMaterial({ color: ZOMBIE_TYPES.FAT.color, roughness: 0.7 });
  const la = new THREE.Mesh(armGeo, armMat); la.position.set(-0.55, 0.7, -0.2); la.rotation.x = Math.PI / 3; group.add(la);
  const ra = new THREE.Mesh(armGeo, armMat); ra.position.set(0.55, 0.7, -0.2); ra.rotation.x = Math.PI / 3; group.add(ra);

  // Death explosion indicator — internal glow
  const glowGeo = new THREE.SphereGeometry(0.62, 12, 12);
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xff4400, transparent: true, opacity: 0.1 });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  glow.position.y = 0.65;
  group.add(glow);

  return group;
}

export function createRunnerZombie(): THREE.Group {
  const group = createZombieBase(ZOMBIE_TYPES.RUNNER.color, 0.7);
  // Lean all meshes forward for running pose
  group.children.forEach(c => { if (c instanceof THREE.Mesh) c.rotation.x = -0.2; });
  return group;
}

export function createGiantZombie(): THREE.Group {
  const group = createZombieBase(ZOMBIE_TYPES.GIANT.color, 1.8);
  // Add spikes on back
  const spikeGeo = new THREE.ConeGeometry(0.1, 0.4, 4);
  const spikeMat = new THREE.MeshStandardMaterial({ color: 0x660000, roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const spike = new THREE.Mesh(spikeGeo, spikeMat);
    spike.position.set(0, 0.5 + i * 0.25, -0.4);
    group.add(spike);
  }
  return group;
}

export function createZombieByType(type: string): THREE.Group {
  switch (type) {
    case 'FAT': return createFatZombie();
    case 'RUNNER': return createRunnerZombie();
    case 'GIANT': return createGiantZombie();
    default: return createNormalZombie();
  }
}
