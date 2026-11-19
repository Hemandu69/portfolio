const receipts = [
  "No page. No receipt. Somehow you're still at the counter.",
  "One bad idea. Keep the receipt in case you find a better one.",
  "You saw the button twice. The second click was premeditated.",
  "Three clicks. The duck has opened a spreadsheet.",
  "Four clicks. We had to widen your column.",
  "Five clicks. Your mouse has requested separate legal counsel.",
  "Six clicks. The back button is sitting right there.",
  "Seven clicks. The back button has gone for lunch.",
  "Eight clicks. Someone brought a folding chair.",
  "Nine clicks. The duck is selling tickets.",
  "Ten clicks. Intermission. The audience would like snacks.",
  "Eleven clicks. You came back after intermission.",
  "Twelve clicks. Accounting needs a second roll of paper.",
  "Thirteen clicks. We checked. Luck had nothing to do with this.",
  "Fourteen clicks. The printer knows your footsteps.",
  "Fifteen clicks. The duck has renewed its booth rental.",
  "Sixteen clicks. Your receipt now needs its own postcode.",
  "Seventeen clicks. A small queue has formed to watch.",
  "Eighteen clicks. Even the loading spinner has taken a seat.",
  "Nineteen clicks. The printer is down to its last centimetre.",
  "Twenty clicks. The cashier has fled on webbed feet.",
];

export default function RegretReceipt({step = 0}: {step?: number}) {
  return <aside className="regret-receipt">
    <span>Department of questionable clicks</span>
    <strong>{step === 0 ? "Lost property" : "Regret receipt"}</strong>
    <p>{receipts[step]}</p>
    <div><b>{String(step).padStart(2,"0")} {step === 1 ? "click" : "clicks"}</b><i>{step < 5 ? "Pending" : step < 13 ? "On record" : step < 20 ? "Exhibit A" : "Case closed"}</i></div>
  </aside>;
}
