"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CustomCursor from "@/components/cursor/CustomCursor";
import { advance, copiers, newRun, pickup, spills, tray, type Point } from "./engine";
import styles from "./duck.module.css";

type Phase = "ready" | "playing" | "paused" | "over" | "cleared";
const controls = new Set(["w","a","s","d","arrowup","arrowleft","arrowdown","arrowright"]);
const filenames = ["index.html", "style.css", "backup.zip"];

export default function DuckGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [run, setRun] = useState(newRun);
  const [best, setBest] = useState(0);
  const world = useRef(run);
  const keys = useRef(new Set<string>());
  const target = useRef<Point | null>(null);
  const board = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (phase !== "playing") return;
    board.current?.focus({ preventScroll: true });
    let frame = 0;
    let last = performance.now();
    function tick(now: number) {
      const worldBeforeDelivery = world.current.delivered;
      const next = advance(world.current, Math.min(.035, (now-last)/1000), keys.current, target.current);
      if (next.lives < world.current.lives) target.current = null;
      world.current = next;
      setRun(next);
      last = now;
      if (worldBeforeDelivery < 2 && next.delivered === 2) {
        setPhase("cleared");
        return;
      }
      if (!next.lives) {
        setPhase("over");
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    function pause() { setPhase("paused"); }
    function hidden() { if (document.hidden) pause(); }
    function keydown(e: KeyboardEvent) {
      if (document.activeElement !== board.current) return;
      const key = e.key.toLowerCase();
      if (key === "escape" || key === "p") pause();
      if (controls.has(key)) { e.preventDefault(); keys.current.add(key); target.current = null; }
    }
    function keyup(e: KeyboardEvent) { keys.current.delete(e.key.toLowerCase()); }
    const pressed = keys.current;
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", hidden);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      pressed.clear();
      target.current = null;
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [phase]);

  useEffect(() => {
    if (!run.score) return;
    try {
      localStorage.setItem("duck-dispatch-best", String(Math.max(Number(localStorage.getItem("duck-dispatch-best")) || 0, run.score)));
    } catch { /* Private browsing can disable storage. */ }
  }, [run.score]);

  function start() {
    try { setBest(Math.max(best, run.score, Number(localStorage.getItem("duck-dispatch-best")) || 0)); }
    catch { setBest(Math.max(best, run.score)); }
    world.current = newRun();
    setRun(world.current);
    setPhase("playing");
  }

  function steer(event: React.PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix || phase !== "playing") return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    target.current = { x: point.x, y: point.y };
  }

  const rack = pickup(run);
  return <>
    <CustomCursor />
    <main className={styles.desk}><article className={styles.folder} onBlur={event => {
      if (phase === "playing" && !event.currentTarget.contains(event.relatedTarget)) setPhase("paused");
    }}>
      <header className={styles.strip}><span>Case 404 / Shift 1 of 5</span><Link href="/">Go home ↗</Link></header>
      <h1>Duck <em>Dispatch.</em></h1>
      <p className={styles.lede}>You stole the homepage. Deliver it before the copiers make more of you.</p>
      <div className={styles.score}><span>Files {run.delivered}{run.delivered <= 2 ? "/2" : ""}</span><span>Score {run.score}</span><span>Best {Math.max(best,run.score)}</span><span>{run.lives} lives</span></div>
      <div className={styles.arena}>
        <svg ref={board} viewBox="0 0 600 345" tabIndex={0} role="group" aria-label="Dispatch floor. Use arrow keys or WASD to steer, or tap a destination. P to pause."
          onPointerDown={e => { e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId); steer(e); }}
          onPointerMove={e => { if (e.buttons) steer(e); }}>
          <defs>
            <pattern id="carpet" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M2 5l3-3m4 10 3-3" stroke="#b9ad97" opacity=".38"/></pattern>
            <g id="copier" stroke="#382f3f" strokeWidth="2.3" strokeLinejoin="round">
              <rect x="-24" y="-12" width="48" height="28" rx="5" fill="#9d8ba9"/>
              <path d="M-16-12v-9h25l7 7v5" fill="#fff8df"/><path d="M-19 1h38v11h-38z" fill="#54475a"/>
              <path d="M-13 7h26l3 9h-32z" fill="#f8e9cd"/><circle cx="16" cy="-6" r="2" fill="#d6f4ac"/>
            </g>
          </defs>
          <rect width="600" height="345" fill="#f1e4c8"/><rect width="600" height="345" fill="url(#carpet)"/>
          {[108,183,255].map(y => <g key={y}><rect y={y-17} width="600" height="34" fill="#cbb8b3" opacity=".44"/><path d={`M0 ${y}h600`} stroke="#91808d" strokeDasharray="6 9"/></g>)}
          {spills.map(p => <g key={p.x} transform={`translate(${p.x} ${p.y})`}><path d="M-53 2Q-64-12-31-15T10-19Q52-30 54-5T22 16Q-4 32-22 18T-53 2Z" fill="#a57551" opacity=".7"/><ellipse cx="17" cy="-3" rx="17" ry="8" stroke="#dec19a" strokeWidth="3" fill="none"/></g>)}
          <g transform={`translate(${rack.x} ${rack.y})`} opacity={run.carrying ? .35 : 1}><rect x="-41" y="-22" width="82" height="41" rx="5" fill="#fff9df" stroke="#7e654b" strokeWidth="2"/><text textAnchor="middle" y="5">{filenames[run.delivered % 3]}</text></g>
          <g transform={`translate(${tray.x} ${tray.y})`}><rect x="-43" y="-19" width="86" height="37" rx="6" fill={run.carrying ? "#a5cb91" : "#cccfaa"} stroke="#56654f" strokeWidth="2"/><text textAnchor="middle" y="5">↓ OUT</text></g>
          {copiers(run).map(c => <use key={c.y} href="#copier" x={c.x} y={c.y}/>)}
          <g transform={`translate(${run.x} ${run.y})`} opacity={run.invincible ? .58 : 1}>
            <ellipse cy="11" rx="14" ry="4" fill="#473a41" opacity=".27"/>
            <image href="/debug-duck.svg" x="-20" y="-24" width="40" height="40" transform={run.vx < -8 ? "scale(-1 1)" : undefined}/>
            {run.carrying && <path d="m4 1 13-2 2 10-13 2z" fill="#fff" stroke="#453844" strokeWidth="2"/>}
          </g>
        </svg>
        {phase !== "playing" && <div className={styles.overlay}><div className={styles.card}>
          {phase === "cleared" ? <>
            <strong>Lunch break approved.</strong>
            <p>Two files delivered. The vending machine is making a noise.</p>
            <Link className={styles.action} href="/bad/duck/snack">Play Snack Heist →</Link>
            <button className={styles.overtime} onClick={() => setPhase("playing")}>Stay for overtime</button>
          </> : <><strong>{phase === "over" ? "Paper jam." : phase === "paused" ? "Union break." : "The night shift"}</strong>
          <p>{phase === "over" ? `${run.delivered} delivered. The copier has promoted you to document.` : phase === "paused" ? "The copiers can wait." : "Deliver two files to OUT to unlock Snack Heist. Coffee ruins your brakes."}</p>
          <button className={styles.action} onClick={phase === "paused" ? () => setPhase("playing") : start}>{phase === "over" ? "Another shift ↻" : phase === "paused" ? "Resume shift" : "Clock in →"}</button></>}
        </div></div>}
      </div>
      <div className={styles.status}><span role="status">{run.message}</span>{phase === "playing" && <button onClick={() => setPhase("paused")}>Pause</button>}</div>
      <p className={styles.help}>Arrow keys / WASD · Tap or drag to steer · Faster deliveries earn more points.</p>
    </article></main>
  </>;
}
