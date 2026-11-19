"use client";

import { useEffect, useState } from "react";
import ExitInterview from "./ExitInterview";
import DeskGolf from "./DeskGolf";
import SnackHeist from "./SnackHeist";
import Link from "next/link";
import CustomCursor from "@/components/cursor/CustomCursor";
import styles from "./duck.module.css";

const games = {
  snack: {number: 2, title: "Snack Heist", intro: "Someone shook the vending machine. The duck brought a trolley.", instructions: "Steer with ← → or tap a lane. Catch 12 snack points in 16 drops. Cookies count for one, golden doughnuts for three. Three staplers will wreck your cart.", next: "pairs"},
  pairs: {number: 3, title: "Lost & Paired", intro: "The copier made two of everything. For once that helps.", instructions: "Flip two drawers at a time. Find all four pairs in ten guesses.", next: "mail"},
  mail: {number: 4, title: "Desk Golf", intro: "The duck booked three desks for a sporting event. Nobody checked the calendar.", instructions: "Sink the duck in all three holes. Drag backwards anywhere and release to shoot. Bank off the walls and coffee mugs. Your next shot starts wherever the duck stops. Lowest total wins bragging rights.", next: "lights"},
  lights: {number: 5, title: "Exit Interview", intro: "Your resignation is on the glass. The copier has selected 99 copies.", instructions: "Bounce the duck through the paper trays and hit the moving copier three times. Paddle edges aim wide. Break two trays in one volley for a wider paddle. You have three ducks.", next: null},
} as const;
export type Shift = keyof typeof games;
type Finish = (won: boolean) => void;

function shuffle<T,>(items: T[]) {
  const copy = [...items];
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}

const objects = ["☕ Mug","✎ Pencil","✉ Letter","⌚ Watch"];
function Pairs({finish}: {finish: Finish}) {
  const [deck] = useState(() => shuffle([...objects,...objects]));
  const [open,setOpen] = useState<number[]>([]);
  const [matched,setMatched] = useState<string[]>([]);
  const [turns,setTurns] = useState(0);
  useEffect(() => {
    if (open.length !== 2) return;
    const timer = setTimeout(() => {
      if (deck[open[0]] === deck[open[1]]) {
        if (matched.length === 3) return finish(true);
        setMatched([...matched,deck[open[0]]]);
      }
      if (turns === 10) return finish(false);
      setOpen([]);
    },850);
    return () => clearTimeout(timer);
  },[open,deck,matched,turns,finish]);
  return <><small>{matched.length}/4 pairs · {10-turns} guesses left</small><div className={styles.drawers}>{deck.map((item,i) => {
    const revealed = open.includes(i) || matched.includes(item);
    return <button key={i} disabled={revealed || open.length===2} onClick={() => {
      setOpen([...open,i]); if(open.length) setTurns(turns+1);
    }}>{revealed ? item : "Drawer "+(i+1)}</button>;
  })}</div></>;
}

const play = {snack:SnackHeist,pairs:Pairs,mail:DeskGolf,lights:ExitInterview};
export default function ArcadeShift({shift}: {shift: Shift}) {
  const [phase,setPhase] = useState<"ready"|"play"|boolean>("ready");
  const game = games[shift];
  const Game = play[shift];
  const next = game.next;
  return <><CustomCursor/><main className={styles.desk}><article className={styles.folder}>
    <header className={styles.strip}><span>Case 404 / Shift {game.number} of 5</span><Link href="/">Go home ↗</Link></header>
    <h1>{game.title}<em>.</em></h1><p className={styles.lede}>{game.intro}</p>
    <section className={styles.station}>
      {phase==="play" ? <Game finish={setPhase}/> : phase==="ready" ? <>
        <p>{game.instructions}</p><button className={styles.action} onClick={() => setPhase("play")}>Clock in →</button>
      </> : <>
        <strong className={styles.subject}>{phase ? next ? "Shift cleared." : "Employee of the pond." : "Mandatory retraining."}</strong>
        <p>{phase ? next ? "Your reward for doing your job is another job." : "Five shifts. One duck. Payroll has issued you a single breadcrumb." : "HR has agreed to forget this ever happened."}</p>
        {phase && (next ? <Link className={styles.action} href={"/bad/duck/"+next}>Play {games[next].title} →</Link> : <Link className={styles.action} href="/">Clock out →</Link>)}
        <button onClick={() => setPhase("play")}>{phase ? "Replay shift" : "Try this shift again"}</button>
      </>}
    </section>
  </article></main></>;
}
