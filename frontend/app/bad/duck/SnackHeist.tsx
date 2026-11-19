import { useEffect, useRef, useState } from "react";
import styles from "./duck.module.css";

type Drop = { food: number; hazard: number; value: number };
const lanes = [0, 1, 2, 3, 4];
const center = (lane: number) => 50 + 100 * lane;
const goal = 12;
const limit = 16;
function deal(wave: number): Drop {
  const food = Math.floor(Math.random() * lanes.length);
  return { food, hazard: (food + 1 + Math.floor(Math.random() * 4)) % 5, value: wave % 4 === 0 ? 3 : 1 };
}

export default function SnackHeist({ finish }: {finish: (win: boolean) => void}) {
  const [view, setView] = useState(() => ({
    wave: 1, points: 0, dents: 0, x: 250, progress: 0, drop: deal(1), note: "Lunch is on the ceiling."
  }));
  const state = useRef(view);
  const lane = useRef(2);
  const floor = useRef<SVGSVGElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    floor.current?.focus({preventScroll:true});
    let frame = 0, previous = performance.now();
    function tick(time: number) {
      const dt = Math.min(.05, (time - previous) / 1000);
      previous = time;
      const s = state.current;
      const distance = center(lane.current) - s.x;
      const x = s.x + Math.sign(distance) * Math.min(Math.abs(distance), dt * 510);
      let next = {...s, x, progress: s.progress + dt / Math.max(.98, 1.85 - .055 * s.wave)};
      if (next.progress >= 1) {
        const caught = Math.abs(center(s.drop.food) - x) <= 44;
        const dent = Math.abs(center(s.drop.hazard) - x) <= 44;
        const points = s.points + (caught ? s.drop.value : 0);
        const dents = s.dents + Number(dent);
        if (points >= goal || dents >= 3 || s.wave === limit) {
          finish(points >= goal);
          return;
        }
        next = { ...next, points, dents, wave: s.wave + 1, progress: 0, drop: deal(s.wave+1),
          note: dent ? "Stapler. Crunchy. Zero stars." : !caught ? "The carpet ate that one." : s.drop.value === 3 ? "Golden doughnut. Finance will hear about this." : "Cookie acquired under suspicious circumstances." };
      }
      state.current = next;
      setView(next);
      frame = requestAnimationFrame(tick);
    }
    function pause() { setPaused(true); }
    function checkVisibility() { if (document.hidden) pause(); }
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", checkVisibility);
    frame = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("blur",pause);
      document.removeEventListener("visibilitychange",checkVisibility);
      cancelAnimationFrame(frame);
    };
  },[paused,finish]);

  const y = 24 + 182 * view.progress ** 1.42;
  return <>
    <small>{view.points}/{goal} snacks · Drop {view.wave}/{limit} · {view.dents}/3 dents</small>
    <svg ref={floor} tabIndex={0} className={styles.snackFloor} viewBox="0 0 500 250"
      role="group" aria-label="Five vending lanes. Left and right arrows steer the cart. P pauses."
      onKeyDown={e => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          if (!paused) lane.current = Math.max(0, Math.min(4, lane.current + (e.key === "ArrowRight" ? 1 : -1)));
        }
        if (e.key.toLowerCase()==="p" && !e.repeat) setPaused(p => !p);
      }}
      onPointerDown={e => {
        if(paused) return;
        floor.current?.focus({preventScroll:true});
        const matrix=e.currentTarget.getScreenCTM();
        if (!matrix) return;
        const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
        lane.current=Math.max(0,Math.min(4,Math.floor(point.x/100)));
      }}>
      {lanes.map(i => <g key={i}><rect x={100*i} width="100" height="250" fill={i%2 ? "#ede0c0" : "#f8edce"}/><rect x={center(i)-26} y="0" width="52" height="14" rx="5" fill="#615365"/><text x={center(i)} y="243" textAnchor="middle" fill="#665867" fontSize="12">{i+1}</text></g>)}
      <g transform={`translate(${center(view.drop.food)} ${y})`}>
        {view.drop.value===3 ? <><circle r="15" fill="#eaa948" stroke="#8c531b" strokeWidth="2"/><circle r="6" fill="#f7e6c3" stroke="#8c531b"/><path d="m-9-5 2-3m12 7 2 2m-8 8 3 1" stroke="#fff6bb" strokeWidth="3"/></> :
          <><circle r="13" fill="#cc935b" stroke="#714b36" strokeWidth="2"/><path d="m-5-4 2 1m7 0 2 2m-7 5 3 1" stroke="#674031" strokeWidth="4"/></>}
      </g>
      <g transform={`translate(${center(view.drop.hazard)} ${y}) rotate(-12)`} fill="#ba5455" stroke="#553a48" strokeWidth="2"><path d="M-17 4h34v6h-34zM-16-4l30-7 3 6-30 8z"/></g>
      <g transform={`translate(${view.x} 207)`}><image href="/debug-duck.svg" x="-20" y="-32" width="40" height="40"/><path d="M-38 0h76l-6 16h-63z" fill="#ab98b6" stroke="#49364f" strokeWidth="3"/><circle cx="-22" cy="21" r="4"/><circle cx="22" cy="21" r="4"/></g>
    </svg>
    <p role="status">{paused ? "Lunch break. The snacks can wait." : view.note}</p>
    <button className={styles.action} onClick={() => setPaused(p => !p)}>{paused ? "Resume heist" : "Pause"}</button>
  </>;
}
