import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { sheetUrl, type GameSlug } from "@/lib/catalog";
import { money, spendRow } from "@/lib/enterprise/report";
import { Tone } from "@/components/Tone";

export default async function EnterpriseGamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await currentUser();
  if (!user) redirect("/?auth=login&edition=enterprise");
  if (user.edition !== "enterprise") redirect(`/games/${slug}`);

  const row = spendRow(slug);
  if (!row) notFound();
  const covered = Math.min(100, Math.round((row.monthlyPulls / row.annualPulls) * 100));
  const gapPulls = Math.max(0, row.annualPulls - row.monthlyPulls);
  const gapCny = Math.max(0, row.annualCny - Math.round(row.monthlyPulls * (row.annualCny / row.annualPulls)));
  const bars = [
    { label: "月卡一年", value: 360 },
    { label: "只追一组", value: row.oneCny },
    { label: "全年跟满", value: row.annualCny },
  ];
  const peak = row.annualCny;

  return (
    <main className="efile" style={{ ["--sheet" as string]: `url(${sheetUrl(row.slug as GameSlug)})` }}>
      <Tone color={row.accent} />
      <header className="efile-head">
        <p className="hero-kicker">ENTERPRISE</p>
        <h1><span className="mark">/{row.name}</span></h1>
        <p>{row.cadence}</p>
        <p className="code">算法: {row.formula}</p>
      </header>
      <section className="efile-board">
        {bars.map((bar) => (
          <div className="efile-bar" key={bar.label}>
            <span>{bar.label}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${Math.max(4, (bar.value / peak) * 100)}%` }} />
            </div>
            <strong>{money(bar.value)}</strong>
          </div>
        ))}
      </section>
      <section className="efile-facts">
        <article>
          <h2>/月卡能盖住</h2>
          <p className="efile-num">{covered}%</p>
          <p>一年月卡大约 {row.monthlyPulls} 抽，全年要 {row.annualPulls} 抽。</p>
        </article>
        <article>
          <h2>/月卡之外还要补</h2>
          <p className="efile-num">{money(gapCny)}</p>
          <p>大约还差 {gapPulls} 抽，按 648 档直充补。</p>
        </article>
        <article>
          <h2>/只追一组</h2>
          <p className="efile-num">{money(row.oneCny)}</p>
          <p>{row.pullsEach} 抽。全年是这个数乘 {row.units}。</p>
        </article>
      </section>
    </main>
  );
}
