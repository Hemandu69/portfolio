import { useEffect, useRef, useState } from "react";
import { bossX, newMatch, serve, step, trays, width } from "./copier";
import styles from "./duck.module.css";

export default function ExitInterview({finish}:{finish:(won:boolean)=>void}) {
  const [view,setView]=useState(newMatch);
  const live=useRef({...view});
  const target=useRef(250);
  const keys=useRef(new Set<string>());
  const field=useRef<SVGSVGElement>(null);
  const [paused,setPaused]=useState(false);

  useEffect(()=>{
    if(paused)return;
    field.current?.focus({preventScroll:true});
    let frame=0,last=performance.now();
    const held=keys.current;
    function tick(now:number){
      const dt=Math.min(.045,(now-last)/1000);
      last=now;
      const m=live.current;
      const steering=Number(held.has("ArrowRight"))-Number(held.has("ArrowLeft"));
      target.current=Math.max(0,Math.min(500,target.current+steering*480*dt));
      for(let i=0;i<4 && m.hp && m.lives;i++)step(m,dt/4,target.current);
      if(!m.hp || !m.lives){finish(!m.hp);return;}
      setView({...m});
      frame=requestAnimationFrame(tick);
    }
    function pause(){setPaused(true);}
    function hidden(){if(document.hidden)pause();}
    window.addEventListener("blur",pause);
    document.addEventListener("visibilitychange",hidden);
    frame=requestAnimationFrame(tick);
    return ()=>{
      cancelAnimationFrame(frame);held.clear();
      window.removeEventListener("blur",pause);
      document.removeEventListener("visibilitychange",hidden);
    };
  },[paused,finish]);

  function steer(e:React.PointerEvent<SVGSVGElement>){
    const matrix=e.currentTarget.getScreenCTM();
    if(matrix && !paused)target.current=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()).x;
  }
  function launch(){if(!paused){serve(live.current);field.current?.focus({preventScroll:true});}}
  return <div className={styles.bossFight}>
    <small>Toner {view.hp}/3 · Ducks {view.lives} · Score {view.points}</small>
    <svg ref={field} viewBox="0 0 500 308" tabIndex={0} role="group" aria-label="Copier arena. Move the paddle with the arrow keys, mouse or touch. Space serves; P pauses."
      onKeyDown={e=>{
        if(["ArrowLeft","ArrowRight"," ","p","P"].includes(e.key))e.preventDefault();
        if(e.key==="ArrowLeft" || e.key==="ArrowRight")keys.current.add(e.key);
        if(e.key===" " && !e.repeat)launch();
        if(e.key.toLowerCase()==="p" && !e.repeat)setPaused(p=>!p);
      }}
      onKeyUp={e=>keys.current.delete(e.key)} onBlur={()=>keys.current.clear()}
      onPointerMove={steer} onPointerDown={e=>{
        if(!e.isPrimary)return;
        e.currentTarget.focus();e.currentTarget.setPointerCapture(e.pointerId);steer(e);
        if(live.current.ready && !paused){step(live.current,0,target.current);launch();}
      }}>
      <defs><pattern id="toner-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#a598ad" opacity=".23"/></pattern></defs>
      <rect width="500" height="308" rx="7" fill="#312e40"/><rect width="500" height="308" fill="url(#toner-dots)"/>
      <path d="M44 45h412" stroke="#827389" strokeWidth="4" strokeDasharray="5 5"/>
      <g transform={`translate(${bossX(view)} 46)`}>
        <path d="M-25-12v-16h38l8 7v9" fill="#fff1ce" stroke="#544557" strokeWidth="2"/>
        <rect x="-36" y="-15" width="72" height="30" rx="6" fill={view.flash?"#fff7da":"#baadc7"} stroke="#211e2a" strokeWidth="3"/>
        <rect x="-28" y="-8" width="54" height="15" rx="4" fill="#453346"/>
        {[0,1,2].map(i=><rect key={i} x={-23+i*16} y="-4" width="12" height="7" fill={i<view.hp?"#ffbc74":"#6a5964"}/>)}
      </g>
      {trays.map((tray,i)=>view.broken&(1<<i)?null:<g key={i}>
        <rect x={tray.x} y={tray.y+3} width={tray.w} height={tray.h} rx="2" fill="#1f1925"/>
        <rect x={tray.x} y={tray.y} width={tray.w} height={tray.h} rx="2" fill={i<6?"#d0adc9":"#edcf91"}/>
        <text x={tray.x+tray.w/2} y={tray.y+11} textAnchor="middle" fill="#4a3848" fontSize="9">{tray.label}</text>
      </g>)}
      <path d="M0 298h500" stroke="#c38a87" strokeDasharray="6 8"/>
      <rect x={view.paddle-width(view)/2} y="286" width={width(view)} height="10" rx="5" fill={view.wide?"#9ce8c3":"#c5abe5"}/>
      <image href="/debug-duck.svg" x={view.x-15} y={view.y-16} width="30" height="30"/>
    </svg>
    <p role="status">{paused?"Union break. Even the copier has to respect this one.":view.note}</p>
    <div className={styles.bossControls}>
      {view.ready && !paused && <button className={styles.action} onClick={launch}>Serve duck ↑</button>}
      <button onClick={()=>setPaused(p=>!p)}>{paused?"Resume":"Pause"}</button>
    </div>
    <small>Mouse, drag or ← → to steer · Tap or Space to serve</small>
  </div>;
}
