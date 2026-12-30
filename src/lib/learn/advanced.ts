// "Read a real filing" and "How good people got it wrong". Every number here
// was checked against the linked document on CHECKED_ON.
type Bi = { en: string; zh: string };
export const CHECKED_ON = "2026-12-30";
const SEC = "https://www.sec.gov/Archives/edgar/data/";

export interface FilingStep {
  id: string;
  title: Bi;
  find: Bi; // what to search for in the document
  see: Bi; // what this filing says
  think: Bi; // how to read it
}
export const WALKTHROUGH = {
  ticker: "AAOI",
  url: `${SEC}0001158114/000143774926035282/aaoi20260930_10q.htm`,
  intro: {
    zh: "我们用 Applied Optoelectronics（AAOI）2026 年第三季的 10-Q 练习。先打开原文，再用浏览器的“在页面中查找”跳到关键词，不必从头读到尾。",
    en: "We will practise on the Q3 2026 10-Q of Applied Optoelectronics (AAOI). Open it, then use your browser's find-in-page to jump to each keyword. Nobody reads these from start to finish.",
  },
  steps: [
    {
      id: "growth",
      title: { zh: "第一步：增长有多快", en: "1. How fast is it growing?" },
      find: { zh: "搜索 Revenue", en: "Search: Revenue" },
      see: { zh: "单季收入 2.699 亿美元，比去年同期增长 127.5%。", en: "Quarterly revenue was $269.9M, up 127.5% on a year earlier." },
      think: { zh: "很亮眼，但这只是开头。增长告诉你“卖了多少”，没告诉你“卖给谁”和“钱收到了没”。", en: "Impressive, but only the start. Growth says how much was sold, not to whom, or whether they paid." },
    },
    {
      id: "who",
      title: { zh: "第二步：卖给谁", en: "2. Who is buying?" },
      find: { zh: "搜索 Concentration", en: "Search: Concentration" },
      see: { zh: "三家客户占 41%、28% 和 23%，合计约 92%。前十大客户占 99%。", en: "Three customers were 41%, 28% and 23% of revenue, about 92% together. The top ten were 99%." },
      think: { zh: "任何一家暂停下单，整季业绩就会变样。这不代表公司不好，但意味着你其实在押注三家客户的决定。", en: "If any one pauses, the quarter looks completely different. That does not make it a bad company. It means you are really betting on three customers' decisions." },
    },
    {
      id: "paid",
      title: { zh: "第三步：钱收到了吗", en: "3. Have they paid?" },
      find: { zh: "搜索 accounts receivable", en: "Search: accounts receivable" },
      see: { zh: "经销商 Digicomm 占应收账款 56.7%，约 2.345 亿美元。反推应收账款总额约 4.14 亿，是单季收入的 1.5 倍。", en: "One distributor, Digicomm, was 56.7% of receivables, about $234.5M. That implies roughly $414M owed in total, 1.5 times a quarter's revenue." },
      think: { zh: "平均要等四个多月才收到钱。应收账款长得比收入快时，要问：客户是付得慢，还是货其实没卖出去？", en: "On average it waits more than four months to be paid. When receivables grow faster than sales, ask whether customers are slow, or whether the goods have not really sold." },
    },
    {
      id: "cash",
      title: { zh: "第四步：现金往哪边流", en: "4. Which way is cash moving?" },
      find: { zh: "搜索 operating activities", en: "Search: operating activities" },
      see: { zh: "九个月的经营活动耗用现金 7,670 万美元。去年同期耗用 1.449 亿，有改善。", en: "Operations used $76.7M of cash in nine months, an improvement from $144.9M a year earlier." },
      think: { zh: "收入翻倍，现金仍在流出，扩产就得靠借钱或增发。下一步是去查股本数量。", en: "Revenue doubled and cash still flowed out, so growth has to be funded by borrowing or new shares. Next, check the share count." },
    },
  ] satisfies FilingStep[],
  compare: {
    title: { zh: "加一题：订单，还是愿望", en: "One more: orders or hopes?" },
    body: {
      zh: "Rocket Lab 披露在手订单 35.7 亿美元，是已签的合约。Sivers 说五年“商机”有 16 亿美元，但已披露的订单只有 1,640 万，约百分之一。两个词听起来很像，分量差了一百倍。看到大数字，先问：签了吗？",
      en: "Rocket Lab reports a backlog of $3.57B, meaning signed contracts. Sivers cites a five-year pipeline of $1.6B, yet disclosed orders are $16.4M, about one hundredth. The words sound alike and weigh a hundred times differently. Faced with a big number, ask first whether it is signed.",
    },
    links: [
      { label: { zh: "Rocket Lab 业绩公告", en: "Rocket Lab results" }, url: `${SEC}0001819994/000181999426000073/rklb-11092026ex991.htm` },
      { label: { zh: "Sivers 业绩公告", en: "Sivers results" }, url: "https://www.tmcnet.com/usubmit/2026/11/30/10488354.htm" },
    ],
  },
};

