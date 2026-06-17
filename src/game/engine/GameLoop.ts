type UpdateFn = (delta: number) => void;
type RenderFn = () => void;

export class GameLoop {
  private rafId = 0;
  private running = false;
  private update: UpdateFn;
  private render: RenderFn;

  constructor(update: UpdateFn, render: RenderFn) {
    this.update = update;
    this.render = render;
  }

  start() {
    this.running = true;
    this.tick();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  private tick = () => {
    if (!this.running) return;
    this.update(1 / 60);
    this.render();
    this.rafId = requestAnimationFrame(this.tick);
  };
}
