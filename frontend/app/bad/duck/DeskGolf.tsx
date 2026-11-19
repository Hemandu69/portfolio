import {useEffect,useRef,useState} from "react";
import {ballAt,holes,roll,staplerAt,type Point} from "./golf";
import styles from "./duck.module.css";

export default function DeskGolf({finish}:{finish:(won:boolean)=>void}) {
  const [index,setIndex]=useState(0);
  const hole=holes[index];
  const [ball,setBall]=useState(()=>ballAt(hole.tee));
  const live=useRef(ball);
  const [shots,setShots]=useState(0);
  const [score,setScore]=useState(0);
  const [phase,setPhase]=useState<"aim"|"rolling"|"sunk">("aim");
  const [angle,setAngle]=useState(-.32);
  const [power,setPower]=useState(450);
  const [clock,setClock]=useState(0);
  const elapsed=useRef(0);
  const start=useRef<Point|null>(null);
  const [drag,setDrag]=useState(false);
  const board=useRef<SVGSVGElement>(null);

  useEffect(()=>{
    if(phase==="sunk" || (phase==="aim" && !hole.stapler)) return;
    let id=0, prev=performance.now();
    function frame(now:number) {
      const dt=Math.min(.04,(now-prev)/1000);
      prev=now;
      elapsed.current+=dt;
      if(hole.stapler) setClock(elapsed.current);
      if(phase==="rolling") {
        const b={...live.current};
        let result="rolling";
        for(let n=0;n<4 && result==="rolling";n++) result=roll(b,hole,dt/4,elapsed.current);
        live.current=b;
        setBall(b);
        if(result!=="rolling") {setPhase(result==="sunk"?"sunk":"aim");return;}
      }
      id=requestAnimationFrame(frame);
    }
    id=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(id);
  },[phase,hole]);

  function shoot(direction:number,speed:number) {
    if(phase!=="aim" || speed<45) return;
    live.current={...live.current,vx:Math.cos(direction)*speed,vy:Math.sin(direction)*speed};
    setShots(s=>s+1);setPhase("rolling");
  }
  function point(e:React.PointerEvent<SVGSVGElement>) {
    const matrix=e.currentTarget.getScreenCTM();
    return matrix ? new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()) : null;
  }
  function pull(p:Point) {
    if(!start.current) return null;
    const dx=start.current.x-p.x,dy=start.current.y-p.y;
    return {direction:Math.atan2(dy,dx),speed:Math.min(680,Math.hypot(dx,dy)*5)};
  }
  function next() {
    if(index===holes.length-1) return finish(true);
    live.current=ballAt(holes[index+1].tee);setBall(live.current);
    setScore(score+shots);setIndex(index+1);setShots(0);setAngle(0);setPower(450);setPhase("aim");
  }
  const stapler=staplerAt(clock);
  const aimLength=power*.17;
  return <div className={styles.golf}>
    <small>Hole {index+1}/3 · {hole.name} · {shots} {shots===1?"shot":"shots"}</small>
    <svg ref={board} viewBox="0 0 540 280" tabIndex={0} role="group" aria-label="Desk golf. Drag backwards anywhere and release to shoot. Arrow keys adjust angle and power. Space shoots."
      onKeyDown={e=>{
        if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"," "].includes(e.key))return;
        e.preventDefault(); if(phase!=="aim" || drag)return;
        if(e.key==="ArrowLeft")setAngle(a=>a-.055);
        if(e.key==="ArrowRight")setAngle(a=>a+.055);
        if(e.key==="ArrowUp")setPower(p=>Math.min(680,p+25));
        if(e.key==="ArrowDown")setPower(p=>Math.max(60,p-25));
        if(e.key===" " && !e.repeat)shoot(angle,power);
      }}
      onPointerDown={e=>{
        if(!e.isPrimary || e.button!==0 || phase!=="aim")return;
        e.currentTarget.focus();e.currentTarget.setPointerCapture(e.pointerId);
        start.current=point(e);setDrag(true);setPower(0);
      }}
      onPointerMove={e=>{
        if(!start.current || !e.isPrimary)return;
        const p=point(e),v=p && pull(p);
        if(v){setAngle(v.direction);setPower(v.speed);}
      }}
      onPointerUp={e=>{
        if(!start.current || !e.isPrimary)return;
        const p=point(e),v=p && pull(p);start.current=null;setDrag(false);
        if(v && v.speed>=45)shoot(v.direction,v.speed);else setPower(450);
      }}
      onPointerCancel={()=>{start.current=null;setDrag(false);setPower(450);}}>
      <defs><pattern id="felt" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M2 4l3-2m6 11 2-2" stroke="#e4f0c9" opacity=".18"/></pattern></defs>
      <rect width="540" height="280" rx="7" fill="#71513e"/><rect x="7" y="7" width="526" height="266" rx="7" fill="#547e69"/><rect x="7" y="7" width="526" height="266" fill="url(#felt)"/>
      {hole.coffee&&<g transform={`translate(${hole.coffee.x} ${hole.coffee.y})`}><ellipse rx="47" ry="27" fill="#73543c"/><ellipse cx="7" cy="-2" rx="25" ry="14" fill="none" stroke="#b3916b" strokeWidth="3"/></g>}
      {hole.bumpers.map(o=><g key={o.x} transform={`translate(${o.x} ${o.y})`}><circle cy="3" r={o.r} fill="#374d46"/><circle r={o.r-1} fill="#e9dbb9"/><circle r={o.r-7} fill="#604337"/><path d="M-11 0q4-14 12-8t9 5" fill="none" stroke="#b48e6b" strokeWidth="3"/></g>)}
      {hole.stapler&&<g transform={`translate(${stapler.x} ${stapler.y}) rotate(-14)`} stroke="#482e34" strokeWidth="3"><path d="M-24 4h47v9h-47z" fill="#4c4950"/><path d="m-23-6 40-12 7 10-43 14z" fill="#db6a56"/></g>}
      <g transform={`translate(${hole.cup.x} ${hole.cup.y})`}><ellipse rx="20" ry="16" fill="#24382e" stroke="#e8d399" strokeWidth="3"/><path d="M0 0v-36" stroke="#ffedcf" strokeWidth="3"/><path d="M1-36l23 5-23 9z" fill="#fac763"/></g>
      {phase==="aim"&&<line x1={ball.x} y1={ball.y} x2={ball.x+Math.cos(angle)*aimLength} y2={ball.y+Math.sin(angle)*aimLength} stroke="#fff4bc" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 9"/>}
      {phase!=="sunk"&&<image href="/debug-duck.svg" x={ball.x-16} y={ball.y-18} width="32" height="32"/>}
    </svg>
    {phase==="sunk"?<><strong>{shots===1?"Hole in one. HR suspects fowl play.":"Filed under: duck."}</strong>
      <button className={styles.action} onClick={next}>{index===2?`Hand in scorecard · ${score+shots} shots`:"Next desk →"}</button></>:
      <p role="status">{phase==="rolling"?"Duck in transit.":drag?`Power ${Math.round(power/680*100)}% · Release to shoot`:"Drag backwards anywhere on the desk, then release. Short pulls make short putts."}</p>}
    <small>← → aim · ↑ ↓ power · Space to shoot</small>
  </div>;
}
