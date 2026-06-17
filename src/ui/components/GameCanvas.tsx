import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SceneManager } from '@/game/engine/SceneManager';
import { CameraManager } from '@/game/engine/CameraManager';
import { InputManager } from '@/game/engine/InputManager';
import { GameLoop } from '@/game/engine/GameLoop';
import { Player } from '@/game/entities/Player';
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
        useGameStore.getState().updateCooldowns(delta);
        inputManager.clearFrame();
      },
      () => sceneManager.render(cameraManager.camera)
    );

    loop.start();

    return () => {
      loop.stop();
      sceneManager.scene.remove(player.mesh);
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
