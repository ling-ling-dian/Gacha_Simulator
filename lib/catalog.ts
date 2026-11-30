export type GameSlug = "genshin" | "hsr" | "zzz" | "lads" | "nikki";

export type PackKind = "double" | "topup" | "monthly" | "bundle";

export type ShopPack = {
  id: string;
  name: string;
  priceCny: number;
  crystals: number;
  kind: PackKind;
  maxQty: number;
  note?: string;
};

export type PoolDef = {
  key: string;
  label: string;
  hardPity: number;
  /** 非保底时，这一发五星是「指定目标」的概率 */
  featuredRate: number;
  /** 含保底的五星综合概率，用来估算期望 */
  consolidatedFiveRate: number;
  /** 连续几次「歪了再大保底」后，下一次小保底必中。原神捕获明光为 3 */
  radianceAfterCycles?: number;
  model: "rateup" | "nikki";
  setSize?: number;
  unit: string;
};

export type ItemDef = {
  id: string;
  name: string;
  kind: string;
  rarity: number;
  pool: string;
  maxCopies: number;
  imageUrl?: string | null;
  /** current = 这一期就能抽；own_banner = 只有自己的卡池才有 */
  availability?: "current" | "own_banner";
};

export type GameDef = {
  slug: GameSlug;
  name: string;
  accent: string;
  /** 首页竖条立绘。文件放 public/covers/ */
  coverUrl: string;
  bgArtUrl: string | null;
  currencyName: string;
  currencyPerPull: number;
  pools: PoolDef[];
  packs: ShopPack[];
  items: ItemDef[];
  notes: string[];
};

function item(
  id: string,
  name: string,
  pool: string,
  maxCopies: number,
  kind = "character",
): ItemDef {
  return { id, name, kind, rarity: 5, pool, maxCopies, imageUrl: null, availability: "own_banner" };
}

function mihoyoPacks(prefix: string, monthlyName: string, perPull: number): ShopPack[] {
  const doubles: Array<[string, number, number, number]> = [
    ["6 元首充双倍", 6, 120, 1],
    ["30 元首充双倍", 30, 630, 1],
    ["98 元首充双倍", 98, 2070, 1],
    ["198 元首充双倍", 198, 4220, 1],
    ["328 元首充双倍", 328, 7160, 1],
    ["648 元首充双倍", 648, 14560, 1],
  ];
  const topups: Array<[string, number, number]> = [
    ["6 元直充", 6, 60],
    ["30 元直充", 30, 330],
    ["98 元直充", 98, 1090],
    ["198 元直充", 198, 2240],
    ["328 元直充", 328, 3880],
    ["648 元直充", 648, 8080],
  ];
  return [
    ...doubles.map(([name, price, crystals], i) => ({
      id: `${prefix}-d${i}`,
      name,
      priceCny: price,
      crystals,
      kind: "double" as const,
      maxQty: 1,
      note: "双倍只算基础档，赠送部分按国服商店常见规则加在外面",
    })),
    ...topups.map(([name, price, crystals], i) => ({
      id: `${prefix}-t${i}`,
      name,
      priceCny: price,
      crystals,
      kind: "topup" as const,
      maxQty: 999,
    })),
    {
      id: `${prefix}-month`,
      name: monthlyName,
      priceCny: 30,
      crystals: 3000,
      kind: "monthly",
      maxQty: 36,
      note: "30 天每天登录才拿齐，不是立刻到账",
    },
    {
      id: `${prefix}-bundle`,
      name: "版本礼包（示例，10 抽）",
      priceCny: 68,
      crystals: perPull * 10,
      kind: "bundle",
      maxQty: 1,
      note: "占位示例。当期密约、累充礼包价格以商店为准，可在数据里替换",
    },
  ];
}

