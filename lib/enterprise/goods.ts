export type ExtraGood = {
  id: string;
  game: string;
  name: string;
  kind: "outfit" | "accessory" | "furniture" | "pack";
  priceCny: number;
  annualQty: number;
  note: string;
};

// 人民币能对上公示的才写金额。对不上的记 0，备注里留原始标价。
// 一年买几次是预算假设，不是官方规定每期都上新。
export const extraGoods: ExtraGood[] = [
  {
    id: "genshin-skin5",
    game: "genshin",
    name: "五星衣装",
    kind: "outfit",
    priceCny: 248,
    annualQty: 4,
    note: "公示 2480 创世结晶。按充值标价 1 元=10 结晶，不含赠送。一年按买 4 套估",
  },
  {
    id: "genshin-skin4",
    game: "genshin",
    name: "四星衣装",
    kind: "outfit",
    priceCny: 168,
    annualQty: 4,
    note: "公示原价 1680 创世结晶，例如茜特菈莉衣装折扣结束后的标价。一年按买 4 套估",
  },
  {
    id: "hsr-skin",
    game: "hsr",
    name: "角色时装（古老梦华）",
    kind: "outfit",
    priceCny: 168,
    annualQty: 8,
    note: "公示原价 1680 古老梦华，按 1 元=10 点换算。一年按 8 个版本各一套估",
  },
  {
    id: "hsr-skin-jade",
    game: "hsr",
    name: "星琼标价时装",
    kind: "outfit",
    priceCny: 263,
    annualQty: 2,
    note: "例如月待花时公示原价星琼 3280，按 648 元档 8080 星琼换算。一年按 2 套估",
  },
  {
    id: "zzz-skin",
    game: "zzz",
    name: "代理人时装",
    kind: "outfit",
    priceCny: 168,
    annualQty: 8,
    note: "公示原价 1680 菲林底片，按 1 元=10 点换算。一年按 8 个版本各一套估",
  },
  {
    id: "zzz-skin-low",
    game: "zzz",
    name: "较低档时装",
    kind: "outfit",
    priceCny: 98,
    annualQty: 4,
    note: "公示 980 菲林底片，例如潘引壶时装。一年按买 4 套估",
  },
  {
    id: "lads-couple",
    game: "lads",
    name: "情侣服饰礼盒",
    kind: "pack",
    priceCny: 36,
    annualQty: 12,
    note: "2026-11-25 公告原价 36 元/组。一年按 12 组估，不是官方次数",
  },
  {
    id: "lads-head",
    game: "lads",
    name: "头饰",
    kind: "accessory",
    priceCny: 5,
    annualQty: 12,
    note: "商城常见标价 60 钻。按本项目 648 元档换算约 5 元，不是官方人民币标价",
  },
  {
    id: "lads-battle-skin",
    game: "lads",
    name: "战斗装扮",
    kind: "outfit",
    priceCny: 0,
    annualQty: 1,
    note: "公示晶钻 490。晶钻和钻石不是同一种货币，这里不折人民币",
  },
  {
    id: "nikki-hat",
    game: "nikki",
    name: "商城帽子与肤绘",
    kind: "accessory",
    priceCny: 30,
    annualQty: 8,
    note: "2.4 商城单买公示约 30 元。一年按 8 个版本各一档估",
  },
  {
    id: "nikki-held",
    game: "nikki",
    name: "商城手持与动作",
    kind: "accessory",
    priceCny: 12,
    annualQty: 8,
    note: "2.4 商城单买公示约 12 元。一年按 8 个版本各一档估",
  },
  {
    id: "nikki-furniture",
    game: "nikki",
    name: "构想契约家具",
    kind: "furniture",
    priceCny: 0,
    annualQty: 1,
    note: "公示 680 无垠星石。当期乐园基石做满会全额返还，预算按净支出 0",
  },
];

export function goodsAnnual(rows: Array<Pick<ExtraGood, "priceCny" | "annualQty">>) {
  return rows.reduce((sum, row) => sum + row.priceCny * row.annualQty, 0);
}
