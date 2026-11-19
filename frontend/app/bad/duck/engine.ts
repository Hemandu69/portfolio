export type Point = { x: number; y: number };
export const tray = { x: 300, y: 313 };
export const spills = [{ x: 195, y: 185 }, { x: 450, y: 227 }];
const racks = [{ x: 86, y: 52 }, { x: 505, y: 51 }, { x: 272, y: 47 }];
export function newRun() {
  return { ...tray, vx: 0, vy: 0, time: 0, lives: 3, score: 0, delivered: 0, carrying: false,
    rack: 0, invincible: 0, pickedAt: 0, message: "First day. Already handling stolen property." };
}
export type Run = ReturnType<typeof newRun>;
export function pickup(s: Run) { return racks[s.rack]; }
export function copiers(s: Run) {
  const speed = 1 + Math.min(s.delivered, 12) * .09;
  return [108, 183, 255].map((y, i) => ({
    x: 300 + 267 * Math.sin(s.time * (.68 + i * .14) + i * 2.4),
    y, speed,
  }));
}
export function advance(s: Run, dt: number, keys: Set<string>, target: Point | null): Run {
  const spilled = spills.some(p => ((s.x-p.x)/57)**2 + ((s.y-p.y)/24)**2 < 1);
  let dx = Number(keys.has("arrowright") || keys.has("d")) - Number(keys.has("arrowleft") || keys.has("a"));
  let dy = Number(keys.has("arrowdown") || keys.has("s")) - Number(keys.has("arrowup") || keys.has("w"));
  if (!dx && !dy && target) {
    dx = target.x - s.x;
    dy = target.y - s.y;
    if (Math.hypot(dx, dy) < 5) dx = dy = 0;
  }
  const length = Math.hypot(dx, dy) || 1;
  const speed = spilled ? 345 : 212;
  const grip = 1 - Math.exp(-dt * (spilled ? 2.3 : 17));
  const vx = s.vx + (dx / length * speed - s.vx) * grip;
  const vy = s.vy + (dy / length * speed - s.vy) * grip;
  const next = { ...s, vx, vy, x: Math.max(16, Math.min(584, s.x + vx * dt)),
    y: Math.max(16, Math.min(328, s.y + vy * dt)), time: s.time + dt * (1 + Math.min(s.delivered,12)*.09),
    invincible: Math.max(0, s.invincible - dt), pickedAt: s.pickedAt + dt };
  if (!next.invincible && copiers(next).some(c => Math.abs(next.x-c.x)<30 && Math.abs(next.y-c.y)<19)) {
    return { ...next, ...tray, vx: 0, vy: 0, lives: s.lives - 1, carrying: false, invincible: 1.4,
      message: s.lives === 1 ? "The copier has promoted you to document." : "Paper jam. The duck has been unstapled." };
  }
  const goal = next.carrying ? tray : pickup(next);
  if (Math.hypot(next.x-goal.x, next.y-goal.y) < 28) {
    if (!next.carrying) return { ...next, carrying: true, pickedAt: 0, message: "Got the file. Get it to OUT." };
    const points = 100 + Math.max(0, 60 - Math.floor(next.pickedAt * 8));
    return { ...next, carrying: false, score: next.score + points, delivered: next.delivered + 1,
      rack: (s.rack + 1 + Math.floor(Math.random()*2)) % racks.length,
      message: "+" + points + " · " + ["The homepage is back. Someone stole the stylesheet.", "HR requests a copy. HR is also a duck.", "Please deliver the backup of the backup."][s.delivered % 3] };
  }
  return next;
}