export interface Case {
  id: string;
  title: Bi;
  story: Bi;
  missed: Bi;
  today: Bi;
  links: { label: Bi; url: string }[];
}
export const CASES: Case[] = [
  {
    id: "cisco",
    title: { zh: "思科，2001：订单里有很多是影子", en: "Cisco, 2001: orders that were echoes" },
    story: {
      zh: "网络设备缺货时，客户怕拿不到，同一批货向好几家下单。思科看到订单暴增，就拼命备料。泡沫一破，重复的订单瞬间消失，它为多余库存一次计提了 22.5 亿美元。",
      en: "When networking gear was short, worried customers ordered the same goods from several suppliers. Cisco saw orders soar and stocked up. When the bubble burst the duplicates vanished, and it took a $2.25B charge for excess inventory.",
    },
    missed: { zh: "缺货时的订单会夸大真实需求。", en: "Orders placed during a shortage overstate real demand." },
    today: { zh: "今天看到“供不应求、订单排到后年”，可以问：客户付了订金吗？能不能取消？", en: "When you read “sold out for two years” today, ask whether customers paid deposits and whether they can cancel." },
    links: [
      { label: { zh: "思科 2001 财年年报", en: "Cisco fiscal 2001 annual report" }, url: `${SEC}858877/000109581101505065/f75710ex13.txt` },
      { label: { zh: "斯坦福学者谈重复下单", en: "Stanford research on duplicate orders" }, url: "https://www.mhlnews.com/archive/invisible-duplicate-orders-impact-sales-forecasts" },
    ],
  },
  {
    id: "gtat",
    title: { zh: "GT Advanced，2014：大客户不等于安全", en: "GT Advanced, 2014: a giant customer is not safety" },
    story: {
      zh: "它和苹果签约生产蓝宝石屏幕，可获 5.78 亿美元预付款，实际拿到 4.39 亿，全力建厂。但合约没有保证苹果一定会买。新 iPhone 没用蓝宝石，几周后公司申请破产，原有股份最终归零。",
      en: "It signed with Apple to make sapphire screens, with up to $578M in prepayments, of which it received $439M, and built a factory around it. The contract did not oblige Apple to buy. The new iPhone came without sapphire, the company filed for bankruptcy weeks later, and its shares were eventually wiped out.",
    },
    missed: { zh: "预付款是要还的借款，而且只有一家客户能救它。", en: "The prepayment was a loan to be repaid, and only one customer could save it." },
    today: { zh: "看到预付款先查两件事：达不到要求时要不要退？客户有没有最低采购量？", en: "With any prepayment, check two things: must it be returned if targets are missed, and is there a minimum purchase?" },
    links: [
      { label: { zh: "公司 8-K：预付款条款", en: "Company 8-K: prepayment terms" }, url: `${SEC}0001394954/000162828015001409/cleansingmaterialsmarch3.htm` },
      { label: { zh: "哥伦比亚商学院案例", en: "Columbia Business School case" }, url: "https://caseworks.business.columbia.edu/caseworks/gt-advanced-technologies" },
    ],
  },
  {
    id: "poly",
    title: { zh: "多晶硅，2008：卡点也会过期", en: "Polysilicon, 2008: bottlenecks expire" },
    story: {
      zh: "太阳能起飞时，多晶硅是货真价实的卡点，2008 年 4 月现货价冲到每公斤 475 美元。高价引来新工厂：中国厂商从 2005 年的 2 家变成 2010 年的 41 家，价格跌到 55 美元。",
      en: "As solar took off, polysilicon was a genuine bottleneck, and the spot price hit $475 a kilogram in April 2008. High prices drew in new plants. Chinese makers went from 2 in 2005 to 41 in 2010, and the price fell to $55.",
    },
    missed: { zh: "判断没有错，错在以为它会一直卡下去。", en: "The bottleneck was real. The mistake was assuming it would last." },
    today: { zh: "对每个稀缺环节都问一句：别人要几年才能扩出来？这几年就是它的保质期。", en: "For every scarce layer, ask how many years others need to catch up. That is its shelf life." },
    links: [
      { label: { zh: "pv magazine：多晶硅市场回顾", en: "pv magazine: the polysilicon market" }, url: "https://www.pv-magazine-australia.com/2024/05/25/weekend-read-deja-vu-on-the-polysilicon-market" },
    ],
  },
];
