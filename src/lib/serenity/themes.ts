// Theme-scan definitions for the Serenity engine, following SKILL.md's theme
// mode: rank the supply-chain layers before ranking companies, and always
// include at least one popular/obvious area that ranked lower with the reason.
//
// Candidate tickers reference the curated KNOWLEDGE base; scoring happens in
// engine.ts with the bottleneck scorecard.

export interface ThemeDef {
  id: string;
  title: string;
  keywords: string[]; // lowercase substrings matched against the query
  systemChange: string;
  layers: { name: string; rationale: string; scarcity: 0 | 1 | 2 | 3 }[];
  candidates: { ticker: string; role: string; whyRanked: string }[];
  popularButLower: { name: string; why: string }[];
  evidencePaths: string[];
  risks: string[];
  nextChecks: string[];
}

export const THEMES: ThemeDef[] = [
  {
    id: "neocloud",
    title: "Neocloud / GPU cloud & HPC conversions",
    keywords: ["neocloud", "neo cloud", "gpu cloud", "neoclouds", "bitcoin miner", "miner", "hpc", "新云", "矿企", "矿场", "矿工", "算力"],
    systemChange:
      "AI labs need compute faster than hyperscalers can energize new campuses, so demand spills into anyone holding grid-connected, powered capacity today — including bitcoin miners converting sites to HPC hosting. The binding constraint moved from GPUs to megawatts.",
    layers: [
      { name: "Energized sites & grid interconnects", rationale: "Multi-year utility queues; owning a substation today cannot be replicated quickly — the true scarce layer", scarcity: 3 },
      { name: "Creditworthy long-term contracts", rationale: "A take-or-pay from a hyperscaler converts speculative MW into bankable cash flow; counterparty quality separates winners", scarcity: 2 },
      { name: "Datacenter construction & electrical supply chain", rationale: "Switchgear/transformer lead times gate delivery even after power is secured", scarcity: 2 },
      { name: "GPU allocation & fleet operations", rationale: "Scarce in bursts, but vendors allocate to funded buyers; operational maturity matters at scale", scarcity: 1 },
      { name: "Compute reselling / brokerage", rationale: "Lowest-moat layer; spot GPU rental commoditizes first as supply catches up", scarcity: 0 },
    ],
    candidates: [
      { ticker: "IREN", role: "controls the scarce layer", whyRanked: "Owns powered sites and now earns 88% of revenue from AI; about $15B still to fund this fiscal year" },
      { ticker: "CRWV", role: "controls scale in the operating layer", whyRanked: "The largest contracted backlog here at about $132B, but interest is four times operating profit" },
      { ticker: "NBIS", role: "supplies the scarce layer", whyRanked: "Customers now prepay for much of the buildout, but debt grew quickly in 2026" },
      { ticker: "CIFR", role: "supplies the scarce layer", whyRanked: "Long leases signed, first rent just recorded; current revenue is still small" },
      { ticker: "WULF", role: "supplies the scarce layer", whyRanked: "Rent is now most of revenue and Anthropic has signed, but shares grew about 43% in a year" },
      { ticker: "APLD", role: "supplies the scarce layer", whyRanked: "About $36B of leases, with 250 MW running out of about 1,410 MW" },
    ],
    popularButLower: [
      { name: "Pure GPU-rental marketplaces / compute brokers", why: "No control of power or contracts — the layer commoditizes first when supply normalizes" },
      { name: "Miners without announced HPC contracts", why: "Powered land is necessary but not sufficient; without a counterparty the optionality stays unpriced for good reason" },
    ],
    evidencePaths: [
      "8-K/press releases for hosting agreements: duration, counterparty, backstops, capex split",
      "10-Q: contracted backlog, customer concentration, debt maturity ladder",
      "Utility interconnection queues for claimed pipeline MW",
      "Financing terms of each raise (rate, dilution, covenants)",
    ],
    risks: [
      "GPU rental prices compress as hyperscaler self-build catches up",
      "TCV headlines that never convert to bankable revenue",
      "Dilution spirals funding capex ahead of cash flow",
      "A single counterparty walk-away re-rating the whole group",
    ],
    nextChecks: [
      "For each name: MW energized vs MW contracted-to-AI (the conversion ratio)",
      "Read one full hosting agreement 8-K — terms generalize across the group",
      "Track spot vs contracted GPU pricing monthly",
    ],
  },
  {
    id: "optics",
    title: "AI optical interconnect / CPO",
    keywords: ["cpo", "optic", "photonic", "transceiver", "interconnect", "800g", "1.6t", "co-packaged", "光互连", "光模块", "光通信", "硅光", "激光"],
    systemChange:
      "Cluster scale-out makes the network the bottleneck: each GPU generation needs faster links, forcing the move from 800G to 1.6T and pulling co-packaged optics from research into roadmaps. Laser capacity and qualification cycles gate the ramp.",
    layers: [
      { name: "Laser dies & InP capacity", rationale: "Slowest to expand, yield-sensitive, few qualified fabs — the scarce layer", scarcity: 3 },
      { name: "Qualification slots at hyperscalers", rationale: "First to qualify at each speed grade locks sockets for years", scarcity: 2 },
      { name: "Precision optical manufacturing", rationale: "Few CMs can assemble at tolerance and scale (the Fabrinet layer)", scarcity: 2 },
      { name: "Module assembly", rationale: "More competitive; Chinese vendors compress pricing here first", scarcity: 1 },
      { name: "Copper alternatives (AEC/retimers)", rationale: "Adjacent layer that wins where optics are overkill — complements, not substitutes", scarcity: 1 },
    ],
    candidates: [
      { ticker: "COHR", role: "controls the scarce layer", whyRanked: "Makes its own lasers and doubled that capacity in a year, yet still buys some outside" },
      { ticker: "FN", role: "controls the manufacturing layer", whyRanked: "Builds for many optics companies; a volume business at about 12% gross margin" },
      { ticker: "LITE", role: "controls the scarce layer", whyRanked: "Its own indium phosphide laser fabs, with output already being allocated" },
      { ticker: "AXTI", role: "supplies the scarce layer", whyRanked: "The wafers those lasers are grown on; export permits decide what ships" },
      { ticker: "SOI", role: "supplies the scarce layer", whyRanked: "Starting wafers for silicon photonics, backed by customer deposits" },
      { ticker: "MTSI", role: "supplies an adjacent layer", whyRanked: "Analog chips and photodetectors in most module designs; steadier than pure optics" },
      { ticker: "SMTC", role: "supplies an adjacent layer", whyRanked: "Signal chips for both light and copper, in a field with many designers" },
      { ticker: "CRDO", role: "controls an adjacent chokepoint", whyRanked: "Copper cables with chips inside; revenue doubled, with one customer near half" },
      { ticker: "ALAB", role: "supplies an adjacent layer", whyRanked: "Switch chips now lead its growth, and 53% of revenue comes from one direct customer" },
      { ticker: "AAOI", role: "benefits from the trend", whyRanked: "Growing fast into a tight market, but three customers are about 92% of revenue" },
    ],
    popularButLower: [
      { name: "Module-assembly pure plays", why: "The most visible layer but the least defensible — pricing compresses there first every cycle" },
    ],
    evidencePaths: [
      "Segment disclosure: datacom vs telecom revenue inflection",
      "Capacity-expansion capex specifics for InP in filings",
      "1.6T qualification timeline commentary in transcripts",
      "Hyperscaler supply-agreement announcements (take-or-pay?)",
    ],
    risks: [
      "CPO/LPO transition shrinking the pluggable market faster than expected",
      "Chinese optical vendors compressing module margins",
      "A capex digestion quarter at one or two hyperscalers",
    ],
    nextChecks: [
      "Compare InP capacity plans across COHR/LITE (supply response speed)",
      "Track which vendors pass 1.6T qualification first",
      "Watch FN utilization of newly built capacity",
    ],
  },
  {
    id: "power",
    title: "AI data-center power & grid",
    keywords: ["power", "grid", "electric", "switchgear", "transformer", "energy", "datacenter power", "data center power", "电力", "电网", "供电", "变压器"],
    systemChange:
      "Gigawatt-scale AI campuses hit a grid built for slower growth: interconnection queues, transformer and switchgear lead times, and on-site power gear are now the longest lead-time items in the entire AI supply chain.",
    layers: [
      { name: "Grid interconnection & utility capacity", rationale: "Multi-year queues; nothing downstream matters until energization — the scarce layer", scarcity: 3 },
      { name: "Transformers & switchgear", rationale: "Built to order, few qualified manufacturers, slow capacity response", scarcity: 3 },
      { name: "Power distribution & UPS inside the DC", rationale: "Tight and growing with rack density, but more suppliers than the grid layer", scarcity: 2 },
      { name: "Thermal management", rationale: "Liquid cooling shifting from optional to required; capacity tight", scarcity: 2 },
      { name: "Generation (nuclear/gas deals)", rationale: "Headline-heavy but long-dated; announcements outrun megawatts", scarcity: 1 },
    ],
    candidates: [
      { ticker: "POWL", role: "controls the scarce layer", whyRanked: "Backlog of $2.7B, nearly double a year ago; gas projects matter as much as data centers" },
      { ticker: "VRT", role: "controls the distribution/thermal layer", whyRanked: "Power and cooling together; organic orders more than doubled, but the dollar backlog is disclosed only once a year" },
      { ticker: "MOD", role: "benefits from the trend", whyRanked: "Data-center sales nearly doubled while margin fell, so it benefits without control" },
    ],
    popularButLower: [
      { name: "Nuclear/SMR story stocks", why: "The generation layer is real but decade-dated; announcements price in megawatts that don't exist yet" },
    ],
    evidencePaths: [
      "Backlog by end-market in filings (POWL, VRT)",
      "Peer commentary on lead times (Eaton, Schneider, ABB calls)",
      "Utility interconnection-queue data for DC projects",
    ],
    risks: [
      "Capex digestion pause compressing orders faster than backlog burns",
      "Large incumbents adding engineered-to-order capacity",
      "Grid constraints redirecting buildouts to other regions",
    ],
    nextChecks: [
      "POWL's new orders against revenue, and VRT's year-end backlog in February",
      "Transformer lead-time trend in trade press",
      "Any hyperscaler commentary on energization as the gating item",
    ],
  },
  {
    id: "memory",
    title: "HBM / memory bandwidth",
    keywords: ["hbm", "memory", "dram", "bandwidth", "内存", "存储"],
    systemChange:
      "Accelerator performance is bound by memory bandwidth, not FLOPs. HBM consumes ~3x wafer capacity per bit, has three qualified suppliers, and capacity is reserved years ahead — a structural tightening of the whole memory complex.",
    layers: [
      { name: "HBM supply (3-supplier oligopoly)", rationale: "Yield-limited, capacity-reserved, the classic bottleneck setup", scarcity: 3 },
      { name: "Advanced packaging (stacking/CoWoS)", rationale: "Every HBM stack needs TSV/bonding capacity that expands slowly", scarcity: 3 },
      { name: "Packaging metrology & inspection", rationale: "When yield is the constraint, defect-finding tools gate output", scarcity: 2 },
      { name: "Commodity DRAM/NAND", rationale: "Tightened indirectly as wafers shift to HBM — cyclical but supported", scarcity: 1 },
    ],
    candidates: [
      { ticker: "MU", role: "controls the scarce layer", whyRanked: "One of three HBM suppliers; 2027 output is sold out with price settled" },
      { ticker: "ONTO", role: "supplies the scarce layer", whyRanked: "Inspection tools for both HBM and processor packaging, half and half" },
      { ticker: "CAMT", role: "supplies the scarce layer", whyRanked: "About 80% of revenue is advanced packaging, with orders covering about a year" },
    ],
    popularButLower: [
      { name: "Pure compute/GPU names as a memory play", why: "They consume the scarce layer rather than control it — the pricing power sits upstream" },
    ],
    evidencePaths: [
      "HBM sold-out commentary + bit-share targets in transcripts",
      "All three suppliers' capex allocation to HBM lines",
      "Customer prepayment / capacity-reservation disclosures",
    ],
    risks: [
      "DRAM cycle downturn overwhelming HBM mix",
      "Competitor yield breakthroughs normalizing supply",
      "Architecture shifts reducing HBM content per accelerator",
    ],
    nextChecks: [
      "MU HBM revenue mix next quarter",
      "SK Hynix/Samsung capacity announcements",
      "CoWoS-class capacity adds at foundries/OSATs",
    ],
  },
  {
    id: "cooling",
    title: "Liquid cooling / thermal",
    keywords: ["cooling", "thermal", "liquid cooling", "cdu", "液冷", "散热", "冷却"],
    systemChange:
      "Next-gen rack power density makes air cooling physically insufficient — liquid cooling transitions from optional to required, creating a new attach market with tight near-term capacity.",
    layers: [
      { name: "Cooling distribution units & loops", rationale: "Required attach for new racks; capacity and service networks tight", scarcity: 2 },
      { name: "Facility water/heat-rejection systems", rationale: "Site-level constraint interacting with permits and water rights", scarcity: 2 },
      { name: "Cold plates & manifolds", rationale: "Component layer scaling fast; more suppliers emerging", scarcity: 1 },
    ],
    candidates: [
      { ticker: "VRT", role: "controls the layer", whyRanked: "The broadest supplier here, with sales up 61%" },
      { ticker: "MOD", role: "benefits from the trend", whyRanked: "Now focused on cooling after shedding vehicle parts; margin has to recover" },
      { ticker: "CLS", role: "adjacent integrator", whyRanked: "Builds complete AI racks, so it meets the cooling change as an assembler" },
    ],
    popularButLower: [
      { name: "Small-cap cooling story stocks", why: "The transition is real but the skill demands contracted-backlog evidence — most have narrative only" },
    ],
    evidencePaths: [
      "Liquid-cooling attach commentary in VRT/hyperscaler calls",
      "Segment margins showing pricing power (or its absence)",
      "Reference designs for next-gen racks (what's required vs optional)",
    ],
    risks: [
      "Competitors scale manufacturing faster than the attach ramp",
      "A rack-architecture shift changing the cooling bill of materials",
    ],
    nextChecks: [
      "VRT's organic order growth next quarter (it does not publish the amount)",
      "MOD data-center segment mix trajectory",
      "New entrants' capacity announcements",
    ],
  },
  {
    id: "networking",
    title: "AI networking / Ethernet",
    keywords: ["networking", "switch", "ethernet", "network", "infiniband", "以太网", "交换机", "网络"],
    systemChange:
      "GPU fleet utilization is set by the network fabric. Ethernet is taking AI back-end share from InfiniBand, and each cluster generation raises switching content per GPU.",
    layers: [
      { name: "Switch silicon", rationale: "Two-ish credible merchant vendors; long design cycles", scarcity: 2 },
      { name: "Network OS & validated designs", rationale: "The software/qualification moat (Arista's layer)", scarcity: 2 },
      { name: "Optics & cabling attach", rationale: "Rides every port shipped (see the optics theme)", scarcity: 2 },
      { name: "White-box assembly", rationale: "Commodity layer hyperscalers use for leverage", scarcity: 0 },
    ],
    candidates: [
      { ticker: "AVGO", role: "controls the silicon layer", whyRanked: "Sells both switch chips and custom AI processors; AI is 63% of revenue" },
      { ticker: "ANET", role: "controls the systems layer", whyRanked: "Fastest growth since listing; two customers were 42% of 2025 revenue" },
      { ticker: "CRDO", role: "supplies the attach layer", whyRanked: "Short-distance cables inside AI racks; dependent on a few customers" },
      { ticker: "CLS", role: "supplies the build layer", whyRanked: "Builds switches for cloud companies; three customers are 66% of revenue" },
    ],
    popularButLower: [
      { name: "White-box assemblers", why: "Volume without pricing power — the classic 'benefits but doesn't control' profile" },
    ],
    evidencePaths: [
      "AI back-end revenue targets vs actuals (ANET)",
      "Ethernet vs InfiniBand share in cluster disclosures",
      "Custom-ASIC program announcements (AVGO)",
    ],
    risks: [
      "Hyperscaler in-housing of switching stacks",
      "InfiniBand holding share longer than Ethernet roadmaps assume",
    ],
    nextChecks: [
      "Next-gen cluster reference designs (who's in them)",
      "ANET customer-concentration disclosure",
      "Broadcom AI revenue guidance vs delivery",
    ],
  },
  {
    id: "robotics",
    title: "Robotics / humanoids",
    keywords: ["robot", "robotics", "rare earth", "magnet", "稀土", "磁体", "humanoid", "actuator", "机器人", "人形"],
    systemChange:
      "If humanoid/general robotics scales, demand concentrates in precision motion components with automotive-grade reliability — the layers with decades of process know-how and few qualified suppliers.",
    layers: [
      { name: "Precision reducers & harmonic drives", rationale: "Historically 1-2 dominant suppliers (mostly Japan-listed); long qualification", scarcity: 3 },
      { name: "High-density actuators & motors", rationale: "Design + magnet supply chain; hard to scale with quality", scarcity: 2 },
      { name: "Rare-earth magnets & materials", rationale: "Geopolitically concentrated supply; export-control sensitive", scarcity: 2 },
      { name: "Force/torque & vision sensors", rationale: "Growing supplier base; differentiated at the high end", scarcity: 1 },
      { name: "Robot integrators / humanoid OEMs", rationale: "The visible layer — crowded, capital-hungry, story-rich", scarcity: 0 },
    ],
    candidates: [
      { ticker: "MP", role: "supplies the scarce layer", whyRanked: "Rare-earth magnets outside China; robots are a small, later part of demand" },
    ],
    popularButLower: [
      { name: "Humanoid OEM story stocks", why: "The integrator layer is where the hype concentrates and the least scarce link in the chain — rank the reducers and magnets first" },
    ],
    evidencePaths: [
      "Reducer/actuator supplier order books (Japan/Taiwan filings — see the skill's market playbook)",
      "Rare-earth export policy and pricing data",
      "OEM bill-of-materials teardowns in trade press",
    ],
    risks: [
      "The humanoid ramp slipping years (the whole chain is demand-dated)",
      "Design substitution (e.g. planetary vs harmonic) shifting the scarce layer",
      "Export controls on magnets re-routing the chain",
    ],
    nextChecks: [
      "Only one candidate here is US-listed; the reducer makers that matter most file in Japan, so read their reports before ranking further",
      "Track one reducer maker's monthly orders as the theme's demand proxy",
    ],
  },
  {
    id: "packaging",
    title: "Advanced packaging",
    keywords: ["packaging", "cowos", "osat", "soic", "封装", "封测"],
    systemChange:
      "One chip can no longer do the job, so AI processors are assembled from several chips and memory stacks placed side by side. Joining them became as hard as making them, and packaging lines now decide how many accelerators ship.",
    layers: [
      { name: "Leading-edge packaging (CoWoS class)", rationale: "Concentrated at TSMC; new lines take a year or more and yields are learned slowly", scarcity: 3 },
      { name: "Inspection & metrology", rationale: "A flaw found late ruins several expensive chips at once, so checks multiply with every layer", scarcity: 2 },
      { name: "Substrates", rationale: "Large, flat, many-layered boards with few qualified makers", scarcity: 2 },
      { name: "Outsourced packaging & test", rationale: "Takes the overflow; more suppliers and lower margins", scarcity: 1 },
    ],
    candidates: [
      { ticker: "TSM", role: "controls the scarce layer", whyRanked: "Makes most leading AI chips and packages them; its capacity sets the pace for others" },
      { ticker: "ONTO", role: "supplies the scarce layer", whyRanked: "Packaging is about half of revenue, expected to grow over 80% in 2026" },
      { ticker: "CAMT", role: "supplies the scarce layer", whyRanked: "More concentrated in packaging than Onto, at about 80% of revenue" },
      { ticker: "AMKR", role: "benefits from the trend", whyRanked: "Overflow work and a US plant, but margins near 18% show limited control" },
      { ticker: "INTC", role: "benefits from the trend", whyRanked: "A US second source on paper; outside customers are still a small part of foundry revenue" },
    ],
    popularButLower: [
      { name: "Packaging companies without AI customers", why: "Ordinary packaging has spare capacity; the shortage is only at the leading edge" },
    ],
    evidencePaths: [
      "TSMC quarterly calls: packaging capacity added this year and next",
      "Amkor 10-Q: capex, customer advances and gross margin",
      "Order announcements from inspection-tool makers",
    ],
    risks: [
      "TSMC catches up and the overflow disappears",
      "Panel or glass-based methods change who is qualified",
      "Accelerator demand pauses while new lines are still opening",
    ],
    nextChecks: [
      "Compare planned packaging capacity with accelerator shipment forecasts",
      "See whether Amkor's gross margin rises above 20%",
      "Track lead times for inspection tools",
    ],
  },
  {
    id: "materials",
    title: "Semiconductor materials & substrates",
    keywords: ["material", "substrate", "indium", "gallium", "glass core", "材料", "衬底", "磷化铟", "砷化镓", "玻璃基板"],
    systemChange:
      "Light-based links and larger packages need materials that were niche products a few years ago. The makers are small and slow to expand, and some rely on minerals under export control, so a cheap wafer can hold up a very expensive system.",
    layers: [
      { name: "Indium phosphide wafers", rationale: "Few makers, long crystal-growth learning, and Chinese export permits on top", scarcity: 3 },
      { name: "Photonics-SOI wafers", rationale: "One dominant supplier; customers now pay deposits to reserve capacity", scarcity: 3 },
      { name: "Refined indium, gallium and germanium", rationale: "By-products of other metals, refined mostly in China, so supply does not follow price", scarcity: 2 },
      { name: "Glass-core substrates", rationale: "Promising but early; little revenue to check yet", scarcity: 1 },
    ],
    candidates: [
      { ticker: "SOI", role: "controls the scarce layer", whyRanked: "Leading maker of photonics wafers with about $1.2B in customer commitments" },
      { ticker: "AXTI", role: "supplies the scarce layer", whyRanked: "Indium phosphide sales are surging; permits are the open question" },
      { ticker: "GLW", role: "supplies an adjacent layer", whyRanked: "Fiber demand is real today; glass substrates are still a possibility" },
    ],
    popularButLower: [
      { name: "Small miners that mention gallium or germanium", why: "The constraint is refining and permits, not finding ore" },
    ],
    evidencePaths: [
      "AXT filings: export permits, prepayments and capacity",
      "Soitec half-year report: reservation agreements and deposits",
      "Chinese Ministry of Commerce export-control notices",
    ],
    risks: [
      "Several makers expand together and prices fall",
      "Export rules change overnight in either direction",
      "Customers reserve more than they need, then cancel",
    ],
    nextChecks: [
      "Follow indium phosphide wafer prices each quarter",
      "Compare announced expansions with their completion dates",
      "Check who paid deposits and whether they can be refunded",
    ],
  },
  {
    id: "space",
    title: "Space, satellites & spectrum",
    keywords: ["space", "satellite", "spectrum", "rocket", "starlink", "orbit", "太空", "卫星", "频谱", "火箭", "航天"],
    systemChange:
      "Satellites are moving from serving dishes to serving ordinary phones. That needs many large satellites, frequent launches and, above all, the legal right to use radio frequencies that phones already understand.",
    layers: [
      { name: "Usable spectrum", rationale: "Finite, licensed country by country, and mostly already owned", scarcity: 3 },
      { name: "Frequent, affordable launch", rationale: "One company flies most missions, and rivals must buy from it", scarcity: 3 },
      { name: "Satellite manufacturing at volume", rationale: "Building one a week is a different skill from building one a year", scarcity: 2 },
      { name: "Ground stations & user devices", rationale: "More suppliers and standard parts", scarcity: 1 },
    ],
    candidates: [
      { ticker: "SPCX", role: "controls the scarce layer", whyRanked: "Launch leader that also runs the largest network; AI compute now outweighs both" },
      { ticker: "RKLB", role: "supplies the scarce layer", whyRanked: "The best-placed alternative if its larger rocket flies" },
      { ticker: "ASTS", role: "benefits from the trend", whyRanked: "Bold phone service with little revenue so far, and it depends on others for launch" },
    ],
    popularButLower: [
      { name: "Space tourism and lunar story stocks", why: "Exciting, but nobody downstream is waiting for them" },
    ],
    evidencePaths: [
      "FCC filings: spectrum licences and transfers",
      "Company reports: satellites in orbit against the plan",
      "Backlog split between firm contracts and options",
    ],
    risks: [
      "Launch failures stop a whole fleet for months",
      "Regulators limit power levels or refuse licences",
      "Companies sell shares repeatedly before earning money",
    ],
    nextChecks: [
      "Count satellites launched, not satellites announced",
      "Read who owns each frequency band and until when",
      "Watch the first flight of Rocket Lab's Neutron in 2027",
    ],
  },
];

export function matchTheme(query: string): ThemeDef | null {
  const q = query.toLowerCase();
  let best: { def: ThemeDef; hits: number } | null = null;
  for (const def of THEMES) {
    const hits = def.keywords.filter((k) => q.includes(k)).length;
    if (hits > 0 && (!best || hits > best.hits)) best = { def, hits };
  }
  return best?.def ?? null;
}
