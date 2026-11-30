import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { Tone } from "@/components/Tone";

export default async function EnterpriseGamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await currentUser();
  if (!user) redirect("/?auth=login&edition=enterprise");
  if (user.edition !== "enterprise") redirect(`/games/${slug}`);

  const row = spendRow(slug);
  if (!row) notFound();
  const bars = [
    { label: "一组最坏", value: row.oneCny },
    { label: "只买一年月卡", value: 360 },
    { label: "全年跟满", value: row.annualCny },
  ];
  const peak = Math.max(...bars.map((bar) => bar.value));

  return (
    <main className="window">
      <Tone color={row.accent} />
      <section className="win-side">
        <p className="hero-kicker">ENTERPRISE</p>
        <h1>{row.name}</h1>
        <p>{row.cadence}</p>
        <p className="report-cap">{row.capLabel}</p>
      </section>
      <section className="win-hero">
        <p className="hero-kicker">ANNUAL</p>
        {bars.map((bar) => (
            <div className="bar-row" key={bar.label}>
            <span>{bar.label}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${Math.max(8, (bar.value / peak) * 100)}%` }} />
            </div>
            <strong>{money(bar.value)}</strong>
          </div>
        ))}
      </section>
      <section className="win-cards">
        <article className="win-card"><h2>一组</h2><p>{row.pullsEach} 抽 · {money(row.oneCny)}</p></article>
        <article className="win-card"><h2>全年</h2><p>{row.annualPulls} 抽 · {money(row.annualCny)}</p></article>
        <article className="win-card"><h2>月卡一年</h2><p>360 元 · 约 {row.monthlyPulls} 抽</p></article>
      </section>
    </main>
  );
}