export const games: GameDef[] = [
  {
    slug: "genshin",
    name: "原神",
    accent: "#e0a45a",
    coverUrl: "/covers/genshin.jpg",
    bgArtUrl: null,
    currencyName: "原石",
    currencyPerPull: 160,
    pools: [
      {
        key: "character",
        label: "角色活动祈愿",
        hardPity: 90,
        featuredRate: 0.5,
        consolidatedFiveRate: 0.016,
        radianceAfterCycles: 3,
        model: "rateup",
        unit: "个角色",
      },
      {
        key: "weapon",
        label: "神铸赋形",
        hardPity: 80,
        featuredRate: 0.375,
        consolidatedFiveRate: 0.0185,
        model: "rateup",
        unit: "把武器",
      },
    ],
    packs: mihoyoPacks("genshin", "空月祝福", 160),
    items: [
      ...[
        "温迪", "可莉", "达达利亚", "钟离", "甘雨", "魈", "胡桃", "枫原万叶", "神里绫华", "宵宫",
        "雷电将军", "珊瑚宫心海", "申鹤", "八重神子", "神里绫人", "夜兰", "荒泷一斗", "赛诺", "妮露", "纳西妲",
        "流浪者", "艾尔海森", "白术", "林尼", "那维莱特", "莱欧斯利", "芙宁娜", "娜维娅", "闲云", "千织",
        "阿蕾奇诺", "克洛琳德", "希格雯", "艾梅莉埃", "玛拉妮", "基尼奇", "希诺宁", "恰斯卡", "玛薇卡", "茜特菈莉",
        "梦见月瑞希", "瓦雷莎", "爱可菲", "丝柯克", "伊涅芙", "菈乌玛", "菲林斯", "奈芙尔", "杜林", "哥伦比娅",
        "兹白", "法尔伽", "莉奈娅", "尼可", "洛恩", "桑多涅", "奥黛塔", "薇斯纳", "沃雅妮莎", "米提亚",
      ].map((name) => item(`genshin-c-${name}`, name, "character", 7)),
      ...[
        "温迪", "可莉", "达达利亚", "钟离", "甘雨", "魈", "胡桃", "枫原万叶", "神里绫华", "宵宫",
        "雷电将军", "珊瑚宫心海", "申鹤", "八重神子", "神里绫人", "夜兰", "荒泷一斗", "赛诺", "妮露", "纳西妲",
        "流浪者", "艾尔海森", "白术", "林尼", "那维莱特", "莱欧斯利", "芙宁娜", "娜维娅", "闲云", "千织",
        "阿蕾奇诺", "克洛琳德", "希格雯", "艾梅莉埃", "玛拉妮", "基尼奇", "希诺宁", "恰斯卡", "玛薇卡", "茜特菈莉",
        "梦见月瑞希", "瓦雷莎", "爱可菲", "丝柯克", "伊涅芙", "菈乌玛", "菲林斯", "奈芙尔", "杜林", "哥伦比娅",
        "兹白", "法尔伽", "莉奈娅", "尼可", "洛恩", "桑多涅", "奥黛塔", "薇斯纳", "沃雅妮莎", "米提亚",
      ].map((name) => item(`genshin-w-${name}`, `${name}专武`, "weapon", 5, "weapon")),
    ],
    notes: [
      "角色池 90 抽硬保底，小保底 50%。歪了下一发五星必是 UP。5.0 起捕获明光：连续 3 次「歪了再靠大保底出 UP」后，下一次小保底必中。",
      "武器池 80 抽。定轨命定值满 1 点后，下一把五星是指定武器。命定值不跨武器池继承，抽数保底继承。",
      "最坏按硬保底、且捕获明光只算必触发的那次。期望按综合概率估算，不是官方逐抽公式。",
      "满命按 7 份（0 命到 6 命），武器精炼满按 5 份。",
    ],
  },
  {
    slug: "hsr",
    name: "崩坏：星穹铁道",
    accent: "#7eb6ff",
    coverUrl: "/covers/hsr.jpg",
    bgArtUrl: null,
    currencyName: "星琼",
    currencyPerPull: 160,
    pools: [
      {
        key: "character",
        label: "角色活动跃迁",
        hardPity: 90,
        featuredRate: 0.5,
        consolidatedFiveRate: 0.016,
        model: "rateup",
        unit: "个角色",
      },
      {
        key: "lightcone",
        label: "光锥活动跃迁",
        hardPity: 80,
        featuredRate: 0.75,
        consolidatedFiveRate: 0.018,
        model: "rateup",
        unit: "张光锥",
      },
    ],
    packs: mihoyoPacks("hsr", "列车补给凭证", 160),
    items: [
      ...[
        "希儿", "景元", "银狼", "罗刹", "刃", "卡芙卡", "丹恒·饮月", "符玄", "镜流", "托帕", "藿藿", "银枝",
        "阮梅", "真理医生", "黑天鹅", "花火", "黄泉", "砂金", "知更鸟", "波提欧", "流萤", "翡翠", "云璃", "椒丘",
        "飞霄", "灵砂", "乱破", "星期日", "忘归人", "大黑塔", "阿格莱雅", "缇宝", "万敌", "遐蝶", "那刻夏", "风堇",
        "赛飞儿", "白厄", "Saber", "Archer", "海瑟音", "刻律德菈", "长夜月", "丹恒·腾荒", "昔涟", "大丽花",
        "爻光", "火花", "银狼LV.999", "绯英", "千冶·刃", "姬子·启行", "远坂凛", "吉尔伽美什", "知更鸟·晴歌",
        "砂金·戏浪", "真珠", "星神★阿哈",
      ].map((name) => item(`hsr-c-${name}`, name, "character", 7)),
      ...[
        "希儿", "景元", "银狼", "罗刹", "刃", "卡芙卡", "丹恒·饮月", "符玄", "镜流", "托帕", "藿藿", "银枝",
        "阮梅", "真理医生", "黑天鹅", "花火", "黄泉", "砂金", "知更鸟", "波提欧", "流萤", "翡翠", "云璃", "椒丘",
        "飞霄", "灵砂", "乱破", "星期日", "忘归人", "大黑塔", "阿格莱雅", "缇宝", "万敌", "遐蝶", "那刻夏", "风堇",
        "赛飞儿", "白厄", "Saber", "Archer", "海瑟音", "刻律德菈", "长夜月", "丹恒·腾荒", "昔涟", "大丽花",
        "爻光", "火花", "银狼LV.999", "绯英", "千冶·刃", "姬子·启行", "远坂凛", "吉尔伽美什", "知更鸟·晴歌",
        "砂金·戏浪", "真珠", "星神★阿哈",
      ].map((name) => item(`hsr-lc-${name}`, `${name}专属光锥`, "lightcone", 5, "light_cone")),
    ],
    notes: [
      "角色 90 / 50%，最坏 180 出 1 个 UP。光锥 80 / 75%，歪了下一发必是 UP，最坏 160。",
      "没有原神那种捕获明光。满星魂按 7 份，光锥叠影满按 5 份。",
      "星琼 160 一点抽。小月卡 30 元合计约 3000 星琼，分 30 天领取。",
    ],
  },
  {
    slug: "zzz",
    name: "绝区零",
    accent: "#ff8a3d",
    coverUrl: "/covers/zzz.jpg",
    bgArtUrl: null,
    currencyName: "菲林",
    currencyPerPull: 160,
    pools: [
      {
        key: "agent",
        label: "独家频段",
        hardPity: 90,
        featuredRate: 0.5,
        consolidatedFiveRate: 0.016,
        model: "rateup",
        unit: "个代理人",
      },
      {
        key: "wengine",
        label: "音擎频段",
        hardPity: 80,
        featuredRate: 0.75,
        consolidatedFiveRate: 0.018,
        model: "rateup",
        unit: "把音擎",
      },
    ],
    packs: mihoyoPacks("zzz", "绳网会员", 160),
    items: [
      ...[
        "艾莲", "朱鸢", "青衣", "简", "柏妮思", "星见雅", "凯撒", "莱特", "月城柳", "耀嘉音", "扳机", "薇薇安",
        "仪玄", "雨果", "橘福福", "柚叶", "爱丽丝", "席德", "伊德海莉", "卢西娅", "奥菲丝", "琉音", "般岳", "照",
        "叶瞬光", "千夏", "爱芮", "南宫羽", "希希芙", "普罗米娅", "星徽·比利", "零号·安比", "伊芙琳", "悠真",
        "佩洛伊斯", "维琳娜", "诺姆", "蕾米埃尔", "希格莉德", "克拉蕾", "洛克茜", "菲欧妮", "赛维里安",
      ].map((name) => item(`zzz-c-${name}`, name, "agent", 7)),
      ...[
        "艾莲", "朱鸢", "青衣", "简", "柏妮思", "星见雅", "凯撒", "莱特", "月城柳", "耀嘉音", "扳机", "薇薇安",
        "仪玄", "雨果", "橘福福", "柚叶", "爱丽丝", "席德", "伊德海莉", "卢西娅", "奥菲丝", "琉音", "般岳", "照",
        "叶瞬光", "千夏", "爱芮", "南宫羽", "希希芙", "普罗米娅", "星徽·比利", "零号·安比", "伊芙琳", "悠真",
        "佩洛伊斯", "维琳娜", "诺姆", "蕾米埃尔", "希格莉德", "克拉蕾", "洛克茜", "菲欧妮", "赛维里安",
      ].map((name) => item(`zzz-w-${name}`, `${name}专属音擎`, "wengine", 5, "wengine")),
    ],
    notes: [
      "独家频段 90 / 50%，音擎 80 / 75%，规则和星铁同型。满特写按 7 份估算。",
      "独家重映的「本期第一个 S 必中」请把进度勾成「下一发必出目标」。",
      "邦布池不进主计算器。",
    ],
  },
  {
    slug: "lads",
    name: "恋与深空",
    accent: "#ff8d6b",
    coverUrl: "/covers/lads.jpg",
    bgArtUrl: null,
    currencyName: "钻石",
    currencyPerPull: 150,
    pools: [
      {
        key: "solo",
        label: "单人限定许愿",
        hardPity: 70,
        featuredRate: 0.5,
        consolidatedFiveRate: 0.02,
        model: "rateup",
        unit: "张思念",
      },
      {
        key: "multi",
        label: "多人限定（定向）",
        hardPity: 70,
        featuredRate: 0.25,
        consolidatedFiveRate: 0.02,
        model: "rateup",
        unit: "张思念",
      },
    ],
    packs: mihoyoPacks("lads", "深空月卡（估算）", 150),
    items: [
      ...[
        ["沈星回", "谬误程式"], ["黎深", "旧我之墟"], ["祁煜", "溺途共缚"], ["秦彻", "悖序牵引"], ["夏以昼", "构梦协议"],
        ["沈星回", "越夜携心"], ["黎深", "曙色将倾"], ["祁煜", "彼日如恒"], ["秦彻", "别幕终曲"], ["夏以昼", "触而可及"],
        ["沈星回", "问剑观花"], ["黎深", "飞鸢坠春"], ["祁煜", "锦夜琢心"], ["秦彻", "千灯共我"], ["夏以昼", "晴昼当归"],
        ["沈星回", "洄光颂"], ["黎深", "辰寰律"], ["祁煜", "宴神曲"], ["秦彻", "混沌纪"], ["夏以昼", "浴冕歌"],
        ["沈星回", "执迷俘惑"], ["黎深", "长日留痕"], ["祁煜", "纵我沉沦"], ["秦彻", "失落绿洲"],
        ["沈星回", "茸毛攻势"], ["黎深", "耳尖沉溺"], ["祁煜", "摇尾时刻"], ["秦彻", "猫德守则"],
      ].map(([who, card]) => item(`lads-multi-${who}-${card}`, `${who}·${card}`, "multi", 3, "memory")),
      ...[
        ["祁煜", "馥夜轻漾"], ["黎深", "窃窃私吻"], ["黎深", "尘嚣起时"], ["黎深", "神谕圣咏"],
        ["秦彻", "爱猫及喵"], ["秦彻", "猩红席卷"], ["秦彻", "不设防禁区"], ["祁煜", "长思入画"],
        ["夏以昼", "沉冥幽眷"], ["夏以昼", "沉冥相遥"], ["夏以昼", "万里皆予你"], ["夏以昼", "无可逃逸夜"],
      ].map(([who, card]) => item(`lads-solo-${who}-${card}`, `${who}·${card}`, "solo", 3, "memory")),
    ],
    notes: [
      "五星硬保底 70。第 61 抽起概率上升，期望用综合概率估算。",
      "单人池 UP 占五星 50%，歪了下一张五星必是 UP，最坏 140。",
      "多人池定向：第一张五星不是定向目标时，下一张必是。最坏同样 140。定向不跨期保留。",
      "日冕活动常有累计 150 抽出自选，能把「两张套装」压到 150。这里默认不算这条活动福利，你可以在「额外抽数」里手动扣掉。",
      "钻石档位按米哈游同型估算，1 抽 = 150 钻。和实机商店不一致时，以商店为准改种子数据。",
    ],
  },
  {
    slug: "nikki",
    name: "无限暖暖",
    accent: "#ff6fae",
    coverUrl: "/covers/nikki.jpg",
    bgArtUrl: null,
    currencyName: "钻石",
    currencyPerPull: 120,
    pools: [
      {
        key: "outfit",
        label: "五星限定共鸣",
        hardPity: 20,
        featuredRate: 1,
        consolidatedFiveRate: 0.0606,
        model: "nikki",
        setSize: 9,
        unit: "套",
      },
    ],
    packs: mihoyoPacks("nikki", "月卡（估算）", 120),
    items: [
      ...[
        "若见沐光之窗", "于此重见繁星", "花影心期", "心光破晓时", "白夜长旋舞", "黎明无声",
        "栖骨生花", "渡者无归", "她是不驯火", "予梦心时", "九色亦尘心", "万相渡浮生", "森之涟", "生于无瑕", "隐于祷音",
        "无名亦无我", "如雨坠，如花开", "咏叙的旧梦", "缘缘长相念", "龙隐云墨间", "落入泪之潮", "花漾梦萦",
        "仙踪绮遇", "蝶屿风袭", "雪境长歌", "炽羽不渝", "绯夜狂想录", "古典乐章", "缀夜希光", "绽响黎明前", "翩翩愿飞去",
      ].map((name) => item(`nikki-set-${name}`, name, "outfit", 2, "outfit_set")),
    ],
    notes: [
      "五星部件最多 20 抽一件。集齐前保新，不重复。按 9 件套估，最坏 180 抽。有的套是 10 件。",
      "海风的祝颂：每期 1 次，前 5 个五星里必出你选的那一件。只影响「要某一件」，不影响「整套还要凑齐几件」。",
      "复刻继承该池历史抽数，不继承别的池。集齐后再抽重复件不再保新，第二套按再抽 180 估算，实际可能更亏。",
      "1 抽 = 120 钻是估算，不是官方确认值。暖暖商店档位也先按常见直充结构占位。",
    ],
  },
];

export function sheetUrl(slug: GameSlug) {
  const index = { genshin: 1, hsr: 2, zzz: 3, lads: 4, nikki: 5 }[slug];
  return `/covers/${index}.jpg`;
}

export function getGame(slug: string): GameDef | undefined {
  return games.find((g) => g.slug === slug);
}
