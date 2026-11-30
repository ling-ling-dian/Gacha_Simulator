"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { games } from "@/lib/catalog";

export function HomeStage() {
  const [active, setActive] = useState(0);
  const [enterprise, setEnterprise] = useState(false);
  const current = games[active];

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setEnterprise(data?.edition === "enterprise" && !!data?.user))
      .catch(() => setEnterprise(false));
  }, []);

  return (
    <div className="stage">
      <div className="strips">
        {games.map((game, index) => (
          <Link
            key={game.slug}
            href={enterprise ? `/enterprise/${game.slug}` : `/games/${game.slug}`}
            className={index === active ? "strip on" : "strip"}
            style={{ backgroundImage: `url(${game.coverUrl})`, borderBottomColor: game.accent, ["--tone" as string]: game.accent }}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
          >
            <span className="vname">{game.name}</span>
          </Link>
        ))}
      </div>
      <footer className="stage-foot" style={{ ["--tone" as string]: current.accent }}>
        <span className="idx">{active + 1}</span>
        <div className="foot-copy">
          <span className="foot-kicker">ENTER</span>
          <span className="foot-title">{current.name}</span>
        </div>
      </footer>
    </div>
  );
}
