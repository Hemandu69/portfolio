import { notFound, redirect } from "next/navigation";
import ArcadeShift, { type Shift } from "../shifts";

export default async function Page({params}: {params: Promise<{shift: string}>}) {
  const {shift} = await params;
  if (shift === "stamp") redirect("/bad/duck/snack");
  if (!["snack", "pairs", "mail", "lights"].includes(shift)) notFound();
  return <ArcadeShift key={shift} shift={shift as Shift} />;
}
