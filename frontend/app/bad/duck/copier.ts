const clamp = (v:number, lo:number, hi:number) => Math.min(hi,Math.max(lo,v));
export const trays = Array.from({length:12},(_,i)=>({
  x:26+(i%6)*80, y:94+Math.floor(i/6)*25, w:68, h:16,
  label:["DRAFT","COPY","CC","RE:","FW:","FINAL"][i%6],
}));
export function newMatch() {
  return {x:250,y:274,vx:0,vy:0,paddle:250,time:0,lives:3,hp:3,points:0,
    ready:true,broken:0,combo:0,wide:0,flash:0,note:"The copier would like a word about your resignation."};
}
export type Match = ReturnType<typeof newMatch>;
export const width = (m:Match) => m.wide>0 ? 132 : 92;
export const bossX = (m:Match) => 250+145*Math.sin(m.time*(.8+(3-m.hp)*.12));
export function serve(m:Match) {
  if(!m.ready || !m.lives || !m.hp)return;
  m.ready=false; m.vx=(250-m.paddle)*.67+35; m.vy=-238;
  m.note="Catch the duck near a paddle edge to aim across the desk.";
}
export function step(m:Match,dt:number,target:number) {
  m.time+=dt;
  m.flash=Math.max(0,m.flash-dt);
  m.wide=Math.max(0,m.wide-dt);
  const half=width(m)/2;
  m.paddle=clamp(target,half,500-half);
  if(m.ready){m.x=m.paddle;m.y=274;return;}
  const oldX=m.x,oldY=m.y;
  m.x+=m.vx*dt;m.y+=m.vy*dt;
  if(m.x<9 || m.x>491){m.x=clamp(m.x,9,491);m.vx=-m.vx;}
  if(m.y<9){m.y=9;m.vy=Math.abs(m.vy);}
  if(m.vy>0 && oldY<=278 && m.y>=278 && Math.abs(m.x-m.paddle)<=half+7){
    const angle=clamp((m.x-m.paddle)/half,-1,1)*1.12;
    const speed=Math.min(370,Math.hypot(m.vx,m.vy)+7);
    m.vx=Math.sin(angle)*speed;m.vy=-Math.cos(angle)*speed;m.y=277.9;m.combo=0;
  }
  for(let i=0;i<trays.length;i++){
    if(m.broken & (1<<i))continue;
    const t=trays[i];
    if(m.x<t.x-8 || m.x>t.x+t.w+8 || m.y<t.y-8 || m.y>t.y+t.h+8)continue;
    m.broken|=1<<i; m.combo++;m.points+=25*m.combo;
    if(oldX<t.x-8 || oldX>t.x+t.w+8)m.vx=-m.vx;else m.vy=-m.vy;
    if(m.combo>=2){m.wide=8;m.note="Double jam! Your notice period has been widened.";}
    break;
  }
  if(m.flash===0 && Math.abs(m.x-bossX(m))<=37 && Math.abs(m.y-46)<=20){
    m.hp--;m.points+=150;m.flash=.4;
    m.vy=Math.max(190,Math.abs(m.vy));m.y=67;
    m.note=m.hp===2?"TONER LOW. Morale somehow lower.":"The copier has requested a human representative.";
  }
  if(m.y>315){
    m.lives--;m.ready=true;m.combo=0;m.vx=0;m.vy=0;m.x=m.paddle;m.y=274;
    m.note="A duck has left the meeting. Serve the next one.";
  }
}
