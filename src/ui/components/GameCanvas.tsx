import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SceneManager } from '@/game/engine/SceneManager';
import { CameraManager } from '@/game/engine/CameraManager';
import { InputManager } from '@/game/engine/InputManager';
import { GameLoop } from '@/game/engine/GameLoop';
import { Player } from '@/game/entities/Player';
import { Zombie } from '@/game/entities/Zombie';
import { WaveSpawner } from '@/game/entities/WaveSpawner';
import { GoldPickup } from '@/game/entities/Pickup';
import { ElbowStrike } from '@/game/skills/ElbowStrike';
import { BallThrow } from '@/game/skills/BallThrow';
import { MambaMoment } from '@/game/skills/MambaMoment';
import { PhysicsWorld } from '@/game/physics/PhysicsWorld';
import { CollisionHandler } from '@/game/physics/CollisionHandler';
import { useGameStore } from '@/store/gameStore';

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameState = useGameStore(s => s.gameState);

  useEffect(() => {
    if (gameState !== 'playing' || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const sceneManager = new SceneManager(canvas);
    const cameraManager = new CameraManager();
    const inputManager = new InputManager();
    const player = new Player(sceneManager.scene);
    const waveSpawner = new WaveSpawner(sceneManager.scene);
    const physics = new PhysicsWorld();
    const collisionHandler = new CollisionHandler(physics);
    const pickups: GoldPickup[] = [];

    // Track which zombies were already looted
    const lootedZombies = new Set<Zombie>();

    // Start first wave
    const level = useGameStore.getState().currentLevel;
    waveSpawner.startWave(level, 1);

    // Reset HP for new game
    useGameStore.getState().setPlayerHp(100);

    // Skills
    const elbowStrike = new ElbowStrike();
    const ballThrow = new BallThrow();
    const mambaMoment = new MambaMoment();

    const handleResize = () => {
      sceneManager.onResize(window.innerWidth, window.innerHeight);
      cameraManager.onResize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    const loop = new GameLoop(
      (delta) => {
        const move = inputManager.getMovement();
        player.update(delta, move);
        cameraManager.follow(player.position, delta);

        // Update wave spawner
        waveSpawner.update(delta, player.position);

        // Physics sync
        physics.syncPlayer(player.position);
        waveSpawner.getAliveZombies().forEach(z => physics.syncZombie(z));
        physics.step(delta);

        // Collision checks
        collisionHandler.checkZombiePlayerCollisions(waveSpawner.zombies, player);

        // Check for newly dead zombies — spawn gold + handle fat explosions
        for (const z of waveSpawner.zombies) {
          if (z.dead && !lootedZombies.has(z)) {
            lootedZombies.add(z);
            pickups.push(new GoldPickup(z.position, z.gold, sceneManager.scene));
            collisionHandler.checkFatExplosion(z, waveSpawner.zombies, player);
          }
        }

        // Check pickup collection
        for (const p of pickups) {
          if (!p.collected && p.checkPickup(player.position)) {
            useGameStore.getState().addGold(p.value);
          }
        }

        // Skill triggers
        const triggers = inputManager.wasSkillTriggered();
        if (triggers.elbow) {
          elbowStrike.tryExecute(player.position, waveSpawner.zombies, sceneManager.scene);
        }
        if (triggers.ball) {
          const raycaster = new THREE.Raycaster();
          const mouse = new THREE.Vector2(
            (inputManager.mouseX / window.innerWidth) * 2 - 1,
            -(inputManager.mouseY / window.innerHeight) * 2 + 1
          );
          raycaster.setFromCamera(mouse, cameraManager.camera);
          const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
          const target = new THREE.Vector3();
          if (raycaster.ray.intersectPlane(groundPlane, target)) {
            ballThrow.tryExecute(player.position, target, sceneManager.scene);
          }
        }
        if (triggers.mamba) {
          mambaMoment.tryExecute(player.position, sceneManager.scene);
        }

        // Update ball projectiles
        ballThrow.update(delta, waveSpawner.zombies, { minX: -20, maxX: 20, minZ: -20, maxZ: 20 });

        // Check player death
        if (useGameStore.getState().playerHp <= 0) {
          useGameStore.getState().setGameState('defeat');
        }

        useGameStore.getState().updateCooldowns(delta);
        inputManager.clearFrame();
      },
      () => sceneManager.render(cameraManager.camera)
    );

    loop.start();

    return () => {
      loop.stop();
      sceneManager.scene.remove(player.mesh);
      waveSpawner.clear();
      pickups.forEach(p => { if (!p.collected) p.mesh.parent?.remove(p.mesh); });
      window.removeEventListener('resize', handleResize);
    };
  }, [gameState]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', display: gameState === 'playing' ? 'block' : 'none' }}
    />
  );
}
