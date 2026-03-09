/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum RiskLevel {
  LOW = "低風險承受度",
  BELOW_AVERAGE = "低於平均",
  AVERAGE = "平均/穩健",
  ABOVE_AVERAGE = "高於平均",
  HIGH = "高風險承受度",
}

export interface Question {
  id: string;
  text: string;
  options: {
    label: string;
    score: number;
  }[];
}

export const QUESTIONS: Question[] = [
  {
    id: "Q1",
    text: "一般而言，你的好朋友會如何形容你的冒險程度？",
    options: [
      { label: "(a) 真正的賭徒", score: 4 },
      { label: "(b) 做足研究後願意承擔風險", score: 3 },
      { label: "(c) 謹慎", score: 2 },
      { label: "(d) 真正的風險規避者", score: 1 },
    ],
  },
  {
    id: "Q2",
    text: "你在電視遊戲節目中，可以選擇以下一項，你會選？",
    options: [
      { label: "(a) 現金 3萬元新台幣", score: 1 },
      { label: "(b) 50% 機會贏得 15萬新台幣", score: 2 },
      { label: "(c) 25% 機會贏得 30萬新台幣", score: 3 },
      { label: "(d) 5% 機會贏得 300萬新台幣", score: 4 },
    ],
  },
  {
    id: "Q3",
    text: "你剛存夠錢準備去度假，出發前三週你失業了，你會：",
    options: [
      { label: "(a) 取消度假", score: 1 },
      { label: "(b) 改去一個非常平價的度假", score: 2 },
      { label: "(c) 按原計劃進行，認為自己需要時間準備找工作", score: 3 },
      { label: "(d) 升級為豪華度假，因為這可能是最後一次頭等艙機會", score: 4 },
    ],
  },
  {
    id: "Q5",
    text: "如果你意外收到 60 萬元新台幣用於投資，你會怎麼做？",
    options: [
      { label: "(a) 存入銀行、貨幣市場帳戶或定存 (CD)", score: 1 },
      { label: "(b) 投資於高品質債券或債券型基金", score: 2 },
      { label: "(c) 投資於股票或股票型基金", score: 3 },
    ],
  },
  {
    id: "Q6",
    text: "就經驗而言，你對投資股票或股票型基金感到多自在？",
    options: [
      { label: "(a) 一點也不自在", score: 1 },
      { label: "(b) 還算自在", score: 2 },
      { label: "(c) 非常自在", score: 3 },
    ],
  },
  {
    id: "Q8",
    text: "當你想到「風險」這個詞，腦海中第一個浮現的詞是？",
    options: [
      { label: "(a) 損失 (Loss)", score: 1 },
      { label: "(b) 不確定性 (Uncertainty)", score: 2 },
      { label: "(c) 機會 (Opportunity)", score: 3 },
      { label: "(d) 刺激 (Thrill)", score: 4 },
    ],
  },
  {
    id: "Q12",
    text: "專家預測硬資產（金銀、房產）將漲價，債券將跌，你目前資產多在政府債券，你會：",
    options: [
      { label: "(a) 繼續持有債券", score: 1 },
      { label: "(b) 賣掉一半債券，轉入貨幣帳戶，另一半轉入硬資產", score: 2 },
      { label: "(c) 賣掉全部債券轉入硬資產", score: 3 },
      { label: "(d) 賣掉全部轉入硬資產，並借錢買入更多", score: 4 },
    ],
  },
  {
    id: "Q14",
    text: "以下四種投資的最好與最壞情況，你最偏好哪一個？",
    options: [
      { label: "(a) 最好賺 6千元；最壞不賺不賠", score: 1 },
      { label: "(b) 最好賺 2萬4千元；最壞賠 6千元", score: 2 },
      { label: "(c) 最好賺 7萬8千元；最壞賠 2萬4千元", score: 3 },
      { label: "(d) 最好賺 14萬4千元；最壞賠 7萬2千元", score: 4 },
    ],
  },
  {
    id: "Q16",
    text: "二選一：",
    options: [
      { label: "(a) 確定獲得 1萬5千元新台幣", score: 1 },
      { label: "(b) 50% 機會得到 3萬元新台幣，50% 得到 0元", score: 3 },
    ],
  },
  {
    id: "Q17",
    text: "二選一：",
    options: [
      { label: "(a) 確定損失 1萬5千元新台幣", score: 1 },
      { label: "(b) 50% 機會損失 3萬元新台幣，50% 機會損失0元", score: 3 },
    ],
  },
  {
    id: "Q18",
    text: "假設親戚留給你 300 萬元新台幣遺產，規定必須全額投資於以下一項，你會選？",
    options: [
      { label: "(a) 儲蓄帳戶或貨幣市場基金", score: 1 },
      { label: "(b) 持有股票與債券的平衡型基金", score: 2 },
      { label: "(c) 包含 15 支普通股的投資組合", score: 3 },
      { label: "(d) 黃金、白銀或石油等商品", score: 4 },
    ],
  },
  {
    id: "Q19",
    text: "如果你有 60 萬元新台幣可投資，以下哪種組合最吸引你？",
    options: [
      { label: "(a) 60%低風險、30%中風險、10%高風險", score: 1 },
      { label: "(b) 30%低風險、40%中風險、30%高風險", score: 2 },
      { label: "(c) 10%低風險、40%中風險、50%高風險", score: 3 },
    ],
  },
  {
    id: "Q20",
    text: "鄰居邀請你投資黃金開採項目，成功有 50-100 倍回報，失敗則全賠，成功率約 20%，你會投：",
    options: [
      { label: "(a) 一毛都不投", score: 1 },
      { label: "(b) 一個月的月收入", score: 2 },
      { label: "(c) 三個月的月收入", score: 3 },
      { label: "(d) 六個月的月收入", score: 4 },
    ],
  },
];

export const getRiskLevel = (score: number): { level: RiskLevel; bg: string; text: string } => {
  if (score <= 18) return { level: RiskLevel.LOW, bg: "#E7E5E4", text: "#44403C" };
  if (score <= 22) return { level: RiskLevel.BELOW_AVERAGE, bg: "#ECFDF5", text: "#047857" };
  if (score <= 28) return { level: RiskLevel.AVERAGE, bg: "#D1FAE5", text: "#065F46" };
  if (score <= 32) return { level: RiskLevel.ABOVE_AVERAGE, bg: "#A7F3D0", text: "#064E3B" };
  return { level: RiskLevel.HIGH, bg: "#065F46", text: "#FFFFFF" };
};
