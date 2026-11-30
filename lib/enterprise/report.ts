import { getGame } from "@/lib/catalog";

export type SpendRow = {
  slug: string;
  name: string;
  accent: string;
  cadence: string;
  capLabel: string;
  formula: string;
  units: number;
  pullsEach: number;
  annualPulls: number;
  annualCny: number;
  oneCny: number;
  monthlyPulls: number;
};

const plans: Array<Omit<SpendRow, "annualPulls" | "annualCny" | "oneCny" | "monthlyPulls">> = [
  {
    slug: "genshin",
    name: "原神",
    accent: "#e0a45a",
    cadence: "版本中位 42 天，一年按 8 个版本、16 个半版本。每个半版本追 1 个角色和 1 把武器。",
    capLabel: "16 组角色+武器",
    formula: "16 个半版本 ×（角色 180 抽 + 武器 160 抽）",
    units: 16,
    pullsEach: 180 + 160,
  },
  {
    slug: "hsr",
    name: "星穹铁道",
    accent: "#7eb6ff",
    cadence: "版本中位 42 天。同期常有多张卡，这里只按每个半版本追 1 个角色和 1 张光锥。",
    capLabel: "16 组角色+光锥",
    formula: "16 个半版本 ×（角色 180 抽 + 光锥 160 抽）",
    units: 16,
    pullsEach: 180 + 160,
  },
  {
    slug: "zzz",
    name: "绝区零",
    accent: "#ff8a3d",
    cadence: "版本中位 42 天，波动比原神大。预算按每个半版本 1 个代理人和 1 把音擎。",
    capLabel: "16 组代理人+音擎",
    formula: "16 个半版本 ×（代理人 180 抽 + 音擎 160 抽）",
    units: 16,
    pullsEach: 180 + 160,
  },
  {
    slug: "lads",
    name: "恋与深空",
    accent: "#ff8d6b",
    cadence: "2025 年限定许愿间隔中位约 10 天，全年约 33 个。报表按你定的 36 套上限，每套按 1 张思念的最坏 140 抽。",
    capLabel: "36 套上限",
    formula: "36 套 × 1 张思念的最坏 140 抽",
    units: 36,
    pullsEach: 140,
  },
  {
    slug: "nikki",
    name: "无限暖暖",
    accent: "#ff6fae",
    cadence: "五星池常见约两周一套。一年按 26 套，每套按集齐 9 件的最坏 180 抽。这是预算口径，不是官方上限。",
    capLabel: "26 套",
    formula: "26 套 × 集齐 9 件的最坏 180 抽",
    units: 26,
    pullsEach: 180,
  },
];

function yuanPerPull(slug: string) {
  const game = getGame(slug);
  if (!game) return 0;
  const pack = game.packs.find((item) => item.kind === "topup" && item.name.startsWith("648"));
  if (!pack) return 0;
  return pack.priceCny / (pack.crystals / game.currencyPerPull);
}

function monthlyPulls(slug: string) {
  const game = getGame(slug);
  if (!game) return 0;
  return Math.floor((3000 * 12) / game.currencyPerPull);
}

export function spendReport(): SpendRow[] {
  return plans.map((plan) => {
    const rate = yuanPerPull(plan.slug);
    const annualPulls = plan.units * plan.pullsEach;
    return {
      ...plan,
      annualPulls,
      annualCny: Math.round(annualPulls * rate),
      oneCny: Math.round(plan.pullsEach * rate),
      monthlyPulls: monthlyPulls(plan.slug),
    };
  });
}

export function spendRow(slug: string) {
  return spendReport().find((row) => row.slug === slug);
}

export function money(value: number) {
  return `¥${value.toLocaleString("zh-CN")}`;
}
