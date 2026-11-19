export type Point = { x: number; y: number };
type Bumper = Point & { r: number };
type Hole = { name: string; tee: Point; cup: Point; bumpers: Bumper[]; coffee?: Point; stapler?: boolean };
export const holes: Hole[] = [
  {name:"Accounts payable", tee:{x:84,y:190}, cup:{x:465,y:80}, bumpers:[{x:285,y:142,r:37}]},
  {name:"Decaf hazard", tee:{x:68,y:100}, cup:{x:475,y:190}, bumpers:[{x:208,y:78,r:31},{x:355,y:205,r:42}], coffee:{x:285,y:141}},
  {name:"Hostile stationery", tee:{x:74,y:208}, cup:{x:472,y:86}, bumpers:[{x:197,y:142,r:34},{x:395,y:144,r:29}], stapler:true},
];
export const staplerAt = (t:number) => ({x:305,y:148+75*Math.sin(t*2.2)});
export const ballAt = (p:Point) => ({...p,vx:0,vy:0});
export type Ball = ReturnType<typeof ballAt>;

export function roll(b:Ball,h:Hole,dt:number,time:number) {
  b.x+=b.vx*dt; b.y+=b.vy*dt;
  if(Math.hypot(b.x-h.cup.x,b.y-h.cup.y)<18) return "sunk";
  if(b.x<14 || b.x>526) { b.x=Math.max(14,Math.min(526,b.x)); b.vx*=-.86; }
  if(b.y<14 || b.y>266) { b.y=Math.max(14,Math.min(266,b.y)); b.vy*=-.86; }
  const obstacles = h.stapler ? [...h.bumpers,{...staplerAt(time),r:22}] : h.bumpers;
  for(const [i,o] of obstacles.entries()) {
    const dx=b.x-o.x, dy=b.y-o.y, dist=Math.hypot(dx,dy);
    if(dist>=o.r+10) continue;
    const nx=dist ? dx/dist : 1, ny=dist ? dy/dist : 0;
    b.x=o.x+nx*(o.r+10); b.y=o.y+ny*(o.r+10);
    const obstacleVy=i===h.bumpers.length ? 165*Math.cos(time*2.2) : 0;
    const dot=b.vx*nx+(b.vy-obstacleVy)*ny;
    if(dot<0) { b.vx-=1.9*dot*nx; b.vy-=1.9*dot*ny; }
  }
  const inCoffee=h.coffee && ((b.x-h.coffee.x)/47)**2+((b.y-h.coffee.y)/27)**2<1;
  const friction=Math.exp(-dt*(inCoffee ? 4 : .91));
  b.vx*=friction; b.vy*=friction;
  if(Math.hypot(b.vx,b.vy)<17) { b.vx=0; b.vy=0; return "rest"; }
  return "rolling";
}
