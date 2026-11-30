"use client";

import { useState } from "react";

function money(value: number) {
  const sign = value < 0 ? "-" : "";
  return `${sign}¥${Math.abs(value).toLocaleString("zh-CN")}`;
}

export type PublishedPool = {
  key: string;
  label: string;
  hardPity: number;
  featuredRate: number;
  pieces: number;
};

function worstOf(pool: PublishedPool) {
  const pity = Math.max(1, Math.round(pool.hardPity));
  const rate = Math.min(100, Math.max(1, pool.featuredRate));
  const passes = rate >= 100 ? 1 : 2;
  return pity * passes * pool.pieces;
}

export function EnterpriseCompare({
  units,
  yuanPerPull,
  pools,
}: {
  units: number;
  yuanPerPull: number;
  pools: PublishedPool[];
}) {
  const [draft, setDraft] = useState(pools);
  const currentPulls = pools.reduce((sum, pool) => sum + worstOf(pool), 0) * units;
  const nextPulls = draft.reduce((sum, pool) => sum + worstOf(pool), 0) * units;
  const currentCny = Math.round(currentPulls * yuanPerPull);
  const nextCny = Math.round(nextPulls * yuanPerPull);

  function patch(index: number, field: "hardPity" | "featuredRate", value: number) {
    setDraft((rows) => rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  return (
    <section className="efile-compare">
      <h2>/公示参数改完以后</h2>
      <p>左边是现在公示的硬保底和出货占比。改右边的数，只看最坏账单差多少。出货占比不到 100% 时，最坏仍按歪一次再保底。改成 100%，最坏就只剩一个硬保底。</p>
      <p>真要改规则，得把新概率公开出来。这里不算怎么藏。</p>
      <div className="efile-pools">
        {draft.map((pool, index) => (
          <label key={pool.key}>
            <span>{pool.label}</span>
            <span>硬保底 <input type="number" min={1} max={300} value={pool.hardPity} onChange={(event) => patch(index, "hardPity", Number(event.target.value))} /></span>
            <span>出货占比 % <input type="number" min={1} max={100} step={0.1} value={pool.featuredRate} onChange={(event) => patch(index, "featuredRate", Number(event.target.value))} /></span>
          </label>
        ))}
      </div>
      <div className="efile-delta">
        <span>现行 {money(currentCny)}</span>
        <span>改完 {money(nextCny)}</span>
        <strong>{nextCny === currentCny ? "没有差" : `差 ${money(nextCny - currentCny)}`}</strong>
      </div>
    </section>
  );
}
