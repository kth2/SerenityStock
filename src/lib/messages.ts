// Turns engine/provider messages (thrown in English deep in the AI client) into
// Chinese that says what to do next. Unknown messages pass through unchanged.

import type { Lang } from "./i18n";

const RULES: [RegExp, string | ((m: RegExpMatchArray) => string)][] = [
  [/Invalid or missing API key/i, "密钥无效或没填。请到 AI 设置检查后再试。"],
  [/Model or endpoint not found(?: \(model "([^"]*)"\))?/i, (m) => `找不到模型${m[1] ? `“${m[1]}”` : ""}或接口地址。请到 AI 设置检查。`],
  [/Rate limited/i, "AI 服务商限制了请求次数（免费额度每分钟次数较少）。已自动重试，仍然繁忙。请等一分钟再试，或换一个额度更宽松的模型。"],
  [/overloaded right now/i, "模型目前过载，已重试但没有成功。请稍后再试，或在 AI 设置里换一个模型。"],
  [/Could not reach the AI endpoint/i, "连不上 AI 接口。请检查网络和接口地址，并确认服务商允许浏览器直接访问（CORS）。"],
  [/ran out of output space/i, "模型还没写完就用完了输出长度。请再试一次，或换一个输出上限更大的模型。"],
  [/no JSON|malformed JSON|not with the expected JSON/i, "模型返回的格式不对。请再试一次，或换一个更大的模型。"],
  [/Empty response/i, "模型没有返回内容。请再试一次。"],
  [/model stopped early \(([^)]*)\)/i, (m) => `模型提前停止（${m[1]}）。请再试一次。`],
  [/does not recognize \$([A-Z.]+)/i, (m) => `模型没有把握认出 $${m[1]}。没有分析，好过编一份出来。`],
  [/no usable layer ranking/i, "模型没有给出可用的环节排序。请再试一次。"],
  [/AI provider error: (.*)/i, (m) => `AI 服务商报错：${m[1]}`],
  [/AI research failed/i, "AI 研究没有成功，先显示本地结果。"],
  [/^Connect an AI model first/i, "请先连接 AI 模型。"],
  [/(\d+) participant\(s\) failed to respond in round (\d)/i, (m) => `第 ${m[2]} 轮有 ${m[1]} 位参与者没有回应，结果仅供参考。请稍等一分钟再试，或换一个模型。`],
  [/converged strongly after round 1/i, "第一轮后大家看法已高度一致，因此跳过第二轮。"],
  [/synthesis skipped|before the synthesis step/i, "调用次数已用完，没有生成最后的总结。前面各轮结果是完整的。"],
  [/second round was skipped/i, "调用次数已用完，跳过了第二轮。"],
  [/call budget reached before this participant/i, "调用次数已用完，这位参与者没有轮到。"],
  [/Synthesis call failed/i, "最后的总结没有生成成功。请再试一次。"],
  [/Simulation cancelled/i, "推演已取消。"],
];

export function humanMessage(msg: string, lang: Lang): string {
  if (lang !== "zh") return msg;
  // Comparisons join one warning per ticker.
  if (msg.includes(" · $")) return msg.split(" · ").map((m) => humanMessage(m, lang)).join(" ");
  const prefix = msg.match(/^\$[A-Z.]+: /)?.[0] ?? "";
  for (const [re, out] of RULES) {
    const m = msg.match(re);
    if (m) return prefix + (typeof out === "string" ? out : out(m));
  }
  return msg;
}
