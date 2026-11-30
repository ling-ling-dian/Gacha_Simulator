"use client";

import { useEffect, useMemo, useState } from "react";
import type { GameDef } from "@/lib/catalog";
import { solve, type PoolState } from "@/lib/calc/engine";

type Target = { on: boolean; owned: number; want: number };
type PoolForm = PoolState & { ownedPieces: number; nikkiMode: "set" | "piece"; blessing: boolean };

const emptyPool = (): PoolForm => ({
  pity: 0,
  guaranteed: false,
  lossCycles: 0,
  ownedPieces: 0,
  nikkiMode: "set",
  blessing: true,
});

export function Calculator({ game, persist = false }: { game: GameDef; persist?: boolean }) {
  const [targets, setTargets] = useState<Record<string, Target>>(() => {
    const initial: Record<string, Target> = {};
    game.items.forEach((entry, index) => {
      initial[entry.id] = { on: index === 0, owned: 0, want: 1 };
    });
    return initial;
  });
  const [pools, setPools] = useState<Record<string, PoolForm>>(() =>
    Object.fromEntries(game.pools.map((pool) => [pool.key, emptyPool()])),
  );
  const [inventoryPulls, setInventoryPulls] = useState(0);
  const [bonusPulls, setBonusPulls] = useState(0);
  const [useDoubles, setUseDoubles] = useState(true);
  const [includeMonthly, setIncludeMonthly] = useState(true);
  const [includeBundles, setIncludeBundles] = useState(true);
  const [usedDoubleIds, setUsedDoubleIds] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!persist) return;
    fetch(`/api/progress/${game.slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const payload = data?.progress;
        if (!payload) return;
        if (payload.targets) setTargets(payload.targets);
        if (payload.pools) setPools(payload.pools);
        if (typeof payload.inventoryPulls === "number") setInventoryPulls(payload.inventoryPulls);
        if (typeof payload.bonusPulls === "number") setBonusPulls(payload.bonusPulls);
        if (Array.isArray(payload.usedDoubleIds)) setUsedDoubleIds(payload.usedDoubleIds);
      })
      .catch(() => undefined);
  }, [game.slug, persist]);

  const result = useMemo(() => {
    const requests = game.pools.map((pool) => {
      const form = pools[pool.key] ?? emptyPool();
      const copies = game.items
        .filter((entry) => entry.pool === pool.key && targets[entry.id]?.on)
        .reduce((sum, entry) => sum + Math.max(0, (targets[entry.id]?.want ?? 0) - (targets[entry.id]?.owned ?? 0)), 0);
      return {
        pool: pool.key,
        copies: pool.model === "nikki" && form.nikkiMode === "piece" ? (copies > 0 ? 1 : 0) : copies,
        state: form,
        ownedPieces: form.ownedPieces,
        nikkiMode: form.nikkiMode,
        blessing: form.blessing,
      };
    });
    return solve(game, requests, {
      useDoubles,
      usedDoubleIds,
      includeMonthly,
      includeBundles,
      inventoryPulls,
      bonusPulls,
    });
  }, [bonusPulls, game, includeBundles, includeMonthly, inventoryPulls, pools, targets, useDoubles, usedDoubleIds]);

  function patchTarget(id: string, patch: Partial<Target>) {
    setTargets((current) => ({ ...current, [id]: { ...current[id], ...patch } }));
  }

  function patchPool(key: string, patch: Partial<PoolForm>) {
    setPools((current) => ({ ...current, [key]: { ...current[key], ...patch } }));
  }

  function fill(mode: "max" | "one" | "clear") {
    setTargets((current) => {
      const next = { ...current };
      for (const entry of game.items) {
        if (mode === "clear") next[entry.id] = { ...next[entry.id], on: false, want: 0 };
        if (mode === "one") next[entry.id] = { ...next[entry.id], on: true, want: Math.max(1, next[entry.id].owned) };
        if (mode === "max") next[entry.id] = { ...next[entry.id], on: true, want: entry.maxCopies };
      }
      return next;
    });
  }

  async function save() {
    setMessage("");
    const res = await fetch(`/api/progress/${game.slug}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ targets, pools, inventoryPulls, bonusPulls, usedDoubleIds }),
    });
    setMessage(res.ok ? "进度已保存" : "没保存成。先登录，或者数据库还没起来。");
  }

  const doubles = game.packs.filter((pack) => pack.kind === "double");

  const nothingPicked = result.byPool.length === 0;

  return (
    <main className="desk">
      <section className="desk-pick">
        <div className="desk-head">
          <h1 style={{ color: game.accent }}>{game.name}</h1>
          <p>勾上你想要的。已有、想要按份数填，比如角色满命是 7。</p>
        </div>
        <div className="actions">
          <button className="ghost" onClick={() => fill("one")}>每个要 1 份</button>
          <button className="ghost" onClick={() => fill("max")}>全部拉满</button>
          <button className="ghost" onClick={() => fill("clear")}>清空</button>
        </div>
        <div className="pick-list">
          {game.items.map((entry) => (
            <label className={targets[entry.id]?.on ? "pick on" : "pick"} key={entry.id}>
              <input type="checkbox" checked={targets[entry.id]?.on ?? false} onChange={(e) => patchTarget(entry.id, { on: e.target.checked })} />
              <span className="pick-name">
                {entry.imageUrl ? <img className="thumb" src={entry.imageUrl} alt="" /> : null}
                {entry.name}
              </span>
              <input aria-label="已有" type="number" min={0} max={entry.maxCopies} value={targets[entry.id]?.owned ?? 0} onChange={(e) => patchTarget(entry.id, { owned: Number(e.target.value) })} />
              <input aria-label="想要" type="number" min={0} max={entry.maxCopies} value={targets[entry.id]?.want ?? 0} onChange={(e) => patchTarget(entry.id, { want: Number(e.target.value) })} />
            </label>
          ))}
        </div>
        <p className="muted pick-hint">左边数字是已经有的，右边是想要的。</p>
      </section>

      <section className="desk-work">
        <div className="answer" style={{ borderColor: game.accent }}>
          <div>
            <p className="answer-label">最坏还要抽</p>
            <p className="answer-num">{nothingPicked ? "—" : result.worstPulls}</p>
            <p className="muted">{nothingPicked ? "先在左边勾一个" : `运气正常大概 ${Math.round(result.expectedPulls)} 抽`}</p>
          </div>
          <div>
            <p className="answer-label">现在买要花</p>
            <p className="answer-num">¥{nothingPicked ? 0 : result.instant.costCny}</p>
            <p className="muted">{nothingPicked ? "还没选目标" : `手里的抽扣掉后，还要买 ${result.pullsToBuy} 抽`}</p>
          </div>
          <ul className="plan">
            {nothingPicked ? null : result.instant.lines.length === 0 ? <li>不用再花钱</li> : result.instant.lines.map((line) => (
              <li key={line.id}>{line.name} × {line.qty} · ¥{line.priceCny}</li>
            ))}
            {result.patient && !nothingPicked ? <li>如果肯等月卡领完：¥{result.patient.costCny}</li> : null}
          </ul>
          <div className="actions">
            {persist ? <button onClick={save}>保存到账号</button> : null}
            <span className="muted">{message || (persist ? "可以存进你的个人账号。" : "没登录，这页不算你的账号数据。")}</span>
          </div>
        </div>

        <div className="desk-status">
          {game.pools.map((pool) => {
            const form = pools[pool.key] ?? emptyPool();
            return (
              <div key={pool.key}>
                <h2>{pool.label}</h2>
                <label className="field">离上次出金过了多少抽
                  <input type="number" min={0} max={pool.hardPity - 1} value={form.pity} onChange={(e) => patchPool(pool.key, { pity: Number(e.target.value) })} />
                </label>
                <label className="checkline"><input type="checkbox" checked={form.guaranteed} onChange={(e) => patchPool(pool.key, { guaranteed: e.target.checked })} /> 上次歪了，下次必出</label>
                {pool.radianceAfterCycles ? (
                  <label className="field">已经连续歪了几次
                    <input type="number" min={0} max={pool.radianceAfterCycles} value={form.lossCycles} onChange={(e) => patchPool(pool.key, { lossCycles: Number(e.target.value) })} />
                  </label>
                ) : null}
                {pool.model === "nikki" ? (
                  <>
                    <label className="field">这套已经有几件
                      <input type="number" min={0} max={pool.setSize ?? 9} value={form.ownedPieces} onChange={(e) => patchPool(pool.key, { ownedPieces: Number(e.target.value) })} />
                    </label>
                    <label className="field">想要
                      <select value={form.nikkiMode} onChange={(e) => patchPool(pool.key, { nikkiMode: e.target.value as "set" | "piece" })}>
                        <option value="set">凑齐整套</option>
                        <option value="piece">只要其中一件</option>
                      </select>
                    </label>
                    <label className="checkline"><input type="checkbox" checked={form.blessing} onChange={(e) => patchPool(pool.key, { blessing: e.target.checked })} /> 还能用一次自选</label>
                  </>
                ) : null}
              </div>
            );
          })}
          <div>
            <h2>手里有多少</h2>
            <label className="field">还没花的抽
              <input type="number" min={0} value={inventoryPulls} onChange={(e) => setInventoryPulls(Number(e.target.value))} />
            </label>
            <label className="field">活动会白送的抽
              <input type="number" min={0} value={bonusPulls} onChange={(e) => setBonusPulls(Number(e.target.value))} />
            </label>
            <label className="checkline"><input type="checkbox" checked={useDoubles} onChange={(e) => setUseDoubles(e.target.checked)} /> 首充双倍还能用</label>
            <label className="checkline"><input type="checkbox" checked={includeMonthly} onChange={(e) => setIncludeMonthly(e.target.checked)} /> 顺便算一个月卡方案</label>
            <label className="checkline"><input type="checkbox" checked={includeBundles} onChange={(e) => setIncludeBundles(e.target.checked)} /> 把示例礼包也算进去</label>
          </div>
        </div>

        <details className="desk-more">
          <summary>哪些双倍档已经用过，以及计算说明</summary>
          <div className="checks">
            {doubles.map((pack) => (
              <label key={pack.id}>
                <input
                  type="checkbox"
                  checked={usedDoubleIds.includes(pack.id)}
                  onChange={(e) => setUsedDoubleIds((current) => e.target.checked ? [...current, pack.id] : current.filter((id) => id !== pack.id))}
                />
                {pack.name}已用过
              </label>
            ))}
          </div>
          <ul className="notes">
            {result.byPool.map((row) => (
              <li key={row.pool}>{row.label}：最坏 {row.worst} 抽，大概 {Math.round(row.expected)} 抽</li>
            ))}
            {result.notes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </details>
      </section>
    </main>
  );
}
