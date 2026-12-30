// Six short lessons, each ending in a question to answer before revealing ours.

type Bi = { en: string; zh: string };
export interface Lesson {
  id: string;
  title: Bi;
  minutes: number;
  body: { en: string[]; zh: string[] };
  question: Bi;
  answer: Bi;
  terms: string[];
  /** A query to try in the Analyze tab. */
  tryQuery: string;
}

export const LESSONS: Lesson[] = [
  {
    id: "narrow",
    minutes: 2,
    title: { zh: "为什么要找最窄的那一段路", en: "Why look for the narrowest stretch of road" },
    body: {
      zh: [
        "一个趋势火了，最先被看到的是终端产品：聊天机器人、GPU、机器人。大家也最先买它们。",
        "但产品要做出来，得经过一长串步骤。只要其中一步产能不够，整条链就得等它。这一步就是卡点。",
        "卡点上的公司往往不出名，却更有机会提价、挑客户、要预付款。这套方法做的事，就是把目光从热闹的地方移到最窄的地方。",
      ],
      en: [
        "When a trend takes off, people first see the end product: chatbots, GPUs, robots. That is also what they buy first.",
        "But making the product takes a long line of steps. If one of them lacks capacity, the whole chain waits. That step is the bottleneck.",
        "Companies there are often little known, yet they can raise prices, choose customers and ask for prepayment. This method moves your eyes from the loud place to the narrow one.",
      ],
    },
    question: { zh: "一家餐厅排长队，瓶颈是桌子、厨师还是服务员？你会怎么判断？", en: "A restaurant has a long queue. Is the bottleneck tables, cooks or waiters? How would you tell?" },
    answer: { zh: "看东西堆在哪里。有空桌却没人带位，缺的是服务员；桌子坐满但菜迟迟不来，缺的是厨师。供应链也一样：找交期最长、排队最久的地方。", en: "Look at where things pile up. Empty tables mean waiters are short. Full tables with no food mean cooks are. In supply chains, look for the longest lead time." },
    terms: ["bottleneck", "scarce-layer", "value-chain"],
    tryQuery: "AI CPO",
  },
  {
    id: "control",
    minutes: 2,
    title: { zh: "控制的人，和搭便车的人", en: "The one in control and the one along for the ride" },
    body: {
      zh: [
        "行情好的时候，一个主题里的公司会一起涨，很难看出差别。",
        "问自己一个问题：如果这家公司明天停工，它的客户会怎样？如果答案是“换一家就好”，它只是受益者；如果是“全行业停摆”，它才是控制者。",
        "比如组装服务器的厂商很多，EUV 光刻机却只有一家供应。两者都受益于 AI，地位完全不同。",
      ],
      en: [
        "In good times every company in a theme rises together, and it is hard to tell them apart.",
        "Ask one question: if this company stopped tomorrow, what would its customers do? If they would switch supplier, it only benefits. If the industry would stop, it is in control.",
        "Many firms assemble servers. Only one supplies EUV machines. Both benefit from AI, but their positions are nothing alike.",
      ],
    },
    question: { zh: "一家公司收入翻倍，但毛利率一直下降。它更像控制者还是受益者？", en: "Revenue doubles while gross margin keeps falling. Does that look like control or benefit?" },
    answer: { zh: "更像受益者。真正控制稀缺环节的公司，需求大增时通常能守住价格。量增价跌，说明客户有别的选择。", en: "Benefit. A company that controls something scarce can usually hold its price when demand jumps. Growth with falling margins says customers have options." },
    terms: ["control-vs-benefit", "concentration"],
    tryQuery: "SMCI, TSM",
  },
  {
    id: "evidence",
    minutes: 3,
    title: { zh: "一条消息，有多可信", en: "How far can you trust a piece of news" },
    body: {
      zh: [
        "同一句“产能售罄”，出现在年报里和出现在帖子里，分量完全不同。年报写错要负法律责任，帖子不用。",
        "本应用给每条证据标了等级：一手、媒体、分析、社交、传闻。从下往上，越来越可靠。",
        "看板里追踪的帖子都属于“社交”这一级。它们的用处是提醒你去看哪里，然后你要自己往上爬一级，找到原始文件。",
      ],
      en: [
        "“Sold out” means one thing in an annual report and another in a post. The report carries legal liability. The post does not.",
        "This app grades every piece of evidence: primary, media, analysis, social, rumour.",
        "Every post tracked here is only social. Its job is to point you somewhere. Then you climb the ladder yourself and find the original document.",
      ],
    },
    question: { zh: "“管理层在电话会上说，某大客户正在认证我们的产品。”这算强证据吗？", en: "“Management said on the call that a large customer is qualifying our product.” Is that strong evidence?" },
    answer: { zh: "不算强。它是真实的说法，但认证不等于订单，也可能失败。更强的证据是下一份季报里真的出现了收入，或公告里有签约金额。", en: "Not very. The statement is real, but qualification is not an order and can fail. Stronger proof is revenue in the next quarterly report or a signed contract value." },
    terms: ["evidence", "10k", "backlog"],
    tryQuery: "AAOI",
  },
  {
    id: "score",
    minutes: 2,
    title: { zh: "两个分数，两件不同的事", en: "Two scores, two different questions" },
    body: {
      zh: [
        "“关注度”回答：最近有多少人在谈它？它完全从帖子里算出来。",
        "“卡点评分”回答：它在供应链里有多难被绕开？它来自知识库的八项优势和各类风险。",
        "把两个分数放在一起才有意思。关注度低、卡点分高，可能是被忽略的公司；关注度高、卡点分低，多半是热闹。没有研究过的公司，我们不给卡点分。",
      ],
      en: [
        "Attention asks how much people are talking about it. It comes entirely from posts.",
        "The bottleneck score asks how hard it is to go around in the supply chain. It comes from eight strengths and several risks in the knowledge base.",
        "They are most useful together. Low attention with a high score may be overlooked. High attention with a low score is mostly noise. Companies nobody has researched get no bottleneck score.",
      ],
    },
    question: { zh: "一家公司卡点评分 80 分，可以直接买吗？", en: "A company scores 80 on the bottleneck card. Is that a reason to buy?" },
    answer: { zh: "不可以。分数说的是值得先研究，不包含现在的价格贵不贵，也不知道你的财务状况。好公司加上过高的价格，结果仍可能很差。", en: "No. The score says research it first. It does not know whether today's price is too high or what your finances look like. A good company at a bad price can still disappoint." },
    terms: ["score", "signal", "hype"],
    tryQuery: "NVDA, COHR, FN",
  },
  {
    id: "money",
    minutes: 3,
    title: { zh: "扩建的钱从哪里来", en: "Who pays for the expansion" },
    body: {
      zh: [
        "建晶圆厂和数据中心都很烧钱。钱通常有三个来源：自己赚的、借来的、发新股换来的。",
        "借钱要付利息，还要在到期时借到新的。发新股会摊薄原有股东。两种都不一定是坏事，要看换来的合约值不值。",
        "所以看到“签下百亿大单”，先别急着高兴，再问三件事：分几年？客户付得起吗？为了完成它，公司要先借多少、发多少？",
      ],
      en: [
        "Fabs and data centres are expensive. The money comes from profits, borrowing or new shares.",
        "Debt carries interest and must be refinanced. New shares dilute existing owners. Neither is always bad. It depends on what the contract is worth.",
        "So when you see a ten-billion-dollar deal, ask three things: over how many years, can the customer pay, and how much must be borrowed or issued to deliver it?",
      ],
    },
    question: { zh: "公司产能增长 50%，股本也增长 60%。老股东赚到了吗？", en: "Capacity grows 50% while share count grows 60%. Did existing holders gain?" },
    answer: { zh: "按每股算，产能反而少了约 6%（1.5 ÷ 1.6 ≈ 0.94）。公司变大了，你的那一份没有。所以要看每股数字。", en: "Per share, capacity fell about 6% (1.5 ÷ 1.6 ≈ 0.94). The company grew and your slice did not. Watch per-share numbers." },
    terms: ["dilution", "tcv", "take-or-pay"],
    tryQuery: "WULF, CIFR, IREN",
  },
  {
    id: "wrong",
    minutes: 2,
    title: { zh: "先写下自己会怎么错", en: "Write down how you could be wrong" },
    body: {
      zh: [
        "人一旦相信一个故事，就会不自觉地收集支持它的消息，对反面消息视而不见。这很正常，每个人都会。",
        "对付它的办法很朴素：开始之前就写下“看到什么，我就承认错了”。要具体、能查证，还要有期限。",
        "本应用每份分析都有一节“什么情况说明判断错了”。不妨先读这一节，再读看好的理由。",
      ],
      en: [
        "Once we believe a story, we collect what supports it and overlook what does not. Everyone does this.",
        "The remedy is simple. Before you start, write what you would have to see to admit you were wrong. Make it specific, checkable and dated.",
        "Every analysis here has a section on what could prove it wrong. Try reading that before the reasons to be optimistic.",
      ],
    },
    question: { zh: "“如果公司基本面变差，我就改变看法。”这个证伪条件合格吗？", en: "“I will change my mind if fundamentals get worse.” Is that a good test?" },
    answer: { zh: "不合格，太含糊，事后怎么解释都行。换成“如果未来两季毛利率连续下降，而且在手订单减少，我就改变看法”，才查得出来。", en: "No. It is vague enough to explain away anything. Try “if gross margin and backlog both fall for the next two quarters, I change my mind.”" },
    terms: ["falsify", "book-to-bill", "cyclical"],
    tryQuery: "MU",
  },
];
