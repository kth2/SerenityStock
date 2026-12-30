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
    whatItConstrains:
      "Power delivery and liquid-cooling capacity for high-density AI racks — the physical layer every deployment must pass through.",
    chainPosition:
      "Physical infrastructure: power management, thermal management, and cooling distribution for data centers.",
    scarceLayers: ["Physical infrastructure", "Modules & subsystems"],
    factors: {
      demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 4,
      supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 4,
      valuation_disconnect: 2, catalyst_timing: 4,
    },
    factorNotes: {
      demand_inflection: "AI rack densities force a power/thermal redesign of every new build",
      evidence_quality: "Contracted backlog and raised guidance are filing-grade evidence",
      valuation_disconnect: "Story is increasingly recognized; less mispricing left",
    },
    penalties: { hype_risk: 2, cyclicality: 2, alternative_design_risk: 1, dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "The service and installation network is the moat, not the hardware — competitors can copy a cooling unit but not a global field-service footprint on data-center timelines.",
    evidence: [
      { claim: "Reported backlog growth tied to AI infrastructure demand", source: "Company 10-Q / earnings release", strength: "primary" },
      { claim: "Liquid cooling shifting from optional to required at next-gen rack power", source: "Trade press + hyperscaler reference designs", strength: "analysis" },
      { claim: "Tracked account flags thermal capacity as sold out into next year", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Hyperscalers standardize on in-house or competing thermal designs",
      "Data-center capex digestion phase compresses orders faster than backlog burns",
      "Margins revert as competitors scale liquid-cooling manufacturing",
    ],
    nextChecks: [
      "Backlog and book-to-bill in the next 10-Q",
      "Liquid-cooling attach rate commentary on the earnings call",
      "Competitor capacity announcements (thermal specialists, large industrials)",
    ],
  },

  POWL: {
    name: "Powell Industries",
    theme: "Grid connection & electrical distribution",
    layer: "Physical infrastructure",
    whatItConstrains:
      "Custom switchgear and power-control rooms — the grid-interconnection equipment with 60+ week lead times that gates when a data center can energize.",
    chainPosition:
      "Physical infrastructure: engineered-to-order electrical distribution between the utility and the facility.",
    scarceLayers: ["Physical infrastructure"],
    factors: {
      demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 5,
      supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 4,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {
      chokepoint_severity: "Grid connection is repeatedly cited as the single hardest constraint in AI buildouts",
      expansion_difficulty: "Engineered-to-order manufacturing with skilled-labor limits; capacity responds slowly",
    },
    penalties: { cyclicality: 3, hype_risk: 1, liquidity: 1, alternative_design_risk: 1, dilution_financing: 0, governance: 0, geopolitics: 0, accounting_quality: 0 },
    marketMayMiss:
      "A historically oil-and-gas-cyclical name re-rating into a structural data-center/electrification story — the mix shift changes the multiple the business deserves.",
    evidence: [
      { claim: "Record backlog with growing data-center segment disclosure", source: "10-K/10-Q segment reporting", strength: "primary" },
      { claim: "Industry-wide switchgear and transformer lead times remain extended", source: "Utility trade publications, peer earnings calls", strength: "analysis" },
      { claim: "Tracked account reports gigawatt-scale projects in the bid pipeline", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Large electrical incumbents add engineered-to-order capacity faster than expected",
      "Data-center order mix stalls and legacy oil & gas cyclicality reasserts",
      "Backlog conversion slips on skilled-labor shortages",
    ],
    nextChecks: [
      "Backlog by end-market in the next quarterly filing",
      "Commentary on lead times and pricing from peers (Eaton, Schneider, ABB)",
      "Utility interconnection-queue data for data-center projects",
    ],
  },

  MU: {
    name: "Micron Technology",
    theme: "HBM / memory bandwidth",
    layer: "Chips & devices",
    whatItConstrains:
      "High-bandwidth memory supply — one of only three qualified HBM suppliers globally, with capacity reserved by customers years ahead.",
    chainPosition:
      "Chips & devices: DRAM/NAND maker; HBM stacks feed directly into every leading AI accelerator.",
    scarceLayers: ["Chips & devices", "Process & packaging"],
    factors: {
      demand_inflection: 5, architecture_coupling: 5, chokepoint_severity: 4,
      supplier_concentration: 5, expansion_difficulty: 4, evidence_quality: 4,
      valuation_disconnect: 3, catalyst_timing: 4,
    },
    factorNotes: {
      supplier_concentration: "Three-supplier oligopoly (SK Hynix, Samsung, Micron)",
      architecture_coupling: "Memory bandwidth is the binding constraint of accelerator architecture",
      expansion_difficulty: "HBM consumes ~3x wafer capacity per bit vs standard DRAM; yield ramp is hard",
    },
    penalties: { cyclicality: 4, geopolitics: 2, hype_risk: 1, alternative_design_risk: 1, dilution_financing: 0, governance: 0, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "HBM structurally tightens commodity DRAM supply too — the scarce layer bleeds into the whole memory complex, muting the historical cycle trough.",
    evidence: [
      { claim: "HBM capacity described as sold out for the calendar year", source: "Earnings call transcript", strength: "primary" },
      { claim: "HBM bit share targets and capex allocation to HBM lines", source: "Investor presentation / filings", strength: "primary" },
      { claim: "Tracked account frames HBM as classic three-supplier bottleneck", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "DRAM cycle downturn overwhelms HBM mix benefits",
      "Competitor yield breakthroughs normalize HBM supply faster than expected",
      "Architecture shift reduces HBM content per accelerator (e.g. larger on-chip SRAM)",
    ],
    nextChecks: [
      "HBM revenue mix and bit-share disclosure next quarter",
      "Capex plans of all three HBM suppliers (supply response speed)",
      "Customer prepayment / capacity-reservation disclosures",
    ],
  },

  ANET: {
    name: "Arista Networks",
    theme: "AI networking / Ethernet switching",
    layer: "Modules & subsystems",
    whatItConstrains:
      "High-performance Ethernet switching for AI clusters — the network fabric that determines how efficiently GPU fleets can be utilized.",
    chainPosition:
      "Modules & subsystems: data-center switching and routing atop merchant silicon, sold into hyperscalers.",
    scarceLayers: ["Modules & subsystems", "Chips & devices"],
    factors: {
      demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 3,
      supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 4,
      valuation_disconnect: 2, catalyst_timing: 3,
    },
    factorNotes: {
      chokepoint_severity: "Software (EOS) and validated designs are the constraint, not manufacturing",
      valuation_disconnect: "Widely-owned quality compounder; limited mispricing",
    },
    penalties: { hype_risk: 2, alternative_design_risk: 2, cyclicality: 2, dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "The debate anchors on switch share vs white-box, while attach of routing, automation software, and AI-tuned fabrics grows the revenue per cluster.",
    evidence: [
      { claim: "Hyperscaler AI back-end network design wins disclosed", source: "Earnings call transcript", strength: "primary" },
      { claim: "Ethernet gaining vs InfiniBand in AI back-end networks", source: "Industry analyses, standards-body roadmaps", strength: "analysis" },
      { claim: "Tracked account notes expanding AI routing attach story", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "A top customer moves switching fully in-house (white-box + Sonic-style stack)",
      "Customer concentration cuts both ways on any capex pause",
      "Merchant-silicon roadmap slips vs proprietary alternatives",
    ],
    nextChecks: [
      "Customer-concentration disclosure in the 10-K",
      "AI back-end revenue targets vs actuals each quarter",
      "White-box adoption signals in hyperscaler infrastructure papers",
    ],
  },

  COHR: {
    name: "Coherent Corp",
    theme: "Optical interconnect / datacom lasers",
    layer: "Modules & subsystems",
    whatItConstrains:
      "Indium-phosphide laser and 800G+ transceiver capacity — the photonics layer that links GPUs into clusters.",
    chainPosition:
      "Modules & subsystems with vertical integration down to III-V materials and lasers.",
    scarceLayers: ["Modules & subsystems", "Materials & consumables"],
    factors: {
      demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 4,
      supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 3,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {
      expansion_difficulty: "InP capacity expansion is slow, capital-intensive, and yield-sensitive",
    },
    penalties: { dilution_financing: 1, cyclicality: 2, hype_risk: 1, alternative_design_risk: 2, governance: 1, geopolitics: 1, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "Vertical integration into indium phosphide is the scarce piece — module assemblers are replaceable, laser fabs are not.",
    evidence: [
      { claim: "Datacom transceiver revenue inflecting with 800G ramp", source: "10-Q segment disclosure", strength: "primary" },
      { claim: "Industry commentary that datacom lasers are supply-constrained", source: "Trade press, peer calls", strength: "media" },
      { claim: "Tracked account highlights InP capacity as the layer to watch", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Co-packaged optics or LPO shrinks the pluggable-transceiver market",
      "Balance-sheet leverage limits capacity investment vs competitors",
      "Chinese optical vendors compress module pricing faster than mix improves",
    ],
    nextChecks: [
      "InP capacity-expansion capex specifics in filings",
      "1.6T qualification timelines vs competitors",
      "Debt paydown trajectory and segment margin bridge",
    ],
  },


  FN: {
    name: "Fabrinet",
    theme: "Optical manufacturing services",
    layer: "System integrators",
    whatItConstrains:
      "Precision optical/electro-mechanical manufacturing capacity that nearly every optics vendor and some hyperscalers rely on.",
    chainPosition:
      "System integrator for optics: contract manufacturer with process know-how competitors struggle to replicate.",
    scarceLayers: ["System integrators", "Modules & subsystems"],
    factors: {
      demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 3,
      supplier_concentration: 4, expansion_difficulty: 3, evidence_quality: 4,
      valuation_disconnect: 2, catalyst_timing: 3,
    },
    factorNotes: {
      supplier_concentration: "Few CMs possess high-precision optical assembly capability at scale",
    },
    penalties: { hype_risk: 1, cyclicality: 2, alternative_design_risk: 1, geopolitics: 2, dilution_financing: 0, governance: 0, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "Standard-agnostic position: whichever optics vendor or interconnect standard wins, the manufacturing flows through the same floor — it's a picks-and-shovels play on the whole layer.",
    evidence: [
      { claim: "Revenue growth tracking 800G ramp with major customer concentration disclosed", source: "10-K / earnings releases", strength: "primary" },
      { claim: "New capacity buildings announced ahead of demand", source: "Company announcements", strength: "primary" },
      { claim: "Tracked account frames it as building for everyone", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Largest customer insources or dual-sources assembly",
      "Thailand concentration (site/geopolitical risk)",
      "Optics pricing pressure flows through to CM margins",
    ],
    nextChecks: [
      "Customer-concentration percentages in the 10-K",
      "Utilization of newly-built capacity",
      "Any hyperscaler direct-engagement disclosures",
    ],
  },

  CRDO: {
    name: "Credo Technology",
    theme: "High-speed connectivity (AECs, retimers, SerDes)",
    layer: "Chips & devices",
    whatItConstrains:
      "Low-power high-speed copper reach — active electrical cables and retimers that keep intra-rack connectivity viable as speeds double.",
    chainPosition:
      "Chips & devices: SerDes IP, retimers, and active electrical cables.",
    scarceLayers: ["Chips & devices"],
    factors: {
      demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 3,
      supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 3,
      valuation_disconnect: 2, catalyst_timing: 4,
    },
    factorNotes: {
      catalyst_timing: "Rack-density transitions force cabling redesigns on a knowable cadence",
    },
    penalties: { hype_risk: 3, cyclicality: 2, alternative_design_risk: 2, liquidity: 1, dilution_financing: 0, governance: 0, geopolitics: 1, accounting_quality: 0 },
    marketMayMiss:
      "AECs displace both passive copper (reach limits) and short optics (power/cost) in a widening sweet spot as speeds rise — the niche grows with every rack generation.",
    evidence: [
      { claim: "Hyperscaler AEC deployments ramping across multiple customers", source: "Earnings call transcript", strength: "primary" },
      { claim: "Power-per-bit advantage cited in third-party teardowns", source: "Technical analyses", strength: "analysis" },
      { claim: "Tracked account: 'can answer what it constrains in one sentence'", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Optics cost/power curve improves faster, shrinking the copper window",
      "Large silicon vendors bundle retimer functionality",
      "Valuation already prices years of flawless execution",
    ],
    nextChecks: [
      "Customer count and concentration trends each quarter",
      "Design-win to revenue conversion timing",
      "Competitor (Astera, Marvell, Broadcom) product-cycle roadmaps",
    ],
  },

  ALAB: {
    name: "Astera Labs",
    theme: "Connectivity silicon (PCIe/CXL retimers, fabric)",
    layer: "Chips & devices",
    whatItConstrains:
      "Signal-integrity silicon between accelerators, memory, and CPUs — retimers and smart fabric that scale with every added GPU.",
    chainPosition:
      "Chips & devices: purpose-built connectivity silicon for AI servers.",
    scarceLayers: ["Chips & devices"],
    factors: {
      demand_inflection: 5, architecture_coupling: 5, chokepoint_severity: 3,
      supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 3,
      valuation_disconnect: 1, catalyst_timing: 3,
    },
    factorNotes: {
      architecture_coupling: "Content grows superlinearly with accelerator count per rack",
      valuation_disconnect: "Richly valued; the layer logic is known to the market",
    },
    penalties: { hype_risk: 4, cyclicality: 2, alternative_design_risk: 2, liquidity: 1, dilution_financing: 1, governance: 0, geopolitics: 1, accounting_quality: 0 },
    marketMayMiss:
      "Risk runs the other way: heavy customer concentration and a premium multiple mean the market may be over-crediting rather than missing the story — the skill flags this as a hype-check case.",
    evidence: [
      { claim: "Revenue concentrated in a small number of hyperscaler customers", source: "10-Q customer-concentration disclosure", strength: "primary" },
      { claim: "Platform expansion from retimers into switch fabric announced", source: "Company announcements", strength: "primary" },
      { claim: "Tracked account flags concentration as the real risk", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "A lead customer designs retimer functionality out or dual-sources",
      "Multiple compresses toward semiconductor peers on any growth wobble",
      "Fabric products fail to convert against entrenched switch vendors",
    ],
    nextChecks: [
      "10-Q customer-concentration percentages trend",
      "Fabric/switch product design-win disclosures",
      "Insider-transaction patterns post-lockup",
    ],
  },

  MOD: {
    name: "Modine Manufacturing",
    theme: "Data-center cooling",
    layer: "Modules & subsystems",
    whatItConstrains:
      "Air- and liquid-cooling hardware capacity for data centers, from a converted legacy auto-thermal manufacturing base.",
    chainPosition: "Modules & subsystems: thermal management hardware.",
    scarceLayers: ["Physical infrastructure", "Modules & subsystems"],
    factors: {
      demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 2,
      supplier_concentration: 2, expansion_difficulty: 2, evidence_quality: 3,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {
      chokepoint_severity: "Benefits from the tight cooling layer but does not control it",
    },
    penalties: { hype_risk: 3, cyclicality: 3, alternative_design_risk: 2, dilution_financing: 0, governance: 0, geopolitics: 0, liquidity: 1, accounting_quality: 0 },
    marketMayMiss:
      "Per the skill's classification: 'benefits from the trend' rather than 'controls the scarce layer' — the re-rating depends on data-center mix continuing to climb, which deserves stress-testing rather than extrapolation.",
    evidence: [
      { claim: "Data-center segment growth disclosed in filings", source: "10-Q segment reporting", strength: "primary" },
      { claim: "Legacy vehicular business still a large share of revenue", source: "10-K", strength: "primary" },
      { claim: "Compared unfavorably to contracted-backlog peers by tracked account", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Cooling capacity industry-wide catches up, removing scarcity pricing",
      "Legacy segments drag through an industrial downturn",
      "Larger thermal players out-invest in liquid cooling",
    ],
    nextChecks: [
      "Data-center segment mix and margin trajectory",
      "Order/backlog disclosure quality vs peers",
      "Capacity expansion announcements and their funding",
    ],
  },

  CLS: {
    name: "Celestica",
    theme: "AI rack-scale integration (EMS)",
    layer: "System integrators",
    whatItConstrains:
      "Rack-scale AI system integration capacity and hyperscaler-grade networking hardware programs.",
    chainPosition:
      "System integrators: EMS provider with hyperscaler networking and storage programs.",
    scarceLayers: ["System integrators"],
    factors: {
      demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 3,
      supplier_concentration: 3, expansion_difficulty: 3, evidence_quality: 4,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {
      chokepoint_severity: "Integration know-how at rack scale is harder to commoditize than board assembly",
    },
    penalties: { cyclicality: 2, hype_risk: 2, alternative_design_risk: 2, dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "Sustained margin expansion is the tell that this is know-how, not commodity assembly — three quarters running of mix-driven margin gains contradict the 'it's just EMS' framing.",
    evidence: [
      { claim: "CCS segment margins expanding on AI program mix", source: "Quarterly filings", strength: "primary" },
      { claim: "Program wins with multiple hyperscalers", source: "Earnings call transcript", strength: "primary" },
      { claim: "Tracked account frames the durability question directly", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Hyperscalers rotate programs to competing EMS on price",
      "ODM-direct models squeeze the integrator layer",
      "AI networking program pause at a top customer",
    ],
    nextChecks: [
      "Segment margin bridge next quarter",
      "New program win disclosures and customer breadth",
      "Peer commentary (Flex, Jabil) on AI program pricing",
    ],
  },

  ONTO: {
    name: "Onto Innovation",
    theme: "Advanced packaging metrology",
    layer: "Equipment & testing",
    whatItConstrains:
      "Inspection and metrology for advanced packaging — when HBM/CoWoS yield is the constraint, defect-finding tools gate output.",
    chainPosition: "Equipment & testing: process control for packaging and specialty devices.",
    scarceLayers: ["Equipment & testing", "Process & packaging"],
    factors: {
      demand_inflection: 4, architecture_coupling: 4, chokepoint_severity: 3,
      supplier_concentration: 4, expansion_difficulty: 3, evidence_quality: 3,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {
      supplier_concentration: "Small number of credible packaging-metrology vendors",
    },
    penalties: { cyclicality: 3, hype_risk: 1, alternative_design_risk: 1, liquidity: 1, dilution_financing: 0, governance: 0, geopolitics: 1, accounting_quality: 0 },
    marketMayMiss:
      "Packaging process control grows faster than wafer-fab equipment overall because every new stacking step adds inspection points — a mix shift the broad semicap multiple doesn't capture.",
    evidence: [
      { claim: "Advanced-packaging revenue called out as record in recent quarters", source: "Earnings releases", strength: "primary" },
      { claim: "HBM stacking steps expand inspection intensity", source: "Technical/industry analyses", strength: "analysis" },
      { claim: "Paired with CAMT in tracked account's metrology watchlist", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Packaging capex pauses after the initial HBM buildout wave",
      "Larger process-control vendors (KLA) push into the niche",
      "Customer concentration among a few OSATs/memory makers",
    ],
    nextChecks: [
      "Advanced-packaging revenue mix next quarter",
      "HBM supplier capex plans (their tools ride on it)",
      "Competitive win/loss anecdotes vs KLA and Camtek",
    ],
  },

  CAMT: {
    name: "Camtek",
    theme: "Advanced packaging inspection",
    layer: "Equipment & testing",
    whatItConstrains:
      "Inspection systems for HBM and advanced-packaging lines — the other half of the packaging process-control duopoly-like niche.",
    chainPosition: "Equipment & testing: inspection and metrology for packaging.",
    scarceLayers: ["Equipment & testing", "Process & packaging"],
    factors: {
      demand_inflection: 4, architecture_coupling: 4, chokepoint_severity: 3,
      supplier_concentration: 4, expansion_difficulty: 3, evidence_quality: 3,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {},
    penalties: { cyclicality: 3, geopolitics: 2, hype_risk: 1, liquidity: 1, alternative_design_risk: 1, dilution_financing: 0, governance: 0, accounting_quality: 0 },
    marketMayMiss:
      "Order momentum from HBM lines is disclosed in discrete press releases the market under-aggregates — summing announced orders gives a leading indicator on the quarter.",
    evidence: [
      { claim: "Multiple announced order batches tied to HBM capacity", source: "Company press releases", strength: "primary" },
      { claim: "Inspection intensity rises with stacking layer count", source: "Technical analyses", strength: "analysis" },
      { claim: "Appears in tracked account's packaging-metrology pairing", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "HBM equipment digestion after front-loaded orders",
      "Geopolitical exposure (regional listing/operations) discounts the multiple",
      "Share loss to Onto/KLA in next-gen inspection",
    ],
    nextChecks: [
      "Aggregate announced orders vs consensus revenue",
      "Book-to-bill commentary next call",
      "HBM supplier capacity roadmaps",
    ],
  },

  AVGO: {
    name: "Broadcom",
    theme: "Custom AI silicon + networking",
    layer: "Chips & devices",
    whatItConstrains:
      "Custom accelerator (XPU) design capacity and merchant switch silicon — positioned to win whether hyperscalers buy GPUs or build their own.",
    chainPosition:
      "Chips & devices: custom ASICs, networking silicon, plus infrastructure software.",
    scarceLayers: ["Chips & devices", "Process & packaging"],
    factors: {
      demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 4,
      supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 4,
      valuation_disconnect: 2, catalyst_timing: 3,
    },
    factorNotes: {
      chokepoint_severity: "Few teams on earth can deliver frontier-class custom silicon programs",
    },
    penalties: { hype_risk: 2, cyclicality: 1, alternative_design_risk: 1, dilution_financing: 0, governance: 1, geopolitics: 2, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "The custom-vs-merchant debate is a false dichotomy for this position — both outcomes route through its silicon and its switch fabric; the market prices it as a directional bet rather than a toll booth.",
    evidence: [
      { claim: "Multi-customer XPU pipeline and AI revenue guidance", source: "Earnings call transcript", strength: "primary" },
      { claim: "Ethernet AI fabric share documented in hyperscaler designs", source: "Industry analyses", strength: "analysis" },
      { claim: "Tracked account frames it as benefiting either way", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Custom-silicon programs slip or get cancelled by cost-conscious customers",
      "Software segment integration issues distract from silicon execution",
      "Regulatory/geopolitical action against a major customer relationship",
    ],
    nextChecks: [
      "AI revenue guidance vs delivery each quarter",
      "New XPU customer disclosures",
      "Networking share in next-gen cluster reference designs",
    ],
  },

  GLW: {
    name: "Corning",
    theme: "Glass substrates / optical fiber",
    layer: "Materials & consumables",
    whatItConstrains:
      "Specialty glass know-how relevant to next-gen glass-core substrates, plus fiber for data-center interconnects.",
    chainPosition: "Materials & consumables: glass, ceramics, and optical fiber.",
    scarceLayers: ["Materials & consumables"],
    factors: {
      demand_inflection: 3, architecture_coupling: 3, chokepoint_severity: 3,
      supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 2,
      valuation_disconnect: 3, catalyst_timing: 2,
    },
    factorNotes: {
      evidence_quality: "Glass-substrate thesis is early — mostly roadmap talk, little filed evidence",
    },
    penalties: { cyclicality: 2, hype_risk: 1, alternative_design_risk: 2, dilution_financing: 0, governance: 0, geopolitics: 1, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "Decades of precision-glass process knowledge filed mentally under 'TV screens' — if glass-core packaging substrates ship at scale, the qualified-supplier list is very short.",
    evidence: [
      { claim: "Fiber demand inflecting with data-center interconnect buildouts", source: "Earnings commentary", strength: "primary" },
      { claim: "Industry roadmaps put glass-core substrates in advanced packaging", source: "Trade press / consortium roadmaps", strength: "media" },
      { claim: "Tracked account explicitly labels it an early, unverified lead", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Glass-core substrates stay niche or slip beyond the research window",
      "Display/consumer glass cyclicality dominates the mix",
      "Organic substrate improvements defer the transition",
    ],
    nextChecks: [
      "Any capacity or customer-qualification announcements for glass substrates",
      "Packaging-roadmap presentations from major foundries/OSATs",
      "Enterprise fiber segment growth rate next quarter",
    ],
  },

  SMCI: {
    name: "Super Micro Computer",
    theme: "AI server ODM",
    layer: "System integrators",
    whatItConstrains:
      "Fast-turn AI server assembly — moves boxes at speed, but the scarce layers (GPUs, HBM, optics, power) sit upstream of it.",
    chainPosition: "System integrators: server design and assembly.",
    scarceLayers: ["Chips & devices", "Process & packaging"],
    factors: {
      demand_inflection: 4, architecture_coupling: 2, chokepoint_severity: 1,
      supplier_concentration: 1, expansion_difficulty: 2, evidence_quality: 2,
      valuation_disconnect: 2, catalyst_timing: 2,
    },
    factorNotes: {
      chokepoint_severity: "Assembly capacity is expandable; allocation of upstream parts is the real gate",
      supplier_concentration: "Many credible competitors (Dell, HPE, ODM-directs)",
    },
    penalties: { hype_risk: 4, accounting_quality: 3, cyclicality: 2, alternative_design_risk: 2, governance: 2, dilution_financing: 1, liquidity: 0, geopolitics: 1 },
    marketMayMiss:
      "The skill's discipline cuts against the crowd here: volume growth without control of a scarce layer is a story, not a moat — margins are the referee and they argue for caution.",
    evidence: [
      { claim: "Revenue scale-up with AI server demand", source: "Filings", strength: "primary" },
      { claim: "Thin and volatile gross margins vs integration peers", source: "Filings", strength: "primary" },
      { claim: "Tracked account explicitly cautious on the crowded story", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "This is largely a bear-framed profile: the upside case requires durable margin proof",
      "Governance/reporting concerns resurfacing would compound the discount",
      "Customer shift to ODM-direct or competing integrators",
    ],
    nextChecks: [
      "Gross-margin trajectory vs Dell/HPE AI server lines",
      "Auditor and filing timeliness status",
      "Liquid-cooling attach as a differentiation claim — verify with customer evidence",
    ],
  },

  INTC: {
    name: "Intel",
    theme: "Leading-edge logic / US foundry",
    layer: "Process & packaging",
    whatItConstrains:
      "The only credible US-based path to leading-edge logic fabrication outside TSMC — an aspiring controller of the scarcest layer in semiconductors, if the process roadmap lands.",
    chainPosition:
      "IDM straddling two layers: x86/accelerator products (chips & devices) and fabs plus advanced packaging (process & packaging) opening to foundry customers.",
    scarceLayers: ["Process & packaging", "Equipment & testing"],
    factors: {
      demand_inflection: 3, architecture_coupling: 2, chokepoint_severity: 3,
      supplier_concentration: 4, expansion_difficulty: 5, evidence_quality: 3,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {
      supplier_concentration: "Leading-edge logic is a 2-3 player world; being one of them has option value even from behind",
      expansion_difficulty: "Leading-edge fabs are the hardest capacity on earth to replicate — the moat exists even while execution lags",
      chokepoint_severity: "Aspires to control the scarce layer; today it mostly consumes its own capacity",
      evidence_quality: "Government/strategic investments are filing-grade; external foundry demand is still mostly commentary",
    },
    penalties: { cyclicality: 2, hype_risk: 2, alternative_design_risk: 3, dilution_financing: 2, governance: 1, geopolitics: 1, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "The market prices the declining product business; the option is the fab footprint — a geopolitically backed second source for leading-edge logic. That option's value is set by 18A-class yields and external customer commitments, not by x86 share, so the stock can work even if the product side keeps losing ground.",
    evidence: [
      { claim: "Government and large-partner strategic investments in the foundry buildout", source: "Filings / official announcements", strength: "primary" },
      { claim: "Next-gen process node ramping in own products first", source: "Company announcements / transcripts", strength: "primary" },
      { claim: "External foundry customer commitments remain limited in disclosure", source: "Segment reporting", strength: "primary" },
    ],
    weakeners: [
      "Process yields disappoint again, pushing foundry credibility out another cycle",
      "No anchor external customer commits meaningful volume",
      "x86 share erosion (ARM/AMD) outruns the foundry option's development",
      "Capex burn forces dilution or asset sales on bad terms",
    ],
    nextChecks: [
      "External foundry customer disclosures and prepayments in the next 10-Q",
      "Foundry segment operating-loss trajectory (the cost of the option)",
      "Yield/defect-density commentary on the newest node vs TSMC equivalents",
      "Terms of any government or partner investment (dilution, conditions)",
    ],
  },

  AMD: {
    name: "AMD",
    theme: "AI accelerators / x86",
    layer: "Chips & devices",
    whatItConstrains:
      "The only merchant-silicon alternative to the dominant AI accelerator platform — a second source hyperscalers actively want to exist.",
    chainPosition:
      "Chips & devices: GPUs/CPUs designed in-house, manufactured at TSMC — consumes the same scarce upstream layers (CoWoS, HBM) as its rival.",
    scarceLayers: ["Process & packaging", "Chips & devices"],
    factors: {
      demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 3,
      supplier_concentration: 4, expansion_difficulty: 4, evidence_quality: 4,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {
      chokepoint_severity: "Second-source position is valuable but the software moat sits with the incumbent",
    },
    penalties: { hype_risk: 3, cyclicality: 2, alternative_design_risk: 2, geopolitics: 2, dilution_financing: 0, governance: 0, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "Hyperscalers fund the second source on purpose — accelerator wins are partly structural (buyer diversification), not purely product-led, which makes the revenue stickier than a spec-sheet comparison suggests.",
    evidence: [
      { claim: "Multi-billion AI accelerator revenue with named hyperscaler deployments", source: "Earnings calls / filings", strength: "primary" },
      { claim: "Same CoWoS/HBM supply constraints as the incumbent (allocation-gated)", source: "Foundry/memory supplier commentary", strength: "analysis" },
    ],
    weakeners: [
      "Software ecosystem gap keeps win rate confined to inference niches",
      "Custom hyperscaler ASICs squeeze the merchant second source from below",
      "Upstream allocation (CoWoS/HBM) caps the ramp regardless of demand",
    ],
    nextChecks: [
      "AI GPU revenue guidance vs delivery each quarter",
      "Named customer expansion (breadth beyond the first movers)",
      "Software stack adoption signals (framework support, developer traction)",
    ],
  },

  TSM: {
    name: "TSMC",
    theme: "Leading-edge foundry / advanced packaging",
    layer: "Process & packaging",
    whatItConstrains:
      "Leading-edge logic manufacturing and CoWoS-class advanced packaging — the single tightest chokepoint in the entire AI supply chain.",
    chainPosition:
      "Process & packaging: the foundry nearly every advanced AI chip must pass through; packaging capacity gates accelerator output industry-wide.",
    scarceLayers: ["Process & packaging"],
    factors: {
      demand_inflection: 5, architecture_coupling: 5, chokepoint_severity: 5,
      supplier_concentration: 5, expansion_difficulty: 5, evidence_quality: 5,
      valuation_disconnect: 2, catalyst_timing: 3,
    },
    factorNotes: {
      chokepoint_severity: "When customers' launches slip because of its packaging capacity, the layer control is absolute",
      valuation_disconnect: "The control is well understood; the discount that exists is geopolitical, not analytical",
    },
    penalties: { geopolitics: 4, cyclicality: 2, hype_risk: 1, alternative_design_risk: 1, dilution_financing: 0, governance: 0, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "The perpetual question is whether the Taiwan discount over- or under-prices the risk; the skill's contribution is narrower — track CoWoS capacity adds as the leading indicator for the whole accelerator complex, because its schedule is everyone else's schedule.",
    evidence: [
      { claim: "Advanced-packaging capacity repeatedly cited as the accelerator bottleneck", source: "Own and customer earnings calls", strength: "primary" },
      { claim: "Multi-year capex program with published capacity roadmap", source: "Filings / investor conferences", strength: "primary" },
    ],
    weakeners: [
      "Geopolitical event impairing Taiwan operations (the tail risk that dominates)",
      "A credible second source reaching leading-edge parity (Samsung/Intel)",
      "AI capex digestion cutting utilization of newly added capacity",
    ],
    nextChecks: [
      "CoWoS/SoIC capacity-add guidance each quarter (the industry's master schedule)",
      "Overseas fab ramp progress (geographic de-risking pace)",
      "Leading-edge node pricing power commentary",
    ],
  },

  ASML: {
    name: "ASML",
    theme: "Lithography equipment",
    layer: "Equipment & testing",
    whatItConstrains:
      "EUV lithography — a literal monopoly on the machines without which no leading-edge chip can be manufactured anywhere.",
    chainPosition:
      "Equipment & testing: sole supplier of EUV (and high-NA EUV) systems to every leading-edge fab on earth.",
    scarceLayers: ["Equipment & testing"],
    factors: {
      demand_inflection: 4, architecture_coupling: 4, chokepoint_severity: 5,
      supplier_concentration: 5, expansion_difficulty: 5, evidence_quality: 5,
      valuation_disconnect: 2, catalyst_timing: 2,
    },
    factorNotes: {
      supplier_concentration: "N=1. The textbook scarce layer — decades of optics supply-chain know-how (Zeiss) cannot be replicated",
      catalyst_timing: "Order timing is lumpy and lags fab decisions; the moat is structural, the quarters are not",
    },
    penalties: { geopolitics: 3, cyclicality: 3, hype_risk: 1, alternative_design_risk: 1, dilution_financing: 0, governance: 0, liquidity: 0, accounting_quality: 0 },
    marketMayMiss:
      "Little is missed about the monopoly itself; the mispricing shows up cyclically — the market extrapolates lumpy bookings in both directions while installed-base service revenue compounds regardless.",
    evidence: [
      { claim: "Sole-source position in EUV with published backlog and bookings", source: "Filings / quarterly statements", strength: "primary" },
      { claim: "Export-control regimes restricting China shipments", source: "Government publications / company disclosures", strength: "primary" },
    ],
    weakeners: [
      "Export controls widening to installed-base service",
      "A capex digestion cycle across the three leading-edge customers",
      "Long-shot litho alternatives (nanoimprint, multi-patterning economics) taking niches",
    ],
    nextChecks: [
      "Bookings and backlog composition (EUV vs high-NA) each quarter",
      "China revenue share trend under evolving export rules",
      "Customers' fab-schedule announcements (its demand, one year early)",
    ],
  },

  /* ------------------------- Neocloud universe -------------------------- */
  // The layer logic: what neoclouds actually control is energized, grid-
  // connected data-center capacity — powered land + interconnects — which is
  // the scarce input. GPUs are allocatable; megawatts are not.

  CRWV: {
    name: "CoreWeave",
    theme: "Neocloud / GPU cloud",
    layer: "System integrators",
    whatItConstrains:
      "Deployed, operational GPU capacity at hyperscale — contracted compute that AI labs can rent today instead of waiting quarters to build.",
    chainPosition:
      "System integrator: the largest pure-play GPU cloud, sitting between AI-lab demand and the power/GPU supply chain.",
    scarceLayers: ["Physical infrastructure", "System integrators"],
    factors: {
      demand_inflection: 5, architecture_coupling: 4, chokepoint_severity: 3,
      supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 4,
      valuation_disconnect: 2, catalyst_timing: 3,
    },
    factorNotes: {
      chokepoint_severity: "Operational maturity at scale is scarce, but compute itself is rentable from many parties",
      evidence_quality: "Contracted backlog / take-or-pay disclosures are filing-grade",
    },
    penalties: { dilution_financing: 4, hype_risk: 3, cyclicality: 2, governance: 1, accounting_quality: 1, alternative_design_risk: 2, liquidity: 0, geopolitics: 0 },
    marketMayMiss:
      "The debate fixates on debt and GPU depreciation while the contracted-backlog duration and counterparty quality determine whether the leverage is actually dangerous — read the contract terms, not the headline debt number.",
    evidence: [
      { claim: "Multi-billion contracted backlog with hyperscaler/AI-lab counterparties", source: "Filings / earnings releases", strength: "primary" },
      { claim: "Debt-financed GPU fleet with structured vehicles", source: "Filings", strength: "primary" },
      { claim: "Tracked account flagged the recent ER as bearish", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "GPU rental prices compress as hyperscaler capacity catches up",
      "A top-2 customer non-renews or renegotiates take-or-pay terms",
      "Refinancing cost spikes against depreciating collateral",
    ],
    nextChecks: [
      "Backlog duration and customer concentration in the latest 10-Q",
      "Debt maturity ladder vs contracted cash flows",
      "GPU rental spot-price trend vs contracted rates",
    ],
  },


  IREN: {
    name: "IREN (Iris Energy)",
    theme: "Neocloud / energized sites",
    layer: "Physical infrastructure",
    whatItConstrains:
      "Owned, energized, grid-connected sites with expansion headroom — the powered-land layer that gates every AI data-center buildout.",
    chainPosition:
      "Physical infrastructure: vertically integrated site owner (land, substations, power contracts) pivoting capacity from BTC mining to AI/HPC.",
    scarceLayers: ["Physical infrastructure"],
    factors: {
      demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 4,
      supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 3,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {
      chokepoint_severity: "Grid interconnects take years; owning them is the moat",
      expansion_difficulty: "New entrants can't conjure substation capacity",
    },
    penalties: { hype_risk: 3, cyclicality: 3, dilution_financing: 3, alternative_design_risk: 1, governance: 1, liquidity: 1, geopolitics: 0, accounting_quality: 0 },
    marketMayMiss:
      "The market still partly prices it as a bitcoin miner; the value of secured megawatts is only recognized when an AI/HPC contract converts them — the re-rating happens per-contract, not per-narrative.",
    evidence: [
      { claim: "Hundreds of MW energized with multi-GW interconnect pipeline disclosed", source: "Investor presentations / filings", strength: "primary" },
      { claim: "AI cloud revenue segment emerging alongside mining", source: "Filings", strength: "primary" },
      { claim: "Listed in tracked account's neocloud cheat sheet", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "HPC contracts fail to materialize and capacity reverts to BTC economics",
      "Equity raises to fund GPUs dilute faster than contracts add value",
      "Interconnect timelines slip (utility-side risk)",
    ],
    nextChecks: [
      "MW energized vs contracted-to-AI split each update",
      "Announced HPC/colocation contract terms (duration, counterparty)",
      "Share count trajectory vs capacity growth",
    ],
  },

  APLD: {
    name: "Applied Digital",
    theme: "Neocloud / DC builder",
    layer: "Physical infrastructure",
    whatItConstrains:
      "Purpose-built AI data-center campuses (powered shells) leased to hyperscalers and neoclouds — the build-to-suit layer of the buildout.",
    chainPosition:
      "Physical infrastructure: designs, builds, and leases high-density campuses; tenants bring the GPUs.",
    scarceLayers: ["Physical infrastructure"],
    factors: {
      demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 3,
      supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 3,
      valuation_disconnect: 3, catalyst_timing: 3,
    },
    factorNotes: {},
    penalties: { dilution_financing: 4, hype_risk: 3, governance: 2, accounting_quality: 1, cyclicality: 2, liquidity: 1, alternative_design_risk: 1, geopolitics: 0 },
    marketMayMiss:
      "Lease agreements with credit-worthy anchors convert speculative shells into bond-like cash flows — each signed lease de-risks the story more than the stock's risk bucket implies.",
    evidence: [
      { claim: "Long-term lease agreements for AI campuses announced", source: "Company announcements / filings", strength: "primary" },
      { claim: "Heavy reliance on external financing for construction", source: "Filings", strength: "primary" },
      { claim: "Listed in tracked account's neocloud cheat sheet", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Financing gap stalls construction mid-buildout",
      "Anchor tenant walks or renegotiates before occupancy",
      "Build-cost inflation compresses development yields",
    ],
    nextChecks: [
      "Signed-lease coverage of announced capacity",
      "Construction financing terms and dilution",
      "Delivery timelines vs guidance",
    ],
  },

  CIFR: {
    name: "Cipher Mining",
    theme: "Neocloud / HPC pivot",
    layer: "Physical infrastructure",
    whatItConstrains:
      "Energized sites converting from BTC mining to HPC hosting, validated by a hyperscaler-grade anchor deal.",
    chainPosition:
      "Physical infrastructure: site owner/operator with mining legacy and an HPC hosting pipeline.",
    scarceLayers: ["Physical infrastructure"],
    factors: {
      demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 3,
      supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 4,
      valuation_disconnect: 3, catalyst_timing: 4,
    },
    factorNotes: {
      evidence_quality: "An anchor hyperscaler hosting agreement is the strongest possible validation for a converting miner",
    },
    penalties: { hype_risk: 3, cyclicality: 3, dilution_financing: 3, governance: 1, liquidity: 1, alternative_design_risk: 1, geopolitics: 0, accounting_quality: 0 },
    marketMayMiss:
      "One blue-chip hosting agreement re-rates the entire remaining site pipeline: the market prices announced deals but not the now-higher probability of the next ones.",
    evidence: [
      { claim: "HPC hosting agreement with a major cloud counterparty", source: "Company announcement", strength: "primary" },
      { claim: "Tracked account called the ER positive on the strength of that deal", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Remaining pipeline fails to convert and BTC economics dominate again",
      "Deal economics (hosting margins) prove thinner than the market assumes",
      "Financing for buildout dilutes aggressively",
    ],
    nextChecks: [
      "Contract terms in the 8-K/10-Q (duration, revenue, capex split)",
      "Next site-conversion announcements",
      "Hosting gross margin once reported",
    ],
  },

  WULF: {
    name: "TeraWulf",
    theme: "Neocloud / HPC hosting",
    layer: "Physical infrastructure",
    whatItConstrains:
      "Zero-carbon powered capacity converting to HPC hosting with very large announced contract value relative to its size.",
    chainPosition:
      "Physical infrastructure: energized sites (hydro/nuclear-adjacent power) hosting HPC tenants.",
    scarceLayers: ["Physical infrastructure"],
    factors: {
      demand_inflection: 4, architecture_coupling: 3, chokepoint_severity: 3,
      supplier_concentration: 3, expansion_difficulty: 4, evidence_quality: 3,
      valuation_disconnect: 3, catalyst_timing: 4,
    },
    factorNotes: {
      evidence_quality: "Large TCV announced; contract quality/backstops need verification against filings",
    },
    penalties: { dilution_financing: 4, hype_risk: 3, cyclicality: 2, governance: 1, liquidity: 1, alternative_design_risk: 1, geopolitics: 0, accounting_quality: 1 },
    marketMayMiss:
      "Announced total-contract-value figures dwarf the market cap, but TCV ≠ revenue — the spread between headline TCV and bankable, backstopped cash flow is where the thesis is decided either way.",
    evidence: [
      { claim: "Multi-billion TCV HPC capacity agreements announced (hundreds of MW)", source: "Company announcements", strength: "primary" },
      { claim: "Large financing raised for data-center expansion", source: "Company announcements / filings", strength: "primary" },
      { claim: "Tracked account: ER positive; deal financing the key confirmation", source: "@aleabitoreddit mention (lead only)", strength: "social" },
    ],
    weakeners: [
      "Counterparty or backstop weakness turns TCV into paper",
      "Buildout capex outruns financing capacity → dilution spiral",
      "Delivery slips push revenue right while interest accrues",
    ],
    nextChecks: [
      "Contract counterparties and any credit backstops in filings",
      "Financing terms (rate, dilution, covenants)",
      "MW delivered vs contracted each quarter",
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
