import { useState } from "react";
import { ICON } from "../ui";

export default function EqImg({ e, size = 64, gray = false }) {
  const [bad, setBad] = useState(false);
  const box = { width: size, height: size };
  if (e.photo && !bad)
    return (
      <img src={e.photo} alt={e.name} onError={() => setBad(true)} style={box}
        className={"shrink-0 rounded-xl object-cover " + (gray ? "grayscale" : "")} />
    );
  return (
    <div style={box} className={"flex shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-3xl " + (gray ? "grayscale" : "")}>
      {ICON[e.type]}
    </div>
  );
}