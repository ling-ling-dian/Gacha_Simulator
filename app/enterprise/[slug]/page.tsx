import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { EnterpriseCompare, type PublishedPool } from "@/components/EnterpriseCompare";
import { Tone } from "@/components/Tone";
import { sheetUrl, type GameSlug } from "@/lib/catalog";
import { query, sqlValue } from "@/lib/db";
import { goodsAnnual } from "@/lib/enterprise/goods";
import { money, spendRow } from "@/lib/enterprise/report";

const kindLabel: Record<string, string> = {
  outfit: "衣装",
  accessory: "头饰",
  furniture: "家具",
  pack: "礼盒",
};

export default async function EnterpriseGamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await currentUser();
  if (!user) redirect("/?auth=login&edition=enterprise");
  if (user.edition !== "enterprise") redirect(`/games/${slug}`);

  const row = spendRow(slug);
  if (!row) notFound();
  const goodRows = await query(
    `SELECT name, kind, price_cny, annual_qty, note FROM extra_goods WHERE game_slug = ${sqlValue(slug)} ORDER BY price_cny DESC, name`,
  );
  const goods = goodRows.map((item) => ({
    name: item[0],
    kind: item[1],
    priceCny: Number(item[2]),
    annualQty: Number(item[3]),
    note: item[4] ?? "",
  }));
  const poolRows = await query(
    `SELECT pool_key, label, hard_pity, featured_rate, pieces FROM published_pools WHERE game_slug = ${sqlValue(slug)} ORDER BY sort_order`,
  );
  const pools: PublishedPool[] = poolRows.map((item) => ({
    key: item[0],
    label: item[1],
    hardPity: Number(item[2]),
    featuredRate: Math.round(Number(item[3]) * 1000) / 10,
    pieces: Number(item[4]),
  }));
  const shopCny = goodsAnnual(goods);
  const covered = Math.min(100, Math.round((row.monthlyPulls / row.annualPulls) * 100));
  const gapPulls = Math.max(0, row.annualPulls - row.monthlyPulls);
  const gapCny = Math.max(0, row.annualCny - Math.round(row.monthlyPulls * (row.annualCny / row.annualPulls)));
  const bars = [
    { label: "月卡一年", value: 360 },
    { label: "只追一组", value: row.oneCny },
    { label: "全年跟满", value: row.annualCny },
    { label: "衣装家具", value: shopCny },
  ];
  const peak = Math.max(row.annualCny, shopCny, 1);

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
      <section className="efile-goods">
        <h2>/卡池旁边还在卖</h2>
        <p>这些是商店公示价，和抽卡分开算。一年买几次写在备注里，是预算假设。</p>
        <ul>
          {goods.map((item) => (
            <li key={item.name}>
              <span>{kindLabel[item.kind] ?? item.kind}</span>
              <strong>{item.name}</strong>
              <em>{item.priceCny > 0 ? `${money(item.priceCny)} × ${item.annualQty} = ${money(item.priceCny * item.annualQty)}` : "不折人民币"}</em>
              <small>{item.note}</small>
            </li>
          ))}
        </ul>
      </section>
      <EnterpriseCompare units={row.units} yuanPerPull={row.annualPulls ? row.annualCny / row.annualPulls : 0} pools={pools} />
    </main>
  );
}
