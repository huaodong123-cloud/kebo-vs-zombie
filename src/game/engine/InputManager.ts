export class InputManager {
  keys: Set<string> = new Set();
  mouseButtons: Set<number> = new Set();
  mouseX = 0;
  mouseY = 0;
  private justPressed: Set<string> = new Set();

  constructor() {
    window.addEventListener('keydown', (e) => {
      if (!this.keys.has(e.code)) this.justPressed.add(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('mousedown', (e) => {
      this.mouseButtons.add(e.button);
    });
    window.addEventListener('mouseup', (e) => this.mouseButtons.delete(e.button));
    window.addEventListener('mousemove', (e) => { this.mouseX = e.clientX; this.mouseY = e.clientY; });
    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  isDown(code: string): boolean { return this.keys.has(code); }
  wasJustPressed(code: string): boolean { return this.justPressed.has(code); }
  isMouseDown(button: number): boolean { return this.mouseButtons.has(button); }
  clearFrame() { this.justPressed.clear(); }

  getMovement(): { x: number; z: number } {
    let x = 0, z = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) z += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    const len = Math.sqrt(x * x + z * z);
    if (len > 0) { x /= len; z /= len; }
    return { x, z };
  }

  wasSkillTriggered(): { elbow: boolean; ball: boolean; mamba: boolean } {
    const elbow = this.isMouseDown(0);
    const ball = this.isMouseDown(2);
    const mamba = this.wasJustPressed('Space');
    return { elbow, ball, mamba };
  }
}
