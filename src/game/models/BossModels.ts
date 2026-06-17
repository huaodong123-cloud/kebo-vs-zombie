import * as THREE from 'three';

function createLabel(text: string): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ff0000'; ctx.font = 'bold 36px Arial'; ctx.textAlign = 'center';
  ctx.fillText(text, 128, 44);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
  return new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.4), mat);
}

export function createCaiXukunModel(): THREE.Group {
  const group = new THREE.Group();

  // Body — white suit
  const bodyGeo = new THREE.CylinderGeometry(0.45, 0.5, 1.6, 16);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.2 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.8; body.castShadow = true; group.add(body);

  // Head
  const headGeo = new THREE.SphereGeometry(0.3, 16, 16);
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffdbac, roughness: 0.3 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.8; head.castShadow = true; group.add(head);

  // Iconic hair sweep — multiple small cubes in an arc
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
  for (let i = 0; i < 8; i++) {
    const hairGeo = new THREE.BoxGeometry(0.08, 0.3, 0.08);
    const hair = new THREE.Mesh(hairGeo, hairMat);
    const angle = (i - 3.5) * 0.12;
    hair.position.set(Math.sin(angle) * 0.25, 2.05 + Math.random() * 0.15, Math.cos(angle) * 0.1 - 0.15);
    hair.rotation.z = (Math.random() - 0.5) * 0.3;
    group.add(hair);
  }

  // Basketball prop
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.4, emissive: 0xff6b35, emissiveIntensity: 0.2 })
  );
  ball.position.set(0.6, 1.0, 0); group.add(ball);

  // Label
  const label = createLabel('蔡徐坤');
  label.position.y = 2.4; group.add(label);

  return group;
}

export function createLeBronModel(): THREE.Group {
  const group = new THREE.Group();

  // Large body
  const bodyGeo = new THREE.CylinderGeometry(0.55, 0.6, 1.8, 16);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.3 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.9; body.castShadow = true; group.add(body);

  // Head
  const headGeo = new THREE.SphereGeometry(0.32, 16, 16);
  const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.3 }));
  head.position.y = 2.0; head.castShadow = true; group.add(head);

  // Red headband
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(0.31, 0.04, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 0.2 })
  );
  band.position.y = 2.2; band.rotation.x = Math.PI / 2; group.add(band);

  // Muscular arms
  const armGeo = new THREE.CylinderGeometry(0.15, 0.18, 1.0, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.3 });
  const la = new THREE.Mesh(armGeo, armMat); la.position.set(-0.65, 1.2, 0); group.add(la);
  const ra = new THREE.Mesh(armGeo, armMat); ra.position.set(0.65, 1.2, 0); group.add(ra);

  const label = createLabel('詹姆斯');
  label.position.y = 2.6; group.add(label);

  return group;
}

export function createJordanModel(): THREE.Group {
  const group = new THREE.Group();

  // Red jersey body
  const bodyGeo = new THREE.CylinderGeometry(0.45, 0.52, 1.7, 16);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xcc0000, roughness: 0.3 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.85; body.castShadow = true; group.add(body);

  // Bald head
  const headGeo = new THREE.SphereGeometry(0.3, 16, 16);
  const headMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.2 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.9; head.castShadow = true; group.add(head);

  // 23 jersey number
  const numCanvas = document.createElement('canvas');
  numCanvas.width = 64; numCanvas.height = 64;
  const ctx = numCanvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center';
  ctx.fillText('23', 32, 44);
  const numPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(numCanvas), transparent: true, side: THREE.DoubleSide })
  );
  numPlane.position.set(0, 1.2, 0.47); group.add(numPlane);

  const label = createLabel('乔丹');
  label.position.y = 2.5; group.add(label);

  return group;
}

export function createHelicopterModel(): THREE.Group {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4, metalness: 0.6 });

  // Fuselage — scaled sphere
  const bodyGeo = new THREE.SphereGeometry(0.8, 16, 12);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.scale.set(1, 0.6, 0.6);
  body.position.y = 2.5; body.castShadow = true; group.add(body);

  // Cockpit glass
  const glassGeo = new THREE.SphereGeometry(0.4, 8, 8);
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x88ccff, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.6 });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.scale.set(1, 0.5, 0.5);
  glass.position.set(0, 2.6, 1.0); group.add(glass);

  // Tail boom
  const tailGeo = new THREE.CylinderGeometry(0.1, 0.15, 2, 8);
  const tail = new THREE.Mesh(tailGeo, bodyMat);
  tail.rotation.x = Math.PI / 2;
  tail.position.set(0, 2.5, -1.5); group.add(tail);

  // Main rotor group (spinning)
  const bladeGroup = new THREE.Group();
  bladeGroup.position.y = 2.9;
  const bladeGeo = new THREE.BoxGeometry(3, 0.05, 0.2);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8 });
  const blade1 = new THREE.Mesh(bladeGeo, bladeMat); bladeGroup.add(blade1);
  const blade2 = new THREE.Mesh(bladeGeo, bladeMat); blade2.rotation.y = Math.PI / 2; bladeGroup.add(blade2);
  group.add(bladeGroup);
  group.userData.bladeGroup = bladeGroup;

  // Tail rotor
  const tailBlade = new THREE.Group();
  tailBlade.position.set(0, 2.6, -2.5);
  const tBladeGeo = new THREE.BoxGeometry(0.05, 0.3, 0.05);
  const tb1 = new THREE.Mesh(tBladeGeo, bladeMat); tailBlade.add(tb1);
  const tb2 = new THREE.Mesh(tBladeGeo, bladeMat); tb2.rotation.z = Math.PI / 2; tailBlade.add(tb2);
  group.add(tailBlade);
  group.userData.tailBlade = tailBlade;

  // Landing skids
  const skidGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8);
  const skidMat = new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.5 });
  const leftSkid = new THREE.Mesh(skidGeo, skidMat);
  leftSkid.position.set(-0.5, 1.5, 0); leftSkid.rotation.z = Math.PI / 2; group.add(leftSkid);
  const rightSkid = new THREE.Mesh(skidGeo, skidMat);
  rightSkid.position.set(0.5, 1.5, 0); rightSkid.rotation.z = Math.PI / 2; group.add(rightSkid);

  const label = createLabel('直升机');
  label.position.y = 3.8; group.add(label);

  return group;
}

export function createBossModel(name: string): THREE.Group {
  switch (name) {
    case '蔡徐坤': return createCaiXukunModel();
    case '詹姆斯': return createLeBronModel();
    case '乔丹': return createJordanModel();
    case '直升机': return createHelicopterModel();
    default: return createCaiXukunModel();
  }
}
