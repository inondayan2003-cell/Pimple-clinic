// A 2D camera over the face box (400 x 520). Zooming in keeps the touched point under the
// finger, so a stroke or a held tool never jumps while the view moves.
export const VIEW_W = 400, VIEW_H = 520;
const CX = VIEW_W / 2, CY = VIEW_H / 2;

export class Camera {
  x = CX; y = CY; s = 1;
  private ts = 1;
  private anchor: { fx: number; fy: number; vx: number; vy: number } | null = null;
  private tx = CX; private ty = CY;

  get zoomed() { return this.ts > 1.01; }
  get moving() { return Math.abs(this.s - this.ts) > 0.002 || Math.abs(this.x - this.goalX()) > 0.2 || Math.abs(this.y - this.goalY()) > 0.2; }

  /** zoom to scale S keeping face point (fx, fy) at view point (vx, vy) */
  zoomAt(fx: number, fy: number, vx: number, vy: number, S: number) {
    this.ts = S; this.anchor = { fx, fy, vx, vy };
  }
  reset() { this.ts = 1; this.anchor = null; this.tx = CX; this.ty = CY; }

  private clamp(x: number, y: number, s: number) {
    const hw = CX / s, hh = CY / s;
    return { x: Math.min(VIEW_W - hw, Math.max(hw, x)), y: Math.min(VIEW_H - hh, Math.max(hh, y)) };
  }
  private goalX() { return this.anchor ? this.clamp(this.anchor.fx - (this.anchor.vx - CX) / this.ts, 0, this.ts).x : this.tx; }
  private goalY() { return this.anchor ? this.clamp(0, this.anchor.fy - (this.anchor.vy - CY) / this.ts, this.ts).y : this.ty; }

  /** advance the animation; returns true while it moves */
  step(dt: number) {
    if (!this.moving) { this.s = this.ts; this.x = this.goalX(); this.y = this.goalY(); return false; }
    const k = 1 - Math.exp(-dt * 9);
    this.s += (this.ts - this.s) * k;
    if (this.anchor) {
      // the anchored point stays where the finger is for every intermediate scale
      const a = this.anchor;
      const c = this.clamp(a.fx - (a.vx - CX) / this.s, a.fy - (a.vy - CY) / this.s, this.s);
      this.x = c.x; this.y = c.y;
    } else {
      this.x += (this.tx - this.x) * k; this.y += (this.ty - this.y) * k;
      const c = this.clamp(this.x, this.y, this.s); this.x = c.x; this.y = c.y;
    }
    return true;
  }
  toFace(vx: number, vy: number) { return { x: (vx - CX) / this.s + this.x, y: (vy - CY) / this.s + this.y }; }
  toView(fx: number, fy: number) { return { x: (fx - this.x) * this.s + CX, y: (fy - this.y) * this.s + CY }; }
  transform() { return `translate(${CX} ${CY}) scale(${this.s}) translate(${-this.x} ${-this.y})`; }
}
