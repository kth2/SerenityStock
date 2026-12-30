// Curated supply-chain knowledge base used by the simulated Serenity engine.
// Layer taxonomy follows SKILL.md → "Map the value chain":
// downstream demand → system integrators → modules/subsystems → chips/devices
// → process & packaging → equipment & testing → materials & consumables
// → physical infrastructure.
//
// Ratings are 0-5 per the bottleneck scorecard (skill/assets/bottleneck-scorecard.json).
// This is methodology demonstration data, not live research — the UI labels it
// as a simulated skill run and every evidence item carries its ladder grade.

import type { ChainLayer, EvidenceItem } from "@/types";

export interface TickerKnowledge {
  name: string;
  theme: string;
  layer: string; // which chain layer the company sits in
  /** Which value chain it belongs to; AI infrastructure unless stated. */
  chain?: "space" | "robotics";
  /** Day this profile was last checked against filings (default: PROFILE_WRITTEN). */
  reviewed?: string;
  /** Last results date seen in that check; a fallback for the calendar. */
  lastResults?: string;
  whatItConstrains: string;
  chainPosition: string;
  scarceLayers: string[];
  factors: Record<string, number>;
  factorNotes: Record<string, string>;
  penalties: Record<string, number>;
  marketMayMiss: string;
  evidence: EvidenceItem[];
  weakeners: string[];
  nextChecks: string[];
}

/** Profiles without `reviewed` were written on this day and not checked since. */
export const PROFILE_WRITTEN = "2026-07-18";

const OTHER_CHAINS: Record<"space" | "robotics", [string, string][]> = {
  space: [
    ["Subscribers & governments", "People, companies and agencies buying connectivity or data"],
    ["Satellite network", "Operating the constellation and selling the service"],
    ["Satellite manufacturing", "Building spacecraft and their parts"],
    ["Launch", "Getting satellites into orbit"],
    ["Spectrum & licences", "The legal right to transmit on a frequency"],
  ],
  robotics: [
    ["Robots & vehicles", "Finished machines that move"],
    ["Precision motion parts", "Reducers, actuators and motors"],
    ["Rare-earth refining & magnets", "Turning ore into the magnets inside motors"],
    ["Rare-earth mining", "Digging and concentrating ore"],
  ],
};

/** The chain a company belongs to, annotated with its place in it. */
export function buildChain(
  kind: "ai" | "space" | "robotics",
  companyLayer: string,
  scarceLayers: string[],
): ChainLayer[] {
  if (kind === "ai") return buildAiInfraChain(companyLayer, scarceLayers);
  return OTHER_CHAINS[kind].map(([layer, role]) => ({
    layer: layer === companyLayer ? `${layer} ◀ company` : layer,
    role,
    isScarce: scarceLayers.includes(layer),
  }));
}

/** Generic AI-infrastructure value chain, annotated per company at runtime. */
export function buildAiInfraChain(
  companyLayer: string,
  scarceLayers: string[],
): ChainLayer[] {
  const layers: [string, string][] = [
    ["Downstream demand", "Hyperscalers and AI labs buying compute capacity"],
    ["System integrators", "Rack/cluster builders and server ODMs"],
    ["Modules & subsystems", "Optics, networking gear, power shelves, cooling loops"],
    ["Chips & devices", "GPUs/accelerators, memory, retimers, switch silicon"],
    ["Process & packaging", "Advanced packaging (CoWoS-class), HBM stacking"],
    ["Equipment & testing", "Fab/packaging equipment, metrology, inspection"],
    ["Materials & consumables", "Substrates, laminates, specialty materials"],
    ["Physical infrastructure", "Power delivery, grid connection, thermal, shell"],
  ];
  return layers.map(([layer, role]) => ({
    layer: layer === companyLayer ? `${layer} ◀ company` : layer,
    role,
    isScarce: scarceLayers.includes(layer),
  }));
}

