import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { money, spendRow } from "@/lib/enterprise/report";

export default async function EnterpriseGamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await currentUser();
  if (!user) redirect(`/?auth=login&edition=enterprise`);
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
    <main className="report">
      <header className="report-head">
        <p className="edition-tag">企业版</p>
        <h1 style={{ color: row.accent }}>{row.name}</h1>
        <p>{row.cadence}</p>
      </header>
      <section className="report-chart panel">
        <h2>{row.capLabel}</h2>
        {bars.map((bar) => (
          <div className="bar-row" key={bar.label}>
            <span>{bar.label}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${Math.max(6, (bar.value / peak) * 100)}%`, background: row.accent }} />
            </div>
            <strong>{money(bar.value)}</strong>
          </div>
        ))}
      </section>
      <section className="report-grid">
        <article className="panel" style={{ borderTop: `4px solid ${row.accent}` }}>
          <h2>一组</h2>
          <p>{row.pullsEach} 抽 · {money(row.oneCny)}</p>
        </article>
        <article className="panel" style={{ borderTop: `4px solid ${row.accent}` }}>
          <h2>全年</h2>
          <p>{row.annualPulls} 抽 · {money(row.annualCny)}</p>
        </article>
        <article className="panel" style={{ borderTop: `4px solid ${row.accent}` }}>
          <h2>月卡一年</h2>
          <p>360 元 · 约 {row.monthlyPulls} 抽</p>
        </article>
      </section>
      <p className="muted report-note">单价按国服 648 档直充折算，不含首充双倍。这是这一款游戏的预算，不是五款加总。</p>
    </main>
  );
}
