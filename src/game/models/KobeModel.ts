import * as THREE from 'three';

export function createKobeModel(): THREE.Group {
  const group = new THREE.Group();

  // Body — purple cylinder
  const bodyGeo = new THREE.CylinderGeometry(0.4, 0.5, 1.4, 16);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x6b3fa0, roughness: 0.3 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.7;
  body.castShadow = true;
  group.add(body);

  // Jersey number — 24
  const numCanvas = document.createElement('canvas');
  numCanvas.width = 64; numCanvas.height = 64;
  const ctx = numCanvas.getContext('2d')!;
  ctx.fillStyle = '#ffd700'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center';
  ctx.fillText('24', 32, 48);
  const numTex = new THREE.CanvasTexture(numCanvas);
  const numPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshBasicMaterial({ map: numTex, transparent: true, side: THREE.DoubleSide })
  );
  numPlane.position.set(0, 1.0, 0.41);
  group.add(numPlane);

  // Head
  const headGeo = new THREE.SphereGeometry(0.28, 16, 16);
  const headMat = new THREE.MeshStandardMaterial({ color: 0xd4a574, roughness: 0.4 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.65;
  head.castShadow = true;
  group.add(head);

  // Headband — gold ring
  const bandGeo = new THREE.TorusGeometry(0.27, 0.04, 8, 16);
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.3, emissive: 0xffd700, emissiveIntensity: 0.3 });
  const band = new THREE.Mesh(bandGeo, bandMat);
  band.position.y = 1.85;
  band.rotation.x = Math.PI / 2;
  group.add(band);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.05, 8, 8);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.1, 1.72, 0.24);
  group.add(leftEye);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.1, 1.72, 0.24);
  group.add(rightEye);

  // Arms
  const armGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.8, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: 0xd4a574, roughness: 0.4 });
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.5, 1.2, 0);
  leftArm.rotation.z = 0.2;
  leftArm.castShadow = true;
  group.add(leftArm);
  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.5, 1.2, 0);
  rightArm.rotation.z = -0.2;
  rightArm.castShadow = true;
  group.add(rightArm);

  // Basketball in right hand
  const ballGeo = new THREE.SphereGeometry(0.15, 16, 16);
  const ballMat = new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.3, emissive: 0xff6b35, emissiveIntensity: 0.2 });
  const ball = new THREE.Mesh(ballGeo, ballMat);
  ball.position.set(0.7, 0.9, 0);
  group.add(ball);

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.7, 8);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2a2a4a, roughness: 0.5 });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.15, 0.35, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.15, 0.35, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  // Shoes — gold
  const shoeGeo = new THREE.BoxGeometry(0.16, 0.08, 0.22);
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.3, emissive: 0xffd700, emissiveIntensity: 0.2 });
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(-0.15, 0.04, 0.05);
  group.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0.15, 0.04, 0.05);
  group.add(rightShoe);

  return group;
}

export interface SkinConfig {
  name: string;
  primary: number;
  accent: number;
  skin: number;
  number: string;
}

export const SKINS: Record<string, SkinConfig> = {
  default: { name: '经典紫金', primary: 0x6b3fa0, accent: 0xffd700, skin: 0xd4a574, number: '24' },
  blackMamba: { name: '黑曼巴', primary: 0x1a1a1a, accent: 0x8b0000, skin: 0xc4956a, number: '24' },
  allStar: { name: '全明星', primary: 0xcc0000, accent: 0x0066cc, skin: 0xd4a574, number: '8' },
  goldEdition: { name: '黄金传奇', primary: 0xffd700, accent: 0xffffff, skin: 0xc4956a, number: '24' },
};

export function createSkinModel(config: SkinConfig): THREE.Group {
  const group = new THREE.Group();

  const bodyGeo = new THREE.CylinderGeometry(0.4, 0.5, 1.4, 16);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: config.primary, roughness: 0.3 }));
  body.position.y = 0.7; body.castShadow = true; group.add(body);

  const numCanvas = document.createElement('canvas');
  numCanvas.width = 64; numCanvas.height = 64;
  const ctx = numCanvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center';
  ctx.fillText(config.number, 32, 48);
  const numTex = new THREE.CanvasTexture(numCanvas);
  const numPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: numTex, transparent: true, side: THREE.DoubleSide }));
  numPlane.position.set(0, 1.0, 0.41); group.add(numPlane);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), new THREE.MeshStandardMaterial({ color: config.skin, roughness: 0.4 }));
  head.position.y = 1.65; head.castShadow = true; group.add(head);

  const bandGeo = new THREE.TorusGeometry(0.27, 0.04, 8, 16);
  const band = new THREE.Mesh(bandGeo, new THREE.MeshStandardMaterial({ color: config.accent, roughness: 0.3, emissive: config.accent, emissiveIntensity: 0.3 }));
  band.position.y = 1.85; band.rotation.x = Math.PI / 2; group.add(band);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.05, 8, 8);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const le = new THREE.Mesh(eyeGeo, eyeMat); le.position.set(-0.1, 1.72, 0.24); group.add(le);
  const re = new THREE.Mesh(eyeGeo, eyeMat); re.position.set(0.1, 1.72, 0.24); group.add(re);

  const armGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.8, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: config.skin, roughness: 0.4 });
  const la = new THREE.Mesh(armGeo, armMat); la.position.set(-0.5, 1.2, 0); la.rotation.z = 0.2; la.castShadow = true; group.add(la);
  const ra = new THREE.Mesh(armGeo, armMat); ra.position.set(0.5, 1.2, 0); ra.rotation.z = -0.2; ra.castShadow = true; group.add(ra);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.3, emissive: 0xff6b35, emissiveIntensity: 0.2 }));
  ball.position.set(0.7, 0.9, 0); group.add(ball);

  const legGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.7, 8);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2a2a4a, roughness: 0.5 });
  const ll = new THREE.Mesh(legGeo, legMat); ll.position.set(-0.15, 0.35, 0); ll.castShadow = true; group.add(ll);
  const rl = new THREE.Mesh(legGeo, legMat); rl.position.set(0.15, 0.35, 0); rl.castShadow = true; group.add(rl);

  const shoeGeo = new THREE.BoxGeometry(0.16, 0.08, 0.22);
  const shoeMat = new THREE.MeshStandardMaterial({ color: config.accent, roughness: 0.3, emissive: config.accent, emissiveIntensity: 0.15 });
  const ls = new THREE.Mesh(shoeGeo, shoeMat); ls.position.set(-0.15, 0.04, 0.05); group.add(ls);
  const rs = new THREE.Mesh(shoeGeo, shoeMat); rs.position.set(0.15, 0.04, 0.05); group.add(rs);

  return group;
}