export const KNOWLEDGE: Record<string, TickerKnowledge> = {
  VRT: {
    name: "Vertiv Holdings",
    theme: "AI data-center power & thermal",
    layer: "Physical infrastructure",
    reviewed: "2026-12-30",
    lastResults: "2026-10-28",
    whatItConstrains:
      "Power delivery and cooling equipment for high-density AI racks. No data center runs without both.",
    chainPosition:
      "Physical infrastructure: power management, cooling and the field service behind them.",
    scarceLayers: ["Physical infrastructure", "Modules & subsystems"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 4, supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 0, hype_risk: 2, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "It stopped publishing orders and backlog each quarter. The dollar backlog now appears once a year, so between those dates you are relying on management's description.",
    evidence: [
      { claim: "Q3 2026 sales $4,313M, up 61%; adjusted operating margin 25.2%", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001674101/000162828026067707/q32026exhibit991vrt10282026.htm" },
      { claim: "Organic orders rose more than 100% on a year earlier; the company says it will keep not disclosing the amount", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.benzinga.com/news/26/10/62664069/vertiv-holdings-q3-2026-earnings-call-transcript" },
      { claim: "Backlog was $15.0B at the end of 2025, up 109%; this is the last dollar figure we found", source: "8-K results release", strength: "primary", asOf: "2025-12-31", url: "https://www.sec.gov/Archives/edgar/data/1674101/000167410126000006/exhibit991vrt02112026.htm" },
    ],
    weakeners: [
      "Large cloud customers pause spending and orders fall faster than the backlog is worked off",
      "Rivals add cooling capacity and margins fall",
      "Customers standardize on in-house or competing designs",
    ],
    nextChecks: [
      "Year-end backlog in the February results",
      "Whether adjusted operating margin holds near 25%",
      "Sales growth without acquisitions",
    ],
  },

  POWL: {
    name: "Powell Industries",
    theme: "Electrical distribution & switchgear",
    layer: "Physical infrastructure",
    reviewed: "2026-12-30",
    lastResults: "2026-11-16",
    whatItConstrains:
      "Custom switchgear and power-control rooms, the equipment that lets a large site take power safely.",
    chainPosition:
      "Physical infrastructure: engineered-to-order electrical distribution for energy, utility and data-center customers.",
    scarceLayers: ["Physical infrastructure"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 4, supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 5, valuation_disconnect: 3, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 0, liquidity: 1, hype_risk: 1, accounting_quality: 0, cyclicality: 3, alternative_design_risk: 1 },
    marketMayMiss:
      "This is not a pure data-center company. Its largest order last quarter was for LNG, so the backlog follows gas projects as well as AI.",
    evidence: [
      { claim: "Fiscal Q4 2026 revenue $397M, up 33%; gross margin 34.9% vs 31.4%", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0000080420/000008042026000139/ex991-powlq4xfy2026earning.htm" },
      { claim: "Backlog $2.7B, up 96%; new orders $710M, including about $250M for LNG and about $85M for a data center", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/80420/000008042026000139/ex991-powlq4xfy2026earning.htm" },
      { claim: "Won a data-center order worth more than $400M in the prior quarter", source: "8-K results release", strength: "primary", asOf: "2026-06-30", url: "https://www.sec.gov/Archives/edgar/data/0000080420/000008042026000103/ex991-powlq3xfy2026earning.htm" },
    ],
    weakeners: [
      "Very large orders slip or are cancelled",
      "Gas and petrochemical spending turns down",
      "Larger electrical companies add custom capacity",
    ],
    nextChecks: [
      "Orders with the very large ones taken out",
      "How much backlog converts to revenue within 12 months",
      "Gross margin as big projects are delivered",
    ],
  },

  MU: {
    name: "Micron Technology",
    theme: "HBM and memory",
    layer: "Chips & devices",
    reviewed: "2026-12-30",
    lastResults: "2026-12-17",
    whatItConstrains:
      "High-bandwidth memory (HBM) and server memory. Only three companies supply HBM at scale.",
    chainPosition:
      "Chips & devices: DRAM and NAND maker; its HBM sits beside AI processors.",
    scarceLayers: ["Chips & devices", "Process & packaging"],
    factors: { demand_inflection: 5, architecture_coupling: 5, chokepoint_severity: 4, supplier_concentration: 5, expansion_difficulty: 4, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 2, liquidity: 0, hype_risk: 2, accounting_quality: 0, cyclicality: 5, alternative_design_risk: 1 },
    marketMayMiss:
      "An 87% gross margin is a shortage price. Long-term agreements set minimum prices for committed volumes, but they cover only part of sales, so the question is what the rest earns when supply catches up.",
    evidence: [
      { claim: "Fiscal Q1 2027 capital spending $11.7B and free cash flow $36.5B", source: "Company results release", strength: "primary", asOf: "2026-12-03", url: "https://micron.gcs-web.com/node/51311/pdf" },
      { claim: "Revenue $63.6B, up 366% on a year earlier; gross margin 86.7% vs 56.0%", source: "10-Q filing", strength: "primary", asOf: "2026-12-03", url: "https://www.sec.gov/Archives/edgar/data/723125/000072312526000044/mu-20261203.htm" },
      { claim: "HBM is sold out for calendar 2027 with price and volume settled; 29 multi-year take-or-pay agreements signed", source: "Company prepared remarks", strength: "primary", asOf: "2026-12-03", url: "https://s25.q4cdn.com/621799436/files/doc_financials/2027/q1/Q1FY27-Prepared-Remarks.pdf" },
      { claim: "Committed volumes at minimum prices total $172B", source: "Earnings call transcript", strength: "media", asOf: "2026-12-03", url: "https://www.aol.com/articles/micron-mu-q1-2027-earnings-172926000.html" },
    ],
    weakeners: [
      "Memory makers add capacity and prices reverse, as in past cycles",
      "Customers renegotiate agreements in a downturn",
      "Rivals win a larger share of the next HBM generation",
    ],
    nextChecks: [
      "Contract memory prices, quarter by quarter",
      "Capital spending at all three HBM makers",
      "Inventory days, which usually turn before prices do",
    ],
  },

  ANET: {
    name: "Arista Networks",
    theme: "AI networking / Ethernet switching",
    layer: "Modules & subsystems",
    reviewed: "2026-12-30",
    lastResults: "2026-11-03",
    whatItConstrains:
      "Fast Ethernet switches that connect AI servers, and the software that runs them.",
    chainPosition:
      "Modules & subsystems: switches built on chips bought from others, sold largely to cloud companies.",
    scarceLayers: ["Modules & subsystems", "Chips & devices"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 0, hype_risk: 2, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 3 },
    marketMayMiss:
      "It is a buyer of scarce parts as well as a seller. It has promised suppliers $11.4B, which secures supply if demand holds and becomes a burden if it does not.",
    evidence: [
      { claim: "Q3 2026 revenue $3.66B, up 58.5%, the fastest growth since its listing", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://s21.q4cdn.com/861911615/files/doc_news/Arista-Networks-Inc--Reports-Third-Quarter-2026-Financial-Results-2026.pdf" },
      { claim: "Two customers were 26% and 16% of 2025 revenue", source: "10-Q filing", strength: "primary", asOf: "2025-12-31", url: "https://www.sec.gov/Archives/edgar/data/0001596532/000159653226000254/anet-20260930.htm" },
      { claim: "Purchase commitments $11.4B, up from $9.7B a quarter earlier", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.benzinga.com/news/26/11/62848727/arista-networks-q3-2026-earnings-call-transcript" },
      { claim: "Management targets AI networking revenue of about $3.5B in 2026 and about $7B in 2027", source: "Filing analysis", strength: "analysis", asOf: "2026-09-30", url: "https://sec-api.io/insights/arista-networks-anet-q3-2026-earnings-and-fy2027-outlook-sec-filing-analysis" },
    ],
    weakeners: [
      "A top customer moves to its own switches",
      "Nvidia sells more networking bundled with its processors",
      "Demand slows while purchase commitments stay fixed",
    ],
    nextChecks: [
      "Customer shares in the next 10-K",
      "AI revenue against the $7B target for 2027",
      "Inventory plus purchase commitments against sales",
    ],
  },

  COHR: {
    name: "Coherent Corp",
    theme: "Optical interconnect & lasers",
    layer: "Modules & subsystems",
    reviewed: "2026-12-30",
    lastResults: "2026-11-04",
    whatItConstrains:
      "Optical transceivers and the indium phosphide lasers inside them, which it makes itself.",
    chainPosition:
      "Modules & subsystems, with its own laser production underneath.",
    scarceLayers: ["Modules & subsystems", "Materials & consumables"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 4, supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 4, valuation_disconnect: 3, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 1, governance: 1, geopolitics: 1, liquidity: 0, hype_risk: 1, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "Making its own lasers helps, but it still buys some from outside suppliers. The benefit shows up only as its new 6-inch lines take over that share.",
    evidence: [
      { claim: "Fiscal Q1 2027 revenue $2.37B, up 50%; gross margin 39.1% vs 36.6%", source: "10-Q filing", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/820318/000082031826000023/iivi-20260930.htm" },
      { claim: "Its own indium phosphide output capacity doubled in a year, one quarter early", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.roic.ai/quote/COHR/transcripts/2027-year/1-quarter" },
      { claim: "Data-center revenue up 85%; quarterly capital spending $776M vs $104M a year earlier; debt is 1.1 times earnings on the company's measure", source: "Earnings call summary", strength: "media", asOf: "2026-09-30", url: "https://stocknow.ai/en/calls/n0k8hd5y10xa020a8ogn5gvu/cohr_q1-2027-earnings-call" },
      { claim: "Still relies on outside suppliers for some indium phosphide parts", source: "Reputable press", strength: "media", asOf: "2026-09-30", url: "https://ca.investing.com/news/company-news/coherent-corp-cohr-q1-2027-earnings-call-highlights-record-2--4936303" },
    ],
    weakeners: [
      "Optics move inside the chip package and fewer separate modules are sold",
      "Competitors' laser expansions arrive together and prices fall",
      "Heavy spending arrives just as customers pause",
    ],
    nextChecks: [
      "Start of 6-inch production in Zurich, planned for the first half of 2027",
      "Gross margin against its 45% goal",
      "Capital spending against operating cash flow",
    ],
  },


  FN: {
    name: "Fabrinet",
    theme: "Optical manufacturing services",
    layer: "System integrators",
    reviewed: "2026-12-30",
    lastResults: "2026-11-02",
    whatItConstrains:
      "Precision assembly of optical parts, done for the companies that design them.",
    chainPosition:
      "System integrators: a contract manufacturer with its main factories in Thailand.",
    scarceLayers: ["System integrators", "Modules & subsystems"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 4, expansion_difficulty: 3, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 2, liquidity: 0, hype_risk: 1, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "It grows with the whole optical industry, but keeps little of each sale. Gross margin is about 12%, so volume matters far more than price.",
    evidence: [
      { claim: "Fiscal Q1 2027 revenue $1.474B, up 51%; gross margin 11.8% vs 11.9%", source: "10-Q filing", strength: "primary", asOf: "2026-09-25", url: "https://www.sec.gov/Archives/edgar/data/1408710/000140871026000041/fn-20260925.htm" },
      { claim: "Data-center products $777M, up 78%, or 53% of revenue; operating cash flow only $21M", source: "Earnings call transcript", strength: "media", asOf: "2026-09-25", url: "https://stockanalysis.com/stocks/fn/transcripts/735508-q1-2027/" },
      { claim: "Building 10, due in January 2027, adds about $3.5B of yearly revenue capacity; Building 11 would add about $3B", source: "Earnings call transcript", strength: "media", asOf: "2026-09-25", url: "https://www.webull.com/news/15858085470430208" },
    ],
    weakeners: [
      "A large customer moves assembly in-house or to a second supplier",
      "New buildings open into weaker demand",
      "Disruption in Thailand, where most production sits",
    ],
    nextChecks: [
      "Largest customers' share of revenue in the 10-K",
      "How quickly Building 10 fills",
      "Operating cash flow catching up with profit",
    ],
  },

  CRDO: {
    name: "Credo Technology",
    theme: "High-speed connections",
    layer: "Chips & devices",
    reviewed: "2026-12-30",
    lastResults: "2026-12-01",
    whatItConstrains:
      "Active electrical cables, copper cables with a chip in each end that link servers over short distances.",
    chainPosition:
      "Chips & devices: connection chips, active cables and a fast-growing optical line.",
    scarceLayers: ["Chips & devices"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 4, valuation_disconnect: 2, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 1, governance: 0, geopolitics: 1, liquidity: 1, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 3 },
    marketMayMiss:
      "One customer can make or break a quarter. Reports of the call put the largest at about half of revenue, and gross margin has slipped as the mix changes.",
    evidence: [
      { claim: "Fiscal Q2 2027 revenue $540.2M, up 102%; next-quarter guidance $645–655M", source: "8-K results release", strength: "primary", asOf: "2026-10-31", url: "https://www.sec.gov/Archives/edgar/data/0001807794/000162828026076473/credoq22027ex-991.htm" },
      { claim: "Gross margin 63.9% vs 67.5% a year earlier", source: "10-Q filing", strength: "primary", asOf: "2026-10-31", url: "https://www.sec.gov/Archives/edgar/data/1807794/000162828026076748/crdo-20261031.htm" },
      { claim: "One customer was about 50% of revenue; the top three were each at least 10%", source: "Reputable press", strength: "media", asOf: "2026-10-31", url: "https://longbridge.com/en/news/307423659" },
      { claim: "Expects cable revenue to grow 50–60% this fiscal year and optical revenue more than tenfold", source: "Trade press", strength: "media", asOf: "2026-10-31", url: "https://convergedigest.com/credo-q2-fy2027-ai-connectivity-growth/" },
    ],
    weakeners: [
      "The largest customer pauses or splits its orders",
      "Optical links get cheap enough to replace copper sooner",
      "Margins keep falling as optics grows",
    ],
    nextChecks: [
      "Number of customers above 10% of revenue",
      "Gross margin each quarter",
      "Optical revenue in dollars, not multiples",
    ],
  },

  ALAB: {
    name: "Astera Labs",
    theme: "Connection chips for AI servers",
    layer: "Chips & devices",
    reviewed: "2026-12-30",
    lastResults: "2026-11-03",
    whatItConstrains:
      "Chips that move data between processors inside an AI server, including switches that link many of them.",
    chainPosition:
      "Chips & devices: signal chips and fabric switches for AI servers.",
    scarceLayers: ["Chips & devices"],
    factors: { demand_inflection: 5, architecture_coupling: 5, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 5, valuation_disconnect: 1, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 1, governance: 0, geopolitics: 1, liquidity: 1, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 3 },
    marketMayMiss:
      "The new switch business that drives growth also deepens dependence on one buyer: its largest direct customer went from 27% to 53% of revenue in a year.",
    evidence: [
      { claim: "Q3 2026 revenue $584.9M, up 154%; Scorpio switches became the largest product family", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001736297/000173629726000044/q326exhibit991.htm" },
      { claim: "Largest direct customer was 53% of revenue vs 27% a year earlier; it may be a manufacturing partner rather than the end user", source: "Filing analysis", strength: "analysis", asOf: "2026-09-30", url: "https://sec-api.io/insights/astera-labs-alab-q3-2026-earnings-revenue-584-9m-154-gross-margin-72-3-q4-guide-730m-to-750m-sec-filing-analysis" },
      { claim: "Gross margin 72.3% vs 76.2% a year earlier", source: "10-Q filing", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/1736297/000173629726000045/alab-20260930.htm" },
    ],
    weakeners: [
      "The lead customer designs its own chip or adds a second supplier",
      "Larger chip makers bundle the same function",
      "Growth slips while the share price assumes it will not",
    ],
    nextChecks: [
      "Largest customer's share in the next 10-Q",
      "A second large customer for the switches",
      "Gross margin as switches grow",
    ],
  },

  MOD: {
    name: "Modexus Solutions (formerly Modine)",
    theme: "Data-center cooling",
    layer: "Modules & subsystems",
    reviewed: "2026-12-30",
    lastResults: "2026-11-03",
    whatItConstrains:
      "Cooling equipment for data centers and commercial buildings. It benefits from tight cooling supply, but does not control it.",
    chainPosition:
      "Modules & subsystems: data-center cooling plus commercial heating and ventilation.",
    scarceLayers: ["Physical infrastructure", "Modules & subsystems"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 2, supplier_concentration: 2, expansion_difficulty: 2, evidence_quality: 4, valuation_disconnect: 3, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 0, liquidity: 1, hype_risk: 2, accounting_quality: 1, cyclicality: 3, alternative_design_risk: 2 },
    marketMayMiss:
      "This is a different company from a year ago: the vehicle-parts business left on 1 October 2026 and the name changed in November. Old revenue figures include a business it no longer owns.",
    evidence: [
      { claim: "Data-center sales $439.7M, up 95%, but segment gross margin fell 4.7 points to 19.7%", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://www.morningstar.com/news/pr-newswire/20261103cg86979/modine-reports-second-quarter-fiscal-2027-results" },
      { claim: "Completed the spin-off of its vehicle-focused unit, which combined with Gentherm", source: "8-K filing", strength: "primary", asOf: "2026-10-01", url: "https://www.sec.gov/Archives/edgar/data/0000067347/000110465926112870/tm2626618d1_ex99-1.htm" },
      { claim: "Changed its name from Modine to Modexus Solutions; the ticker stays MOD", source: "8-K filing", strength: "primary", asOf: "2026-11-16", url: "https://www.sec.gov/Archives/edgar/data/0000067347/000110465926128553/tm2629849d1_ex99-1.htm" },
      { claim: "Guides fiscal 2027 sales of $3.1–3.2B for the businesses it kept", source: "Filing analysis", strength: "analysis", asOf: "2026-09-30", url: "https://www.tradingkey.com/news/earnings/262269487-" },
    ],
    weakeners: [
      "Cooling capacity catches up across the industry and prices ease",
      "Materials and tariff costs keep eating the growth",
      "A few cloud customers slow their orders",
    ],
    nextChecks: [
      "Data-center gross margin, which fell while sales doubled",
      "First full quarter without the vehicle business",
      "Free cash flow, negative last quarter",
    ],
  },

  CLS: {
    name: "Celestica",
    theme: "AI hardware manufacturing",
    layer: "System integrators",
    reviewed: "2026-12-30",
    lastResults: "2026-10-26",
    whatItConstrains:
      "Building networking switches and AI servers for cloud companies.",
    chainPosition:
      "System integrators: contract manufacturer, with most revenue from cloud and connectivity customers.",
    scarceLayers: ["System integrators"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 5, valuation_disconnect: 3, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 1, governance: 0, geopolitics: 1, liquidity: 0, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "Its 2027 outlook nearly doubles sales and will use cash rather than generate it. The forecast rests on a handful of customers keeping their plans.",
    evidence: [
      { claim: "Q3 2026 revenue $5.83B, up 83%", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001030894/000103089426000049/cls-20260930prcondensedfs.htm" },
      { claim: "Expects $21.0B revenue in 2026 and $40.0B in 2027", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://corporate.celestica.com/static-files/70534de8-8f47-4d8e-9a7d-1f1ca6ba34e8" },
      { claim: "Three customers were 35%, 17% and 14% of revenue", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.fool.com/earnings/call-transcripts/2026/10/27/celestica-cls-q3-2026-earnings-call-transcript/" },
      { claim: "Plans $1.5–2B of capital spending in 2027", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.benzinga.com/news/26/10/62618716/celestica-q3-2026-earnings-call-transcript" },
    ],
    weakeners: [
      "One of three large customers changes supplier or plans",
      "Growth needs more cash than expected",
      "More server work lowers margins",
    ],
    nextChecks: [
      "Progress toward the $40B outlook",
      "Cash used in 2027",
      "Gross margin, 11.0% vs 13.0% a year earlier",
    ],
  },

  ONTO: {
    name: "Onto Innovation",
    theme: "Chip inspection & measurement",
    layer: "Equipment & testing",
    reviewed: "2026-12-30",
    lastResults: "2026-11-09",
    whatItConstrains:
      "Machines that find defects while chips are being made and packaged.",
    chainPosition:
      "Equipment & testing: inspection and measurement for packaging and advanced chips.",
    scarceLayers: ["Equipment & testing", "Process & packaging"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 3, supplier_concentration: 4, expansion_difficulty: 3, evidence_quality: 5, valuation_disconnect: 3, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 1, hype_risk: 1, accounting_quality: 0, cyclicality: 3, alternative_design_risk: 1 },
    marketMayMiss:
      "It is less of a one-theme company than it looks. Packaging is about half of revenue; advanced chip manufacturing also set a record.",
    evidence: [
      { claim: "Q3 2026 revenue $409.7M, up 88%; gross margin 54.8% vs 50.7%", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0000704532/000119312526453582/onto-ex99_1.htm" },
      { claim: "Expects packaging revenue to grow more than 80% in 2026, split evenly between processor packaging and HBM", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.fool.com/earnings/call-transcripts/2026/11/10/onto-innovation-onto-q3-2026-earnings-call-transcript/" },
    ],
    weakeners: [
      "Packaging investment pauses after a surge",
      "Larger inspection companies such as KLA push into the niche",
      "Orders bunch together and leave a gap",
    ],
    nextChecks: [
      "Packaging share of revenue next quarter",
      "Spending plans at HBM makers and packaging houses",
      "Inventory growth against sales",
    ],
  },

  CAMT: {
    name: "Camtek",
    theme: "Packaging inspection",
    layer: "Equipment & testing",
    reviewed: "2026-12-30",
    whatItConstrains:
      "Inspection machines for advanced packaging and HBM lines.",
    chainPosition:
      "Equipment & testing: inspection and measurement; based in Israel.",
    scarceLayers: ["Equipment & testing", "Process & packaging"],
    factors: { demand_inflection: 4, architecture_coupling: 4, chokepoint_severity: 3, supplier_concentration: 4, expansion_difficulty: 3, evidence_quality: 4, valuation_disconnect: 3, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 2, liquidity: 1, hype_risk: 1, accounting_quality: 0, cyclicality: 3, alternative_design_risk: 1 },
    marketMayMiss:
      "It is more concentrated in packaging than Onto, and grew more slowly last quarter: 28% against Onto's 88%. Orders already in hand give about a year of visibility.",
    evidence: [
      { claim: "Q3 2026 revenue $161.3M, up 28% on a year earlier and 21% on the prior quarter", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.benzinga.com/news/26/11/62868480/camtek-q3-2026-earnings-call-transcript" },
      { claim: "About 80% of revenue came from advanced packaging; over $800M of orders received this year; Q4 guidance about $180M", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.fool.com/earnings/call-transcripts/2026/11/04/camtek-camt-q3-2026-earnings-call-transcript/" },
    ],
    weakeners: [
      "Packaging customers digest what they have bought",
      "Share lost to Onto or KLA",
      "Conflict in the region disrupts operations",
    ],
    nextChecks: [
      "Whether Q4 reaches the $180M guidance",
      "New orders against revenue",
      "Growth gap with Onto",
    ],
  },

  AVGO: {
    name: "Broadcom",
    theme: "Custom AI chips & networking",
    layer: "Chips & devices",
    reviewed: "2026-12-30",
    lastResults: "2026-12-09",
    whatItConstrains:
      "Custom AI processors designed with a few very large customers, and the switch chips that connect AI servers.",
    chainPosition:
      "Chips & devices: custom processors and network chips, plus a large software business.",
    scarceLayers: ["Chips & devices", "Process & packaging"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 4, supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 1, geopolitics: 2, liquidity: 0, hype_risk: 2, accounting_quality: 0, cyclicality: 1, alternative_design_risk: 2 },
    marketMayMiss:
      "Growth and margin now pull in opposite directions. AI chips are 63% of revenue and earn less per dollar than software, so the average margin falls as they grow.",
    evidence: [
      { claim: "Fiscal Q4 2026 AI chip revenue $22.3B, up 245%; expects $26.0B next quarter", source: "8-K results release", strength: "primary", asOf: "2026-11-01", url: "https://www.sec.gov/Archives/edgar/data/0001730168/000173016826000089/avgo-11012026x8kxex99.htm" },
      { claim: "Contracted revenue not yet delivered was $186B, against $33B a year earlier", source: "10-K filing", strength: "primary", asOf: "2026-11-01", url: "https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm" },
      { claim: "AI chips were 63% of revenue; chip-segment gross margin about 65% vs 73% for the company, both adjusted", source: "Earnings call transcript", strength: "media", asOf: "2026-11-01", url: "https://finance.yahoo.com/markets/stocks/articles/broadcom-avgo-q4-2026-earnings-153026247.html" },
      { claim: "The top five end customers were about 50% of revenue in fiscal Q1 2026", source: "10-Q filing", strength: "primary", asOf: "2026-02-01", url: "https://www.sec.gov/Archives/edgar/data/1730168/000173016826000016/avgo-20260201.htm" },
    ],
    weakeners: [
      "A large customer takes chip design in-house",
      "Memory costs push margins lower than expected",
      "One of a few AI customers cannot pay for what it ordered",
    ],
    nextChecks: [
      "Q1 AI revenue against the $26.0B forecast",
      "Top-five customer share in the latest 10-K",
      "Gross margin each quarter",
    ],
  },

  GLW: {
    name: "Corning",
    theme: "Optical fiber & specialty glass",
    layer: "Materials & consumables",
    reviewed: "2026-12-30",
    lastResults: "2026-10-27",
    whatItConstrains:
      "Optical fiber and cable for data centers, which use far more of it as AI servers are linked together.",
    chainPosition:
      "Materials & consumables: fiber, display glass and other specialty materials.",
    scarceLayers: ["Materials & consumables"],
    factors: { demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 4, valuation_disconnect: 3, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 0, hype_risk: 1, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "The growth you can check is fiber, not glass chip substrates. Only the optical business is booming; its glass segment's profit fell 10%.",
    evidence: [
      { claim: "Q3 2026 optical sales $2.38B, up 44%; sales to business networks up 84%", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/24741/000002474126000273/glw-20261027xex99xq32026.htm" },
      { claim: "Optical profit up 80% to $532M; the glass segment's profit fell 10% to $328M", source: "Company presentation", strength: "primary", asOf: "2026-09-30", url: "https://www.marketscreener.com/news/corning-incorporated-third-quarter-2026-presentation-ce785cdddd89f524" },
      { claim: "Signed four long-term, multibillion-dollar customer agreements in the quarter that share the cost of new capacity", source: "Trade press", strength: "media", asOf: "2026-09-30", url: "https://jpozo.substack.com/p/pozos-photonics-intelligence-briefing-07f" },
    ],
    weakeners: [
      "Data-center building slows after new fiber capacity opens",
      "Display and consumer glass weaken further",
      "Glass chip substrates remain a plan rather than a product",
    ],
    nextChecks: [
      "Growth in sales to business networks",
      "Capital spending, about $2B in 2026",
      "Any paying customer for glass substrates",
    ],
  },

  SMCI: {
    name: "Super Micro Computer",
    theme: "AI servers",
    layer: "System integrators",
    reviewed: "2026-12-30",
    lastResults: "2026-11-03",
    whatItConstrains:
      "Fast assembly of AI servers. The scarce parts, processors and memory, come from others.",
    chainPosition:
      "System integrators: designs and assembles servers and full racks.",
    scarceLayers: ["Chips & devices", "Process & packaging"],
    factors: { demand_inflection: 5, architecture_coupling: 2, chokepoint_severity: 1, supplier_concentration: 1, expansion_difficulty: 2, evidence_quality: 4, valuation_disconnect: 2, catalyst_timing: 2 },
    factorNotes: {},
    penalties: { dilution_financing: 2, governance: 4, geopolitics: 2, liquidity: 0, hype_risk: 3, accounting_quality: 4, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "Sales growth says nothing about control. One customer was 44% of last quarter's sales, and an open legal matter and a control weakness sit beside the record numbers.",
    evidence: [
      { claim: "Fiscal Q1 2027 sales $19.9B vs $5.0B a year earlier; gross margin 12.7% vs 17.5% in the prior quarter", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001375365/000137536526000026/exhibit991_20260930.htm" },
      { claim: "One data-center customer was 44% of revenue", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.benzinga.com/news/26/11/62849385/super-micro-computer-q1-2027-earnings-call-transcript" },
      { claim: "Its 10-Q says it received a grand jury subpoena seeking documents about individuals named in an indictment and about its compliance program", source: "Filing analysis", strength: "analysis", asOf: "2026-09-30", url: "https://www.crowdfundedwealth.com/articles/super-micro-smci-stock-10-q-fiscal-q1-2027-sales-indictment-sec-subpoena" },
      { claim: "Reported a material weakness in IT controls; operating cash flow was −$434M", source: "Filing analysis", strength: "analysis", asOf: "2026-09-30", url: "https://www.panabee.com/news/super-micro-computer-earnings-q1-2027" },
    ],
    weakeners: [
      "The largest customer moves to another assembler",
      "The legal matter leads to penalties or lost supply",
      "Price competition pushes margins back to single digits",
    ],
    nextChecks: [
      "Status of the control weakness in the next 10-Q",
      "Operating cash flow against reported profit",
      "Largest customer's share",
    ],
  },

  INTC: {
    name: "Intel",
    theme: "Processors & US chip manufacturing",
    layer: "Process & packaging",
    reviewed: "2026-12-30",
    lastResults: "2026-10-29",
    whatItConstrains:
      "Advanced chip factories in the United States, a possible second source for customers who want one outside Taiwan.",
    chainPosition:
      "Process & packaging: makes its own processors and is trying to become a manufacturer for others.",
    scarceLayers: ["Process & packaging", "Equipment & testing"],
    factors: { demand_inflection: 4, architecture_coupling: 2, chokepoint_severity: 3, supplier_concentration: 4, expansion_difficulty: 5, evidence_quality: 4, valuation_disconnect: 3, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 3, governance: 1, geopolitics: 1, liquidity: 0, hype_risk: 2, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 3 },
    marketMayMiss:
      "The foundry's revenue is mostly Intel paying itself. Outside customers brought in $411M of $6.7B last quarter, and the company said the latest rise was mainly a one-off.",
    evidence: [
      { claim: "Q3 2026 revenue $16.5B, up 21%; gross margin 43.0% vs 38.2%", source: "10-Q filing", strength: "primary", asOf: "2026-09-26", url: "https://www.sec.gov/Archives/edgar/data/50863/000005086326000191/intc-20260926.htm" },
      { claim: "Foundry lost $1.9B on $6.7B of revenue; outside customers were $411M, helped by a non-recurring item", source: "Earnings call transcript", strength: "media", asOf: "2026-09-26", url: "https://stockanalysis.com/stocks/intc/transcripts/714242-q3-2026/" },
      { claim: "Received $5.7B from the US government in 2025 and issued it shares; SoftBank invested $2.0B", source: "Company proxy statement", strength: "primary", asOf: "2025-12-27", url: "https://www.sec.gov/Archives/edgar/data/50863/000005086326000061/intc_courtesy-pdfa.pdf" },
    ],
    weakeners: [
      "No large outside customer commits to its newest processes",
      "Foundry losses continue and more shares are issued",
      "Processor share keeps going to AMD and Arm designs",
    ],
    nextChecks: [
      "Outside foundry revenue without one-off items",
      "A named customer with volume for the 18A or 14A process",
      "Quarterly foundry loss",
    ],
  },

  AMD: {
    name: "Advanced Micro Devices",
    theme: "AI processors & server CPUs",
    layer: "Chips & devices",
    reviewed: "2026-12-30",
    lastResults: "2026-11-03",
    whatItConstrains:
      "The main alternative to Nvidia for AI processors, plus a strong position in server CPUs.",
    chainPosition:
      "Chips & devices: designs processors and complete AI racks; manufacturing is done by others.",
    scarceLayers: ["Process & packaging", "Chips & devices"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 3, supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 3, governance: 0, geopolitics: 2, liquidity: 0, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "Part of its AI growth is paid for in shares. Large customers can earn warrants on up to about 320 million shares as they buy, so look at growth per share, not only growth.",
    evidence: [
      { claim: "Q3 2026 revenue $13.4B with data-center sales up 97%; gross margin 54%", source: "8-K results release", strength: "primary", asOf: "2026-09-26", url: "https://www.sec.gov/Archives/edgar/data/0000002488/000000248826000188/q32026991.htm" },
      { claim: "First Helios racks are running at large customers including Meta, Microsoft, OpenAI and Oracle", source: "Company prepared remarks", strength: "primary", asOf: "2026-09-26", url: "https://newsroom.amd.com/documents/2026/11/84f4476b-f064-4f0f-957c-fe484853e178.pdf" },
      { claim: "Customer warrants cover up to about 320 million shares; Q4 guidance is about $17B", source: "Filing analysis", strength: "analysis", asOf: "2026-09-26", url: "https://dicaria.com/insights/amd-q3-2026.html" },
    ],
    weakeners: [
      "Helios racks ramp slowly or have faults",
      "Customers build their own AI chips instead",
      "Supply of advanced packaging or memory limits shipments",
    ],
    nextChecks: [
      "Q4 revenue against about $17B",
      "Warrant cost and share count",
      "Gross margin as rack sales grow",
    ],
  },

  TSM: {
    name: "TSMC",
    theme: "Leading-edge chipmaking & packaging",
    layer: "Process & packaging",
    reviewed: "2026-12-30",
    whatItConstrains:
      "Most of the world's most advanced chips, and the packaging that joins processors to memory.",
    chainPosition:
      "Process & packaging: manufactures for Nvidia, AMD, Broadcom, Apple and others.",
    scarceLayers: ["Process & packaging"],
    factors: { demand_inflection: 5, architecture_coupling: 5, chokepoint_severity: 5, supplier_concentration: 5, expansion_difficulty: 5, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 4, liquidity: 0, hype_risk: 1, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "Its strength is widely known; its spending is the more useful signal. The size of its building plan shows how long customers have told it demand will last.",
    evidence: [
      { claim: "Q3 2026 revenue $46.7B, up 41% in dollars; gross margin 66.4% vs 67.7% in the prior quarter", source: "6-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001046179/000104617926000726/a3q26e_withguidancexfinal.htm" },
      { claim: "2026 capital budget $60–64B; spending for 2026–2028 expected to be significantly higher than the past three years", source: "Earnings call summary", strength: "media", asOf: "2026-09-30", url: "https://www.tipranks.com/stocks/tsm/earnings/q3-2026-report" },
      { claim: "High-performance computing, which includes AI, was 68% of revenue", source: "Reputable press", strength: "media", asOf: "2026-09-30", url: "https://finance.yahoo.com/markets/stocks/articles/taiwan-semiconductor-manufacturing-co-ltd-070030054.html" },
    ],
    weakeners: [
      "Conflict or trade limits affecting Taiwan",
      "AI orders fall after new factories are built",
      "Overseas factories dilute margins more than planned",
    ],
    nextChecks: [
      "Capital budget for 2027, due with January results",
      "Q4 gross margin against 65–67% guidance",
      "Monthly sales, published around the 10th",
    ],
  },

  ASML: {
    name: "ASML Holding",
    theme: "Lithography machines",
    layer: "Equipment & testing",
    reviewed: "2026-12-30",
    whatItConstrains:
      "The machines that print the smallest features on chips. No other company sells EUV systems.",
    chainPosition:
      "Equipment & testing: supplies every maker of leading-edge chips.",
    scarceLayers: ["Equipment & testing"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 5, supplier_concentration: 5, expansion_difficulty: 5, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 2 },
    factorNotes: {},
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 3, liquidity: 0, hype_risk: 1, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "It no longer reports quarterly orders, so its own capacity plan is the best signal. It now says 2027 and 2028 output will not meet demand.",
    evidence: [
      { claim: "Q3 2026 sales €11.7B; gross margin 57.5%; expects €14.2–15.2B in Q4", source: "6-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/937966/000162828026065813/pressreleasefinancialresul.htm" },
      { claim: "Raised 2026 sales guidance to €44–45B and said 2027–28 supply will not meet demand", source: "Trade press", strength: "media", asOf: "2026-09-30", url: "https://promptandpower.com/asml-earnings-q3-2026-supply-warning/" },
      { claim: "China was 23% of machine sales vs 42% a year earlier", source: "Reputable press", strength: "media", asOf: "2026-09-30", url: "https://www.stocktitan.net/articles/asml-q3-2026-earnings-ai-chip-machine-demand" },
    ],
    weakeners: [
      "Wider export limits on sales to China",
      "Chipmakers delay factories after a spending surge",
      "Its own suppliers cannot keep up with the ramp",
    ],
    nextChecks: [
      "Year-end backlog in the January results",
      "2027 output plan",
      "China share of sales",
    ],
  },

  /* ------------------------- Neocloud universe -------------------------- */
  // The layer logic: what neoclouds actually control is energized, grid-
  // connected data-center capacity — powered land + interconnects — which is
  // the scarce input. GPUs are allocatable; megawatts are not.

  CRWV: {
    name: "CoreWeave",
    theme: "AI cloud",
    layer: "System integrators",
    reviewed: "2026-12-30",
    lastResults: "2026-11-10",
    whatItConstrains:
      "Data centers full of AI processors, rented out under long contracts.",
    chainPosition:
      "System integrators: buys processors and leases sites, then sells computing time.",
    scarceLayers: ["Physical infrastructure", "System integrators"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: {},
    penalties: { dilution_financing: 5, governance: 1, geopolitics: 0, liquidity: 0, hype_risk: 3, accounting_quality: 1, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "It makes money before interest and loses it after. Last quarter's interest was about four times operating profit, so the cost of debt matters as much as demand.",
    evidence: [
      { claim: "Q3 2026 revenue $3.66B, up 168%; contracted revenue not yet delivered $132.3B", source: "10-Q filing", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm" },
      { claim: "Interest expense $846M against $207M operating profit; total debt about $46.9B, more than double the end of 2025", source: "Reputable press", strength: "media", asOf: "2026-09-30", url: "https://vestedfinance.com/blog/us-stocks/coreweave-q3-earnings-2026/" },
      { claim: "Two customers were about 54% of revenue; net loss $709M", source: "Filing analysis", strength: "analysis", asOf: "2026-09-30", url: "https://tradune.com/earnings/coreweave-q3-2026/" },
    ],
    weakeners: [
      "Lenders ask for more or stop lending",
      "A large customer cannot honour its contract",
      "Rental prices fall when contracts come up for renewal",
    ],
    nextChecks: [
      "Interest against operating profit each quarter",
      "Customer prepayments, which reduce borrowing",
      "Contracts starting on schedule",
    ],
  },


  IREN: {
    name: "IREN",
    theme: "AI cloud on owned power sites",
    layer: "Physical infrastructure",
    reviewed: "2026-12-30",
    lastResults: "2026-11-05",
    whatItConstrains:
      "Sites that already have grid power, which take years to replicate.",
    chainPosition:
      "Physical infrastructure: owns land and power, and now runs its own AI cloud on it.",
    scarceLayers: ["Physical infrastructure"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 4, supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 4, valuation_disconnect: 3, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 4, governance: 1, geopolitics: 0, liquidity: 1, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "It is no longer mainly a bitcoin miner: AI cloud was 88% of last quarter's revenue. But total revenue was slightly lower than a year ago, because mining shrank as AI grew.",
    evidence: [
      { claim: "Fiscal Q1 2027 revenue $228M: AI cloud $200M, bitcoin mining $28M", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://iren.gcs-web.com/static-files/8b5ff1cc-4a7c-444d-a3bf-bf5a621cf4b7" },
      { claim: "Net loss $263M; spent about $5B in the quarter and plans about $15B more this fiscal year", source: "Earnings call summary", strength: "media", asOf: "2026-09-30", url: "https://www.gurufocus.com/news/9178594/iren-ltd-iren-q1-2027-earnings-call-highlights-ai-cloud-revenue-nearly-triples-to-200-million-as-operating-arr-hits-1-billion" },
      { claim: "The filing shows $6.3B of contracted revenue not yet delivered; management cites a backlog above $20B, a broader measure", source: "10-Q filing", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/1878848/000187884826000066/iren-20260930.htm" },
    ],
    weakeners: [
      "Funding about $15B of spending requires many more shares",
      "Data halls are delivered late",
      "Bitcoin income disappears before AI income replaces it",
    ],
    nextChecks: [
      "Why the filed figure and the $20B backlog differ",
      "AI cloud revenue growth each quarter",
      "Share count",
    ],
  },

  APLD: {
    name: "Applied Digital",
    theme: "AI data-center landlord",
    layer: "Physical infrastructure",
    reviewed: "2026-12-30",
    lastResults: "2026-10-07",
    whatItConstrains:
      "Large data-center campuses with power, built for one tenant at a time.",
    chainPosition:
      "Physical infrastructure: builds campuses in several US states and leases them for about 15 years.",
    scarceLayers: ["Physical infrastructure"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 5, valuation_disconnect: 3, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 4, governance: 2, geopolitics: 0, liquidity: 1, hype_risk: 3, accounting_quality: 1, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "The $36B headline is spread over about 15 years and depends on buildings that mostly do not exist yet: 250 MW was running out of about 1,410 MW leased.",
    evidence: [
      { claim: "Fiscal Q1 2027 revenue $341.9M, up 322%; net loss to common shareholders $221.0M", source: "Company results release", strength: "primary", asOf: "2026-08-31", url: "https://www.nasdaq.com/press-release/applied-digital-reports-fiscal-first-quarter-2027-results-2026-10-07" },
      { claim: "Leases cover about 1.41 GW on five campuses, worth about $36B over their first terms", source: "Company results release", strength: "primary", asOf: "2026-08-31", url: "https://ir.applieddigital.com/_assets/_4c489316242fddfd74781595995684ad/appliedblockchaininc/news/2026-10-07_Applied_Digital_Reports_Fiscal_First_Quarter_2027__163.pdf" },
      { claim: "Total debt $6.4B, with over 80% due in fiscal 2031 or later", source: "Earnings call transcript", strength: "media", asOf: "2026-08-31", url: "https://www.fool.com/earnings/call-transcripts/2026/10/08/applied-digital-apld-q1-2027-earnings-call-transcript/" },
    ],
    weakeners: [
      "Buildings are finished late or over budget",
      "Its first large tenant, CoreWeave, runs into financing trouble",
      "New shares are issued faster than leases start paying",
    ],
    nextChecks: [
      "Megawatts running against megawatts leased",
      "Lease revenue without one-off tenant fit-out work",
      "Results due in early January",
    ],
  },

  CIFR: {
    name: "Cipher Digital",
    theme: "AI data-center landlord",
    layer: "Physical infrastructure",
    reviewed: "2026-12-30",
    lastResults: "2026-11-02",
    whatItConstrains:
      "Texas sites with power, being turned from bitcoin mining into AI data centers.",
    chainPosition:
      "Physical infrastructure: builds and leases data centers to cloud and AI companies.",
    scarceLayers: ["Physical infrastructure"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 4, valuation_disconnect: 3, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 4, governance: 1, geopolitics: 0, liquidity: 1, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "Do not mistake the contracts for current income. Quarterly revenue is $27M and falling as mining winds down; lease income has only just begun.",
    evidence: [
      { claim: "Q3 2026 revenue $26.7M, down 63% on a year earlier", source: "10-Q filing", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/1819989/000181998926000050/cifr-20260930.htm" },
      { claim: "First data-center lease revenue recorded; Barber Lake contracts extended to 20 years, worth about $9.1B", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://investors.cipherdigital.com/news-releases/news-release-details/cipher-digital-provides-third-quarter-2026-business-update" },
      { claim: "$4.5B of project debt that does not reach the parent, plus $2.2B of convertible notes", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://finance.yahoo.com/quote/3A9.F/earnings/3A9.F-Q3-2026-earnings_call-723634.html" },
    ],
    weakeners: [
      "Data halls open late and rent starts later",
      "Convertible notes turn into many new shares",
      "Fluidstack, a young company, cannot pay, and Google's support covers only part",
    ],
    nextChecks: [
      "Lease revenue each quarter",
      "Data halls handed over at Barber Lake and Black Pearl",
      "Share count after note conversions",
    ],
  },

  WULF: {
    name: "TeraWulf",
    theme: "AI data-center landlord",
    layer: "Physical infrastructure",
    reviewed: "2026-12-30",
    lastResults: "2026-11-06",
    whatItConstrains:
      "Large sites with power in New York and Kentucky, leased to AI companies.",
    chainPosition:
      "Physical infrastructure: owns and operates data-center campuses; bitcoin mining is winding down.",
    scarceLayers: ["Physical infrastructure"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 5, valuation_disconnect: 3, catalyst_timing: 4 },
    factorNotes: {},
    penalties: { dilution_financing: 5, governance: 1, geopolitics: 0, liquidity: 1, hype_risk: 3, accounting_quality: 1, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "The tenants improved, and so did the cost to shareholders. The share count is up about 43% in a year, and debt is about $5.7B against $76M of quarterly revenue.",
    evidence: [
      { claim: "Lease revenue $63.0M, about 83% of Q3 2026 revenue; 102 MW running and 336 MW under construction at Lake Mariner", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001083301/000162828026071306/a_wulfearningsreleaseq32026.htm" },
      { claim: "20-year lease with Anthropic for about 401 MW, worth about $19B; agreed to sell its Abernathy stake for about $530M", source: "8-K results release", strength: "primary", asOf: "2026-06-30", url: "https://www.sec.gov/Archives/edgar/data/0001083301/000108330126000162/a_wulfearningsreleaseq22026.htm" },
      { claim: "839 MW contracted in total; about $5.7B of debt", source: "Filing analysis", strength: "analysis", asOf: "2026-09-30", url: "https://sec-api.io/insights/terawulf-wulf-q3-2026-earnings-76-2m-revenue-839-mw-contracted-and-5-7bn-of-debt-sec-filing-analysis" },
      { claim: "Diluted share count 574 million, up about 43% on a year earlier", source: "10-Q filing", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/1083301/000162828026071671/wulf-20260930.htm" },
    ],
    weakeners: [
      "Project loans for the Anthropic site cost more than planned",
      "Construction at Lake Mariner slips",
      "More share issues outrun lease income",
    ],
    nextChecks: [
      "Lease revenue and megawatts running",
      "Terms of the Anthropic project loan",
      "Share count each quarter",
    ],
  },


  AXTI: {
    name: "AXT Inc",
    theme: "Indium phosphide substrates",
    layer: "Materials & consumables",
    reviewed: "2026-12-30",
    lastResults: "2026-10-30",
    whatItConstrains:
      "Indium phosphide (InP) substrates, the wafers that high-speed lasers are grown on. Laser makers cannot expand without them.",
    chainPosition:
      "Materials & consumables: compound-semiconductor substrates, made mainly by its Chinese subsidiary Tongmei.",
    scarceLayers: ["Materials & consumables"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 4, supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 4, valuation_disconnect: 2, catalyst_timing: 4 },
    factorNotes: { catalyst_timing: "Permit approvals move individual quarters" },
    penalties: { dilution_financing: 3, governance: 1, geopolitics: 4, liquidity: 1, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "Demand is no longer the open question. Shipping is: its InP is made in China and needs export permits, so a quarter can miss with a full order book.",
    evidence: [
      { claim: "Q3 2026 revenue $73.4M vs $28.0M a year earlier; gross margin 56.0% vs 22.3%", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001051627/000143774926033941/ex_1013304.htm" },
      { claim: "InP revenue $54.3M; capacity doubled by August, with a plan to double again in 2027", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.fool.com/earnings/call-transcripts/2026/10/30/axt-axti-q3-2026-earnings-call-transcript/" },
      { claim: "Cut its Q4 2025 outlook because fewer export permits were issued than expected", source: "8-K filing", strength: "primary", asOf: "2025-12-31", url: "https://www.sec.gov/Archives/edgar/data/1051627/000121390026002690/ea027235801ex99-1_axtinc.htm" },
      { claim: "Raised $632.5M in April 2026 to expand InP capacity", source: "8-K results release", strength: "primary", asOf: "2026-03-31", url: "https://www.sec.gov/Archives/edgar/data/0001051627/000143774926014204/ex_906119.htm" },
    ],
    weakeners: [
      "Export permits are delayed or refused",
      "Rivals' expansions arrive together and prices fall",
      "New shares keep growing faster than output per share",
    ],
    nextChecks: [
      "InP revenue and what was held back by permits",
      "Backlog and customer prepayments (Lumentum paid $43.5M up front)",
      "Share count against capacity growth",
    ],
  },

  SNDK: {
    name: "Sandisk",
    theme: "NAND flash / data-center storage",
    layer: "Chips & devices",
    reviewed: "2026-12-30",
    lastResults: "2026-10-29",
    whatItConstrains:
      "NAND flash supply. AI inference needs far more fast storage, and only a handful of companies make NAND.",
    chainPosition:
      "Chips & devices: NAND flash and SSDs for data centers, devices and consumers.",
    scarceLayers: ["Chips & devices"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: {  },
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 0, hype_risk: 3, accounting_quality: 0, cyclicality: 5, alternative_design_risk: 1 },
    marketMayMiss:
      "An 85% gross margin is what a shortage looks like, not a normal year. The question is how much the long-term agreements protect when the cycle turns.",
    evidence: [
      { claim: "Fiscal Q1 2027 revenue $11.0B, up 23% on the prior quarter; gross margin 85.0%", source: "Company results release", strength: "primary", asOf: "2026-10-02", url: "https://www.sandisk.com/company/newsroom/press-releases/2026/2026-10-29-sandisk-reports-fiscal-first-quarter-2027-financial-results" },
      { claim: "Data-center revenue $4.8B vs $269M a year earlier", source: "Company results release", strength: "primary", asOf: "2026-10-02", url: "https://www.sandisk.com/company/newsroom/press-releases/2026/2026-10-29-sandisk-reports-fiscal-first-quarter-2027-financial-results" },
      { claim: "About half of fiscal 2027 output and two-thirds of 2028 is under long-term agreements", source: "Earnings call transcript", strength: "media", asOf: "2026-10-02", url: "https://www.fool.com/earnings/call-transcripts/2026/10/30/sandisk-sndk-q1-2027-earnings-call-transcript/" },
    ],
    weakeners: [
      "NAND makers add capacity and prices reverse, as in every past cycle",
      "Customers renegotiate long-term agreements in a downturn",
      "Data-center growth slows after the current buildout",
    ],
    nextChecks: [
      "Contract price trend and supplier capex",
      "Floor prices and penalties in the long-term agreements",
      "Receivables growing faster than revenue",
    ],
  },

  GOOGL: {
    name: "Alphabet",
    theme: "Cloud, custom AI chips (TPU)",
    layer: "Downstream demand",
    reviewed: "2026-12-30",
    lastResults: "2026-10-28",
    whatItConstrains:
      "One of the few buyers large enough to set the pace for the whole chain, and one of the few with its own AI chip.",
    chainPosition:
      "Downstream demand: a hyperscaler that also designs TPUs and has begun selling them to outside customers.",
    scarceLayers: ["Chips & devices", "Physical infrastructure"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: {  },
    penalties: { dilution_financing: 1, governance: 1, geopolitics: 1, liquidity: 0, hype_risk: 2, accounting_quality: 0, cyclicality: 1, alternative_design_risk: 1 },
    marketMayMiss:
      "Watch it as a signal as much as a stock. Its capex guidance is next year's order book for optics, memory and power suppliers.",
    evidence: [
      { claim: "Q3 2026 Cloud revenue $30.7B, up 103%; TPU system sales were a meaningful contributor", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001652044/000165204426000080/googexhibit991q32026.htm" },
      { claim: "Quarterly capex of $51.4B left free cash flow at −$9.1B", source: "Trade press", strength: "media", asOf: "2026-09-30", url: "https://convergedigest.com/alphabet-q3-2026-google-cloud-ai-infrastructure-revenue/" },
      { claim: "Cloud backlog $561B; 2026 capex target $195–205B", source: "Trade press", strength: "media", asOf: "2026-09-30", url: "https://www.thestreet.com/latest-news/alphabet-inc-q3-2026-earnings-call-stock-forecast" },
    ],
    weakeners: [
      "AI spending outruns the revenue it brings in",
      "A few very large AI customers cannot honour their contracts",
      "Search weakens as people ask AI assistants instead",
    ],
    nextChecks: [
      "Capex guidance for 2027",
      "Free cash flow, not only operating profit",
      "How much of the cloud backlog comes from a few customers",
    ],
  },

  SPCX: {
    name: "SpaceX",
    theme: "Launch, satellite broadband, AI compute",
    layer: "Launch",
    chain: "space",
    reviewed: "2026-12-30",
    lastResults: "2026-10-20",
    whatItConstrains:
      "Launch capacity. Most satellite operators, including its competitors, need a ride to orbit, and it flies far more often than anyone else.",
    chainPosition:
      "Launch: rockets, plus the Starlink network and a fast-growing AI compute business on top.",
    scarceLayers: ["Launch", "Spectrum & licences"],
    factors: { demand_inflection: 4, architecture_coupling: 4, chokepoint_severity: 5, supplier_concentration: 4, expansion_difficulty: 5, evidence_quality: 4, valuation_disconnect: 1, catalyst_timing: 3 },
    factorNotes: {  },
    penalties: { dilution_financing: 2, governance: 3, geopolitics: 2, liquidity: 0, hype_risk: 4, accounting_quality: 1, cyclicality: 0, alternative_design_risk: 1 },
    marketMayMiss:
      "It is now three businesses with different economics. AI compute brought in more than Starlink in Q3 2026, so valuing it as a rocket company misses most of the picture.",
    evidence: [
      { claim: "Q3 2026 revenue $14.6B, up 161%; first Starship mission carrying paying satellites flown", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf" },
      { claim: "Connectivity revenue $5.25B, up 69%; launch $1.77B; special committees formed to discuss a Tesla merger", source: "Reputable press", strength: "media", asOf: "2026-09-30", url: "https://www.cnbc.com/2026/10/20/spacex-spcx-earnings-live-updates-q3-2026html.html" },
    ],
    weakeners: [
      "A merger with Tesla on terms that hurt outside shareholders",
      "AI compute rental prices fall while spending continues",
      "A Starship failure grounds the fleet",
    ],
    nextChecks: [
      "Revenue and capex by segment, especially AI",
      "Terms of any related-party deal",
      "Starship launch cadence",
    ],
  },

  SIVE: {
    name: "Sivers Semiconductors",
    theme: "Laser arrays for silicon photonics",
    layer: "Modules & subsystems",
    reviewed: "2026-12-30",
    lastResults: "2026-11-30",
    whatItConstrains:
      "It hopes to supply laser arrays for co-packaged optics. Today it is a small supplier trying to qualify, not a bottleneck.",
    chainPosition:
      "Modules & subsystems: photonic lasers and wireless chips; listed in Stockholm.",
    scarceLayers: ["Modules & subsystems"],
    factors: { demand_inflection: 3, architecture_coupling: 2, chokepoint_severity: 2, supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 3, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: {  },
    penalties: { dilution_financing: 4, governance: 1, geopolitics: 1, liquidity: 3, hype_risk: 4, accounting_quality: 0, cyclicality: 1, alternative_design_risk: 2 },
    marketMayMiss:
      "A pipeline is not a backlog. The company cites a $1.6B five-year pipeline, but disclosed orders of $16.4M, about one hundredth of it.",
    evidence: [
      { claim: "Q3 2026 sales SEK 30.8M with adjusted EBITDA of SEK −49.5M", source: "Company interim report", strength: "primary", asOf: "2026-09-30", url: "https://www.sivers-semiconductors.com/2026/11/30/vickram-vathulyas-letter-to-shareholders-interim-report-q3-2026/" },
      { claim: "$175M of the pipeline has reached product or ramp stage; $16.4M in disclosed orders", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://www.tmcnet.com/usubmit/2026/11/30/10488354.htm" },
      { claim: "Its lasers go into GlobalFoundries reference designs, which is a collaboration rather than an order", source: "Company announcement", strength: "primary", asOf: "2026-06-02", url: "https://www.prnewswire.com/news-releases/sivers--globalfoundries-advance-ai-data-center-optical-solutions-302788035.html" },
    ],
    weakeners: [
      "Customers finish qualification and choose a larger laser maker",
      "Losses require more share issues before volume arrives",
      "Co-packaged optics takes off later than planned",
    ],
    nextChecks: [
      "Orders disclosed, not pipeline",
      "Cash left and how many quarters it lasts",
      "Whether Q4 revenue rises as promised",
    ],
  },

  SOI: {
    name: "Soitec",
    theme: "Photonics-SOI wafers",
    layer: "Materials & consumables",
    reviewed: "2026-12-30",
    lastResults: "2026-11-18",
    whatItConstrains:
      "Photonics-SOI wafers, the starting material for silicon-photonics chips in optical links.",
    chainPosition:
      "Materials & consumables: engineered wafers sold to foundries; listed in Paris.",
    scarceLayers: ["Materials & consumables"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 4, supplier_concentration: 5, expansion_difficulty: 4, evidence_quality: 4, valuation_disconnect: 3, catalyst_timing: 3 },
    factorNotes: {  },
    penalties: { dilution_financing: 1, governance: 0, geopolitics: 1, liquidity: 1, hype_risk: 2, accounting_quality: 0, cyclicality: 3, alternative_design_risk: 1 },
    marketMayMiss:
      "Two companies in one. AI photonics is booming while its phone-related wafers are still working through excess stock, so the total hides both.",
    evidence: [
      { claim: "Customers committed about $1.2B under multi-year contracts and paid €86M in advance", source: "Company half-year report", strength: "primary", asOf: "2026-09-30", url: "https://www.soitec.com/docs/default-source/financial-reports/2026-2027/soitec_2026_rfs_en.pdf" },
      { claim: "Half-year revenue €317M, up 37% as reported; Photonics-SOI about $125M vs about $50M", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://www.globenewswire.com/news-release/2026/11/18/3406029/0/en/soitec-reports-second-quarter-revenue-and-half-year-results-of-fiscal-year-2027.html" },
    ],
    weakeners: [
      "Phone-wafer inventory correction lasts longer",
      "Customers reserved more than they need and cut back later",
      "Other wafer makers win photonics qualification",
    ],
    nextChecks: [
      "Photonics-SOI revenue against the $300M full-year target",
      "RF-SOI (phone) recovery",
      "Capacity added in Bernin and Singapore",
    ],
  },

  SMTC: {
    name: "Semtech",
    theme: "Signal chips for optical and copper links",
    layer: "Chips & devices",
    reviewed: "2026-12-30",
    lastResults: "2026-11-23",
    whatItConstrains:
      "Small analog chips that clean up and drive high-speed signals inside optical modules and active copper cables.",
    chainPosition:
      "Chips & devices: analog signal chips (FiberEdge, CopperEdge) plus LoRa wireless.",
    scarceLayers: ["Chips & devices"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 2, supplier_concentration: 3, expansion_difficulty: 2, evidence_quality: 4, valuation_disconnect: 2, catalyst_timing: 4 },
    factorNotes: {  },
    penalties: { dilution_financing: 1, governance: 0, geopolitics: 1, liquidity: 0, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "It wins on both sides of the copper-versus-light debate, but many firms can design such chips. Growth is proven; a lasting hold is not.",
    evidence: [
      { claim: "Fiscal Q3 2027 revenue $423.0M, up 58%; gross margin 58.6% vs 51.9%", source: "8-K results release", strength: "primary", asOf: "2026-10-25", url: "https://www.sec.gov/Archives/edgar/data/88941/000008894126000045/smtc-10252026x8k991.htm" },
      { claim: "Data-center revenue $145M, up 158%", source: "Reputable press", strength: "media", asOf: "2026-10-25", url: "https://www.investing.com/news/company-news/semtech-q327-slides-data-center-surge-drives-record-results-93CH-5046648" },
    ],
    weakeners: [
      "Larger chip makers bundle the same function",
      "Customers move straight to co-packaged optics",
      "Expectations already assume the growth",
    ],
    nextChecks: [
      "Data-center revenue against the guided increase",
      "Number of large customers for CopperEdge",
      "Gross margin as volume grows",
    ],
  },

  MTSI: {
    name: "MACOM Technology",
    theme: "Analog and photonic chips",
    layer: "Chips & devices",
    reviewed: "2026-12-30",
    lastResults: "2026-11-05",
    whatItConstrains:
      "High-speed analog chips, photodetectors and lasers for optical links, made partly in its own fabs.",
    chainPosition:
      "Chips & devices: supplies module makers, defence and telecom.",
    scarceLayers: ["Chips & devices"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 5, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: {  },
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 0, hype_risk: 2, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 1 },
    marketMayMiss:
      "Defence and telecom make it steadier than pure optics names. The cost is that it grows more slowly when optics runs hot.",
    evidence: [
      { claim: "Fiscal Q4 2026 revenue $424.8M, up 62.7%; gross margin 59.9% vs 54.5%", source: "8-K results release", strength: "primary", asOf: "2026-10-02", url: "https://www.sec.gov/Archives/edgar/data/0001493594/000149359426000041/ex99_1earningsreleaseq4fy26.htm" },
      { claim: "Book-to-bill 1.4 for the quarter and 1.5 for the year, with record backlog", source: "Earnings call transcript", strength: "media", asOf: "2026-10-02", url: "https://www.fool.com/earnings/call-transcripts/2026/11/05/macom-mtsi-q4-2026-earnings-call-transcript/" },
    ],
    weakeners: [
      "Module makers design in cheaper alternatives",
      "Orders were pulled forward by shortage fears",
      "Its lasers miss the quality needed for new optics",
    ],
    nextChecks: [
      "Book-to-bill staying above 1",
      "Progress of continuous-wave lasers",
      "Data-center share of revenue",
    ],
  },

  AMKR: {
    name: "Amkor Technology",
    theme: "Outsourced advanced packaging",
    layer: "Process & packaging",
    reviewed: "2026-12-30",
    lastResults: "2026-10-26",
    whatItConstrains:
      "Outsourced chip packaging and testing. When TSMC's own packaging lines are full, some of the work comes here.",
    chainPosition:
      "Process & packaging: the largest US-headquartered packaging and test company.",
    scarceLayers: ["Process & packaging"],
    factors: { demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 5, valuation_disconnect: 3, catalyst_timing: 3 },
    factorNotes: {  },
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 2, liquidity: 0, hype_risk: 1, accounting_quality: 0, cyclicality: 3, alternative_design_risk: 1 },
    marketMayMiss:
      "It is the overflow, not the gate. Gross margin near 18% says customers still have choices, even while AI packaging grows quickly.",
    evidence: [
      { claim: "2026 capex of about $2.5B, mostly for the Arizona plant", source: "10-Q filing", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001047127/000104712726000052/amkr-20260930.htm" },
      { claim: "Q3 2026 sales $1.99B with gross profit of $364M", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://ir.amkor.com/static-files/f3bab1a5-97b1-42fe-a1d8-c2f293d2cef2" },
      { claim: "Computing revenue up 37%; ten customers are 66% of sales", source: "Earnings call transcript", strength: "media", asOf: "2026-09-30", url: "https://www.fool.com/earnings/call-transcripts/2026/10/26/amkor-amkr-q3-2026-earnings-call-transcript/" },
    ],
    weakeners: [
      "TSMC expands enough to keep the work in-house",
      "Phone demand stays weak",
      "The Arizona plant opens before customers commit",
    ],
    nextChecks: [
      "Gross margin moving above 20%",
      "Customer advances for new capacity",
      "Arizona phase-one timing (end of 2027)",
    ],
  },

  ASTS: {
    name: "AST SpaceMobile",
    theme: "Satellite-to-phone broadband",
    layer: "Satellite network",
    chain: "space",
    reviewed: "2026-12-30",
    lastResults: "2026-11-09",
    whatItConstrains:
      "Large satellites that connect ordinary phones, using spectrum shared by mobile operators. The service is only starting.",
    chainPosition:
      "Satellite network: designs and builds its own satellites and depends on others to launch them.",
    scarceLayers: ["Spectrum & licences", "Launch"],
    factors: { demand_inflection: 3, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 5, evidence_quality: 3, valuation_disconnect: 1, catalyst_timing: 4 },
    factorNotes: {  },
    penalties: { dilution_financing: 3, governance: 1, geopolitics: 1, liquidity: 0, hype_risk: 4, accounting_quality: 0, cyclicality: 0, alternative_design_risk: 3 },
    marketMayMiss:
      "Its scarce inputs belong to others: launches come partly from SpaceX, which is also a rival. The gap between satellites promised and satellites flying is the number to watch.",
    evidence: [
      { claim: "Plans intermittent US service before the end of 2026 and over 100 satellites launched during 2027 and 2028", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001780312/000119312526453758/asts-ex99_1.htm" },
      { claim: "Q3 2026 revenue $42.3M against operating expenses of $211.0M; about $3.2B in cash", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://www.nasdaq.com/press-release/ast-spacemobile-provides-business-update-and-third-quarter-2026-results-2026-11-09" },
      { claim: "In May 2026 it targeted about 45 satellites in orbit by year-end; it had 13 in August", source: "8-K results release", strength: "primary", asOf: "2026-03-31", url: "https://www.sec.gov/Archives/edgar/data/0001780312/000119312526216946/asts-ex99_1.htm" },
    ],
    weakeners: [
      "Launch delays push service out again",
      "SpaceX's own phone service gets there first",
      "More shares are sold before revenue covers costs",
    ],
    nextChecks: [
      "Satellites in orbit against the plan",
      "Revenue from subscribers rather than equipment",
      "Cash used per quarter",
    ],
  },

  RKLB: {
    name: "Rocket Lab",
    theme: "Small launch, satellites, Neutron rocket",
    layer: "Launch",
    chain: "space",
    reviewed: "2026-12-30",
    lastResults: "2026-11-09",
    whatItConstrains:
      "Reliable small launches today, and possibly a second medium-size rocket for customers who do not want to depend on SpaceX.",
    chainPosition:
      "Launch: Electron rockets, satellite building, and the Neutron rocket in development.",
    scarceLayers: ["Launch"],
    factors: { demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 4, expansion_difficulty: 5, evidence_quality: 4, valuation_disconnect: 1, catalyst_timing: 4 },
    factorNotes: {  },
    penalties: { dilution_financing: 3, governance: 1, geopolitics: 1, liquidity: 0, hype_risk: 4, accounting_quality: 0, cyclicality: 1, alternative_design_risk: 1 },
    marketMayMiss:
      "Sixteen Neutron missions are sold before the rocket has flown. That is real demand, but also a promise that depends on one first flight.",
    evidence: [
      { claim: "Q3 2026 revenue $268M; backlog $3.57B, up 52% in one quarter", source: "8-K results release", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001819994/000181999426000073/rklb-11092026ex991.htm" },
      { claim: "A tank manufacturing flaw moved Neutron's first launch to 2027", source: "10-Q filing", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001819994/000181999426000074/rklb-20260930.htm" },
      { claim: "An acquisition of Iridium worth about $8.0B is pending", source: "Filing analysis", strength: "analysis", asOf: "2026-09-30", url: "https://sec-api.io/insights/rocket-lab-rklb-q3-2026-earnings-3-57bn-backlog-neutron-moved-to-2027-and-the-pending-iridium-deal-sec-filing-analysis" },
    ],
    weakeners: [
      "Neutron slips again or fails on its first flight",
      "The Iridium deal adds debt or shares at a bad time",
      "SpaceX cuts prices",
    ],
    nextChecks: [
      "Neutron test milestones",
      "How much backlog turns into revenue within 12 months",
      "Terms and funding of the Iridium purchase",
    ],
  },

  MP: {
    name: "MP Materials",
    theme: "Rare earths and magnets",
    layer: "Rare-earth refining & magnets",
    chain: "robotics",
    reviewed: "2026-12-30",
    lastResults: "2026-11-05",
    whatItConstrains:
      "Rare-earth magnets made outside China. Motors in robots, cars and missiles need them, and most refining is done in China.",
    chainPosition:
      "Rare-earth refining & magnets: a California mine, refining, and a magnet plant in Texas.",
    scarceLayers: ["Rare-earth refining & magnets"],
    factors: { demand_inflection: 4, architecture_coupling: 4, chokepoint_severity: 4, supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 4, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: {  },
    penalties: { dilution_financing: 2, governance: 1, geopolitics: 2, liquidity: 0, hype_risk: 2, accounting_quality: 0, cyclicality: 3, alternative_design_risk: 1 },
    marketMayMiss:
      "The US government guarantees a floor price, which protects the downside and makes policy the biggest single risk. Robots are a small, later part of its demand.",
    evidence: [
      { claim: "Magnet revenue $18.6M in Q3 2026; GM qualification completed, with sales starting in Q4", source: "Company results release", strength: "primary", asOf: "2026-09-30", url: "https://mpmaterials.com/news/mp-materials-reports-third-quarter-2026-results/" },
      { claim: "A 10-year government price floor of $110/kg for its main product", source: "10-Q filing", strength: "primary", asOf: "2025-06-30", url: "https://www.sec.gov/Archives/edgar/data/1801368/000180136825000028/mp-20250630.htm" },
      { claim: "Apple agreed to prepay $200M for magnets", source: "10-Q filing", strength: "primary", asOf: "2025-09-30", url: "https://www.sec.gov/Archives/edgar/data/1801368/000180136825000054/mp-20250930.htm" },
    ],
    weakeners: [
      "Policy support is reduced or challenged",
      "China loosens exports and prices fall",
      "The magnet plant ramps slowly",
    ],
    nextChecks: [
      "Magnet volumes and GM deliveries",
      "Profit without government price support",
      "New customers beyond GM and Apple",
    ],
  },

  NBIS: {
    name: "Nebius Group",
    theme: "Neocloud / GPU cloud",
    layer: "System integrators",
    reviewed: "2026-12-30",
    lastResults: "2026-11-12",
    whatItConstrains:
      "AI cloud capacity that is already powered and contracted, with customers now paying much of the building cost in advance.",
    chainPosition:
      "System integrator: a full-stack AI cloud with its own data centers and software.",
    scarceLayers: ["Physical infrastructure", "System integrators"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 3, supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 4, valuation_disconnect: 2, catalyst_timing: 3 },
    factorNotes: { evidence_quality: "Large contracts and cash are visible in filings; some figures here come from third-party analysis" },
    penalties: { dilution_financing: 4, governance: 2, geopolitics: 1, liquidity: 0, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "It used to stand out for having little debt. That has changed: it borrowed heavily in 2026, so judge it on prepayments and contract quality instead of a clean balance sheet.",
    evidence: [
      { claim: "$7.4B in cash at the end of Q3 2026", source: "6-K shareholder letter", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001513845/000110465926126008/tm2629571d1_ex99-2.htm" },
      { claim: "Issued $5.75B of convertible notes in August and sold about $1.0B of shares in the quarter", source: "Company shareholder letter", strength: "primary", asOf: "2026-09-30", url: "https://assets.nebius.com/assets/5bc733ff-bed7-415c-af10-74ce7881a764/Nebius-SHL-2026-Q3.pdf" },
      { claim: "$38.7B of contracted revenue, $14.2B of debt, and three customers at 70% of revenue", source: "Filing analysis", strength: "analysis", asOf: "2026-09-30", url: "https://sec-api.io/insights/nebius-group-nbis-q3-2026-earnings-980-8m-revenue-38-7bn-rpo-and-a-12bn-to-13bn-2027-outlook-sec-filing-analysis" },
    ],
    weakeners: [
      "A top customer delays or renegotiates",
      "New sites get power later than promised",
      "Refinancing costs rise while GPUs lose value",
    ],
    nextChecks: [
      "Share of new contracts with prepayment",
      "Debt and share count each quarter",
      "Contracted power against power actually running (5 GW target for year-end 2026)",
    ],
  },

  LITE: {
    name: "Lumentum Holdings",
    theme: "Lasers for optical links",
    layer: "Modules & subsystems",
    reviewed: "2026-12-30",
    lastResults: "2026-11-02",
    whatItConstrains:
      "Indium phosphide lasers for AI optical links. Demand exceeds what its fabs can make, so output is being allocated.",
    chainPosition:
      "Modules & subsystems: laser chips from its own fabs, plus modules and optical switches.",
    scarceLayers: ["Modules & subsystems", "Materials & consumables"],
    factors: { demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 4, supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 4, valuation_disconnect: 2, catalyst_timing: 4 },
    factorNotes: {  },
    penalties: { dilution_financing: 1, governance: 0, geopolitics: 2, liquidity: 0, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "The market now understands the laser shortage. Less discussed is that it depends in turn on indium phosphide wafers, where export rules can stop supply.",
    evidence: [
      { claim: "Fiscal Q1 2027 revenue $1.26B with a 51.0% gross margin; next quarter guided to about $1.6B", source: "Company results release", strength: "primary", asOf: "2026-09-26", url: "https://www.nasdaq.com/press-release/lumentum-announces-first-quarter-fiscal-year-2027-financial-results-2026-11-02" },
      { claim: "Two end customers made up 37% and 11% of revenue", source: "Filing analysis", strength: "analysis", asOf: "2026-09-26", url: "https://www.tamtam.ai/c/lumentum/account-plan" },
      { claim: "Prepaid AXT $43.5M under a long-term substrate agreement", source: "Reputable press", strength: "media", asOf: "2026-09-30", url: "https://finance.yahoo.com/markets/stocks/articles/axt-inc-axti-q3-2026-051427692.html" },
    ],
    weakeners: [
      "Rivals' laser capacity arrives in 2027 and prices ease",
      "Its largest customer slows orders",
      "Indium phosphide supply is interrupted",
    ],
    nextChecks: [
      "Laser output, which limits revenue",
      "Customer concentration in the 10-Q",
      "First co-packaged optics deliveries (first half of 2027)",
    ],
  },

  AAOI: {
    name: "Applied Optoelectronics",
    theme: "Optical transceivers",
    layer: "Modules & subsystems",
    reviewed: "2026-12-30",
    lastResults: "2026-11-05",
    whatItConstrains:
      "Extra supply of optical transceivers for a tight market. It adds capacity to a scarce layer but does not control it.",
    chainPosition:
      "Modules & subsystems: transceivers with in-house lasers, plus cable-TV network gear.",
    scarceLayers: ["Modules & subsystems"],
    factors: { demand_inflection: 5, architecture_coupling: 3, chokepoint_severity: 2, supplier_concentration: 2, expansion_difficulty: 3, evidence_quality: 4, valuation_disconnect: 2, catalyst_timing: 4 },
    factorNotes: { chokepoint_severity: "Supplies a tight layer but competes against larger incumbents" },
    penalties: { dilution_financing: 4, governance: 1, geopolitics: 1, liquidity: 0, hype_risk: 4, accounting_quality: 1, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "The growth is real and so is the concentration. Three customers are about 92% of revenue, and one distributor owes more than half of everything it is owed.",
    evidence: [
      { claim: "One distributor, Digicomm, is 56.7% of receivables; operations used $76.7M of cash in nine months", source: "10-Q filing", strength: "primary", asOf: "2026-09-30", url: "https://www.sec.gov/Archives/edgar/data/0001158114/000143774926035282/aaoi20260930_10q.htm" },
      { claim: "Q3 2026 revenue $269.9M, up 127.5%; three customers at 41%, 28% and 23%", source: "Reputable press", strength: "media", asOf: "2026-09-30", url: "https://sg.finance.yahoo.com/news/applied-optoelectronics-inc-aaoi-q3-111025689.html" },
    ],
    weakeners: [
      "One of three customers pauses",
      "The distributor pays late",
      "Chinese rivals undercut on price",
      "Growth is funded by issuing shares",
    ],
    nextChecks: [
      "Cash collected from Digicomm",
      "Operating cash flow turning positive",
      "800G and 1.6T revenue, not announcements",
    ],
  },

  NVDA: {
    name: "NVIDIA",
    theme: "AI accelerators / platform",
    layer: "Chips & devices",
    reviewed: "2026-12-30",
    lastResults: "2026-11-17",
    whatItConstrains:
      "The leading AI computing platform. Its own output is limited by others: packaging, memory and, at the customer's end, power.",
    chainPosition:
      "Chips & devices: accelerators and networking with a full software stack (CUDA).",
    scarceLayers: ["Process & packaging", "Chips & devices", "Physical infrastructure"],
    factors: { demand_inflection: 5, architecture_coupling: 5, chokepoint_severity: 4, supplier_concentration: 5, expansion_difficulty: 4, evidence_quality: 5, valuation_disconnect: 1, catalyst_timing: 3 },
    factorNotes: { valuation_disconnect: "The most-watched stock on earth; the layer logic is fully priced", evidence_quality: "Filing-grade evidence is abundant" },
    penalties: { dilution_financing: 0, governance: 0, geopolitics: 3, liquidity: 0, hype_risk: 3, accounting_quality: 0, cyclicality: 2, alternative_design_risk: 2 },
    marketMayMiss:
      "Read its supply commitments. They tripled in half a year, mostly for memory, which tells you what it is most afraid of running short of.",
    evidence: [
      { claim: "Fiscal Q3 2027 revenue $115.8B, up 103%; data center $107.6B", source: "8-K results release", strength: "primary", asOf: "2026-10-25", url: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm" },
      { claim: "Supply commitments rose from $119B to $279B in one quarter", source: "10-Q filing", strength: "primary", asOf: "2026-07-26", url: "https://www.sec.gov/Archives/edgar/data/0001045810/000104581026000075/nvda-20260726.htm" },
      { claim: "Commitments reached $390B, mainly for multi-year memory supply", source: "CFO commentary", strength: "primary", asOf: "2026-10-25", url: "https://in.marketscreener.com/news/nvidia-third-quarter-2027-cfo-commentary-ce785edcdc81f420" },
    ],
    weakeners: [
      "Customers' own chips take a larger share",
      "AI spending pauses while commitments remain",
      "Export rules tighten again",
    ],
    nextChecks: [
      "Capex guidance of the largest cloud companies",
      "Supply commitments and inventory",
      "Revenue share of the top direct customers",
    ],
  },
};
