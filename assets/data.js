window.SEED = (function () {
  const now = Date.now();
  const ago = (m) => now - m * 60000;

  const agents = [
    { id: "nova", name: "Nova", role: "Orchestrator", color: "#C8F751", status: "running", task: "Rebalancing today's capacity across 6 agents", progress: 64, tasks: 18, success: 98, saved: "6.2h", desc: "Plans the day, assigns work, and escalates only the decisions that need a founder." },
    { id: "radar", name: "Radar", role: "Lead scout", color: "#7FB8F7", status: "running", task: "Enriching 24 contacts at mid-market logistics firms", progress: 41, tasks: 12, success: 96, saved: "4.8h", desc: "Sources and enriches net-new leads across 14 intent channels." },
    { id: "sift", name: "Sift", role: "Qualifier", color: "#6EE7B7", status: "running", task: "Scoring this morning's inbound against the ICP", progress: 78, tasks: 9, success: 94, saved: "3.1h", desc: "Scores ICP fit, researches accounts, and builds the daily target list." },
    { id: "echo", name: "Echo", role: "Outreach", color: "#B79CF7", status: "waiting", task: "Fieldkit EU campaign ready — waiting on your approval", progress: 100, tasks: 7, success: 91, saved: "5.4h", desc: "Writes and runs multi-step email and LinkedIn sequences." },
    { id: "knock", name: "Knock", role: "SDR", color: "#5FD3C4", status: "running", task: "Handling replies from yesterday's sequence", progress: 33, tasks: 11, success: 89, saved: "3.7h", desc: "Handles replies and objections, then books qualified demos." },
    { id: "deal", name: "Deal", role: "Closer", color: "#F5B34A", status: "waiting", task: "Northwind close plan paused for discount approval", progress: 100, tasks: 6, success: 82, saved: "4.2h", desc: "Builds proposals, runs negotiation, and closes revenue." },
    { id: "quill", name: "Quill", role: "Contracts", color: "#E8D3A3", status: "running", task: "Redlining Kestrel Freight's MSA", progress: 57, tasks: 5, success: 97, saved: "2.3h", desc: "Drafts SOWs, runs e-signature, and keeps legal clauses clean." },
    { id: "forge", name: "Forge", role: "Product engineer", color: "#F58F76", status: "waiting", task: "Relay CRM v2.4 staged — release gate awaiting approval", progress: 100, tasks: 8, success: 95, saved: "9.6h", desc: "Ships web apps and custom software end to end." },
    { id: "pocket", name: "Pocket", role: "Mobile engineer", color: "#9AA8F7", status: "running", task: "Fieldkit build 214 — offline sync on TestFlight", progress: 48, tasks: 4, success: 93, saved: "7.4h", desc: "Builds and releases the iOS and Android apps." },
    { id: "probe", name: "Probe", role: "QA & security", color: "#F4736A", status: "running", task: "Dependency audit of the Relay pipeline API", progress: 86, tasks: 10, success: 99, saved: "3.9h", desc: "Tests releases, watches security, and holds the quality gate." },
    { id: "till", name: "Till", role: "Payments", color: "#B9D46A", status: "running", task: "Chasing 2 overdue invoices", progress: 26, tasks: 13, success: 96, saved: "2.8h", desc: "Invoices customers, collects cash, and runs dunning sequences." },
    { id: "halo", name: "Halo", role: "Support", color: "#F2A65A", status: "idle", task: "Meridian Dental onboarding complete — monitoring", progress: 100, tasks: 12, success: 97, saved: "4.1h", desc: "Onboards customers, answers support, and protects retention." },
    { id: "lens", name: "Lens", role: "Analyst", color: "#9BA79A", status: "running", task: "Refreshing channel attribution for this week", progress: 71, tasks: 3, success: 99, saved: "2.2h", desc: "Tracks attribution, forecasts revenue, and writes the weekly digest." }
  ];

  const products = [
    { id: "p1", name: "Relay CRM", kind: "SaaS web app", tagline: "A pipeline CRM built for two-person B2B teams. Saved views, sequences, and an API that does not fight you.", price: 149, priceLabel: "$149 / mo", status: "Live", version: "v2.4", customers: 128, mrr: 19072, built: 100, agents: ["forge", "probe", "halo"], color: "#7FB8F7", features: ["Saved views", "Shared inbox", "Pipeline API", "Stripe billing"] },
    { id: "p2", name: "InvoicePilot", kind: "SaaS web app", tagline: "Invoices, reminders, and reconciliation for freelancers and studios. Set it once and forget it.", price: 79, priceLabel: "$79 / mo", status: "Live", version: "v1.9", customers: 74, mrr: 5846, built: 100, agents: ["forge", "halo"], color: "#6EE7B7", features: ["Auto-dunning", "Multi-currency", "Payout reports"] },
    { id: "p3", name: "Fieldkit", kind: "Mobile app", tagline: "Offline-first job tracking for field crews. Photo capture, checklists, and dispatch in your pocket.", price: 39, priceLabel: "$39 / mo", status: "Beta", version: "build 214", customers: 46, mrr: 1794, built: 86, agents: ["pocket", "probe"], color: "#B79CF7", features: ["Offline sync", "Photo reports", "Dispatch board"] },
    { id: "p4", name: "Atlas ERP deployment", kind: "Custom software", tagline: "Done-for-you ERP rollout for logistics operators. Scoped, migrated, and trained by agents.", price: 12000, priceLabel: "from $12,000", status: "Live", version: "6 deployments", customers: 6, mrr: 0, built: 100, agents: ["forge", "quill", "halo"], color: "#E8D3A3", features: ["Data migration", "Custom modules", "Team training"] },
    { id: "p5", name: "AI Ops retainer", kind: "Retainer", tagline: "An always-on agent team embedded in your ops. Weekly releases, monitoring, and a human on call.", price: 4500, priceLabel: "$4,500 / mo", status: "Live", version: "9 clients", customers: 9, mrr: 40500, built: 100, agents: ["nova", "forge", "halo", "lens"], color: "#C8F751", features: ["Weekly releases", "Monitoring", "Named founder contact"] }
  ];

  const leads = [
    { id: "l1", company: "Northwind Logistics", contact: "Dana Whitfield", title: "Operations Director", product: "p4", value: 18000, stage: "negotiation", score: 92, source: "LinkedIn", owner: "deal", days: 3, next: "Sign today with 10% discount", timeline: [{ m: 95, t: "Dana confirmed the $18k budget and asked for a close discount." }, { m: 220, t: "Deal sent a mutual action plan with a Dec 31 signature target." }, { m: 1440, t: "Discovery call — 3 warehouses, 2 legacy systems." }] },
    { id: "l2", company: "Meridian Dental Group", contact: "Priya Raman", title: "COO", product: "p1", value: 1788, stage: "proposal", score: 87, source: "Referral", owner: "deal", days: 5, next: "Waiting on board signature", timeline: [{ m: 340, t: "Proposal opened 4 times. Priya forwarded it to the board." }, { m: 2100, t: "Demo with 4 stakeholders. Security questions answered by Halo." }] },
    { id: "l3", company: "Quantile Labs", contact: "Alex Chen", title: "Founder", product: "p3", value: 468, stage: "contacted", score: 78, source: "Product Hunt", owner: "knock", days: 2, next: "Second follow-up scheduled", timeline: [{ m: 180, t: "Alex replied asking about offline sync limits." }, { m: 980, t: "Echo enrolled Alex in the Fieldkit founder sequence." }] },
    { id: "l4", company: "Brightline Studios", contact: "Maya Ortiz", title: "Producer", product: "p2", value: 948, stage: "qualified", score: 81, source: "Inbound", owner: "sift", days: 1, next: "Route to Knock for a demo", timeline: [{ m: 60, t: "Sift scored Brightline A-tier. 12 invoices a week, no tool in place." }, { m: 1440, t: "Inbound form: 'need invoicing that chases itself'." }] },
    { id: "l5", company: "Harbor & Co.", contact: "Tom Becker", title: "Partner", product: "p1", value: 2736, stage: "negotiation", score: 89, source: "LinkedIn", owner: "deal", days: 8, next: "Close target Jan 8", timeline: [{ m: 420, t: "Tom asked to bundle InvoicePilot at a 12% discount." }, { m: 2600, t: "Security review passed. Mutual action plan sent." }] },
    { id: "l6", company: "Kestrel Freight", contact: "Nina Kovacs", title: "VP Operations", product: "p4", value: 24000, stage: "proposal", score: 84, source: "Webinar", owner: "quill", days: 6, next: "SOW out for e-signature", timeline: [{ m: 120, t: "Quill cleared legal. Only the liability cap needed a redline." }, { m: 1900, t: "Nina confirmed scope: 2 sites, 40 users, Q1 go-live." }] },
    { id: "l7", company: "Lightpath Health", contact: "Sam Osei", title: "IT Lead", product: "p5", value: 54000, stage: "contacted", score: 76, source: "Conference", owner: "knock", days: 4, next: "Technical call Thursday", timeline: [{ m: 260, t: "Sam asked for a security overview and uptime SLA." }, { m: 2400, t: "First call — 3 teams, 11 workflows to automate." }] },
    { id: "l8", company: "Terraform Coffee", contact: "Jules Martin", title: "Owner", product: "p3", value: 468, stage: "qualified", score: 72, source: "Instagram", owner: "sift", days: 2, next: "Send Fieldkit trial", timeline: [{ m: 500, t: "Jules runs 6 trucks and tracks jobs on paper." }, { m: 1500, t: "Inbound DM — asked for pricing." }] },
    { id: "l9", company: "Vantage Legal", contact: "Rachel Kim", title: "Managing Partner", product: "p1", value: 3576, stage: "contacted", score: 74, source: "Cold email", owner: "knock", days: 3, next: "Demo Thursday 10:00", timeline: [{ m: 150, t: "Knock booked a demo for Thursday at 10:00." }, { m: 900, t: "Rachel replied to Echo's second touch." }] },
    { id: "l10", company: "Orbit Fitness", contact: "Diego Alvarez", title: "General Manager", product: "p3", value: 468, stage: "sourced", score: 68, source: "Maps scrape", owner: "radar", days: 0, next: "Enrich and score", timeline: [{ m: 45, t: "Radar found Orbit in a local expansion news roundup." }] },
    { id: "l11", company: "Pinewood Realty", contact: "Hannah Lee", title: "Broker", product: "p2", value: 948, stage: "sourced", score: 65, source: "Referral", owner: "radar", days: 0, next: "Enrich and score", timeline: [{ m: 95, t: "Referred by Brightline's producer." }] },
    { id: "l12", company: "Cobalt Manufacturing", contact: "Peter Lang", title: "COO", product: "p4", value: 32000, stage: "qualified", score: 83, source: "Webinar", owner: "sift", days: 2, next: "Discovery call booked", timeline: [{ m: 300, t: "Sift verified 4 plants and a $40k services budget." }, { m: 1700, t: "Attended the ERP migration webinar." }] },
    { id: "l13", company: "Nimbus SaaS", contact: "Chloe Dubois", title: "Head of RevOps", product: "p5", value: 45000, stage: "sourced", score: 71, source: "Podcast", owner: "radar", days: 1, next: "Warm intro requested", timeline: [{ m: 700, t: "Chloe heard the founder episode on agent ops." }] },
    { id: "l14", company: "Sunrise Clinics", contact: "Omar Haddad", title: "Ops Manager", product: "p1", value: 2388, stage: "won", score: 91, source: "Inbound", owner: "deal", days: 12, next: "Onboarding by Halo", timeline: [{ m: 400, t: "Closed and paid. Halo started onboarding 6 seats." }, { m: 1450, t: "Trial converted after 9 days." }] },
    { id: "l15", company: "Ironclad Security", contact: "Victor Ilyin", title: "CTO", product: "p4", value: 16000, stage: "lost", score: 60, source: "Cold email", owner: "deal", days: 20, next: "Revisit in Q2", timeline: [{ m: 1200, t: "Lost to a budget freeze. Victor asked to revisit in Q2." }] }
  ];

  const approvals = [
    { id: "a1", agent: "deal", kind: "Discount", risk: "medium", title: "Approve a 10% close discount for Northwind Logistics", why: "Dana's procurement will sign today at $16,200. The discount stays inside your 15% floor and net margin holds at 61%. If we wait, the budget resets on Jan 2.", value: 16200, valueLabel: "$16,200", target: "Northwind Logistics", deadline: "4h", created: ago(38), policy: "Inside discount floor · margin 61%", effect: { type: "win", lead: "l1", amount: 16200, deposit: 6480 }, payload: { listPrice: "$18,000", proposed: "$16,200", discount: "10%", floor: "15%", margin: "61%", terms: "40 / 40 / 20" } },
    { id: "a2", agent: "echo", kind: "Campaign", risk: "low", title: "Launch the Fieldkit EU campaign to 250 prospects", why: "250 ICP-matched prospects in DACH logistics. The same sequence produced 9 replies and 3 demos last cohort. Daily cap is 40 sends, so there is no deliverability risk.", value: 46800, valueLabel: "$46.8k pipeline", target: "Fieldkit · DACH", deadline: "today", created: ago(64), policy: "Within send cap · domain warmed", effect: { type: "campaign", product: "p3", count: 2 }, payload: { prospects: 250, sequence: "3 steps over 8 days", dailyCap: 40, expectedReplies: 9, expectedDemos: 3 } },
    { id: "a3", agent: "quill", kind: "Contract", risk: "high", title: "Send Kestrel Freight's SOW for e-signature", why: "Legal clauses are cleared. The schedule is 40/40/20 on $24,000, with a 60-day delivery window. Kestrel's VP confirmed scope on yesterday's call. This is the largest deal in the pipeline.", value: 24000, valueLabel: "$24,000", target: "Kestrel Freight", deadline: "8h", created: ago(22), policy: "Legal reviewed · liability capped", effect: { type: "win", lead: "l6", amount: 24000, deposit: 9600 }, payload: { total: "$24,000", schedule: "40% / 40% / 20%", delivery: "60 days", liabilityCap: "$24,000", users: 40 } },
    { id: "a4", agent: "forge", kind: "Release", risk: "medium", title: "Deploy Relay CRM v2.4 to production", why: "QA passed 312 of 312 tests. The release ships saved views and the new pipeline API. Rollback is one click and the canary held at 2% for six hours.", value: 0, valueLabel: "No revenue at risk", target: "Relay CRM", deadline: "today", created: ago(80), policy: "Tests green · canary clean", effect: { type: "release", product: "p1" }, payload: { version: "v2.4", tests: "312 / 312", canary: "2% for 6h", rollback: "one click", migrations: "additive only" } },
    { id: "a5", agent: "till", kind: "Refund", risk: "low", title: "Refund Orbit Fitness $39 for a duplicate charge", why: "A plan change double-charged Diego in November. The refund keeps a customer worth $468 a year and the payment processor flags are already cleared.", value: 39, valueLabel: "$39", target: "Orbit Fitness", deadline: "this week", created: ago(140), policy: "Under $100 auto-policy", effect: { type: "refund", amount: 39, client: "Orbit Fitness" }, payload: { charge: "ch_3PqA…9f", reason: "duplicate", customerSince: "2025", ltv: "$468 / yr" } },
    { id: "a6", agent: "sift", kind: "Target list", risk: "low", title: "Approve a 120-account target list of manufacturing COOs", why: "Intent signals from 4 job postings and 2 funding events. Sift's model puts 31 of these accounts in the top decile for Atlas ERP fit. Radar is ready to enrich.", value: 96000, valueLabel: "$96k opportunity", target: "Atlas ERP · Midwest", deadline: "today", created: ago(110), policy: "ICP match 87%", effect: { type: "campaign", product: "p4", count: 2 }, payload: { accounts: 120, icpMatch: "87%", signals: 6, expectedQualified: 31, enrichmentCost: "$18" } }
  ];

  approvals.forEach((a) => {
    a.status = "pending";
    a.autoWait = 0;
    if (a.effect && a.effect.product) a.productId = a.effect.product;
  });

  const invoices = [
    { id: "i1", number: "INV-1042", client: "Northwind Logistics", amount: 7200, status: "sent", issued: ago(60), due: "in 12 days", lead: "l1" },
    { id: "i2", number: "INV-1041", client: "Sunrise Clinics", amount: 2388, status: "paid", issued: ago(1500), due: "paid Dec 26", lead: "l14" },
    { id: "i3", number: "INV-1039", client: "Harbor & Co.", amount: 2736, status: "overdue", issued: ago(4400), due: "12 days late", lead: "l5" },
    { id: "i4", number: "INV-1038", client: "Meridian Dental Group", amount: 1788, status: "paid", issued: ago(2900), due: "paid Dec 21", lead: "l2" },
    { id: "i5", number: "INV-1036", client: "Cobalt Manufacturing", amount: 9600, status: "sent", issued: ago(900), due: "in 6 days", lead: "l12" },
    { id: "i6", number: "INV-1033", client: "Lightpath Health", amount: 4500, status: "paid", issued: ago(3200), due: "paid Dec 19", lead: "l7" },
    { id: "i7", number: "INV-1029", client: "Kestrel Freight", amount: 7200, status: "overdue", issued: ago(5600), due: "21 days late", lead: "l6" }
  ];

  const events = [
    { id: "e1", agent: "till", text: "Collected $2,388 from Sunrise Clinics on INV-1041.", kind: "money", at: ago(6) },
    { id: "e2", agent: "knock", text: "Booked a demo with Vantage Legal for Thursday 10:00.", kind: "info", at: ago(14) },
    { id: "e3", agent: "radar", text: "Enriched 24 contacts at mid-market logistics firms. 6 match the ICP exactly.", kind: "info", at: ago(21) },
    { id: "e4", agent: "probe", text: "Dependency audit of the Relay API: 0 critical, 2 low. Patch queued.", kind: "info", at: ago(33) },
    { id: "e5", agent: "deal", text: "Northwind is signature-ready. Waiting on your discount decision.", kind: "approval", at: ago(38) },
    { id: "e6", agent: "halo", text: "Onboarded Meridian Dental's team of 6. Time-to-value: 2 days.", kind: "win", at: ago(52) },
    { id: "e7", agent: "echo", text: "Fieldkit sequence finished at 41% open and 9% reply over 5 days.", kind: "info", at: ago(66) },
    { id: "e8", agent: "forge", text: "Relay CRM v2.4 is staged. Canary held at 2% with zero errors.", kind: "approval", at: ago(80) },
    { id: "e9", agent: "lens", text: "Attribution refresh: LinkedIn drives 42% of pipeline, referrals 27%.", kind: "info", at: ago(96) },
    { id: "e10", agent: "nova", text: "Morning plan ready. 6 decisions need you — about 12 minutes.", kind: "info", at: ago(120) }
  ];

  const reports = [
    {
      id: "r1", title: "Week 52 operating digest", range: "Dec 22 – Dec 28", createdAt: ago(2880),
      summary: "MRR grew 8.1% to $67,212 on the back of two retainer expansions and a clean Relay release. Pipeline added $38.6k, mostly from LinkedIn. One risk: $9.9k in overdue invoices, both being chased by Till.",
      metrics: [
        { label: "MRR", value: "$67,212", delta: "+8.1%" },
        { label: "Cash collected", value: "$31,846", delta: "+14.2%" },
        { label: "Deals won", value: "4", delta: "+1" },
        { label: "CAC", value: "$214", delta: "-9.0%" }
      ],
      highlights: [
        "Sunrise Clinics closed at $2,388 ARR and was onboarded in 2 days.",
        "Relay CRM shipped saved views to 128 accounts with no rollback.",
        "LinkedIn produced 42% of new pipeline; cold email reply rate fell to 3.1%.",
        "Fieldkit beta added 11 crews; offline sync is the most-requested feature."
      ],
      sources: [{ name: "LinkedIn", value: 42 }, { name: "Referrals", value: 27 }, { name: "Inbound", value: 18 }, { name: "Cold email", value: 9 }, { name: "Other", value: 4 }]
    },
    {
      id: "r2", title: "Q4 pipeline review", range: "Oct 1 – Dec 28", createdAt: ago(7200),
      summary: "Q4 closed at $96,240 in new contract value. Atlas ERP deployments are the highest-value motion but take 34 days to close. The AI Ops retainer is the fastest at 12 days. Recommendation: shift 20% of outreach capacity to retainers in January.",
      metrics: [
        { label: "Closed", value: "$96,240", delta: "+22%" },
        { label: "Win rate", value: "34%", delta: "+4 pts" },
        { label: "Avg. cycle", value: "24 days", delta: "-6 days" },
        { label: "Pipeline", value: "$214.9k", delta: "+18%" }
      ],
      highlights: [
        "Atlas ERP: 6 deployments worth $96k. Longest cycle at 34 days.",
        "AI Ops retainers closed 3 of 4 proposals, 12-day average cycle.",
        "Mobile Fieldkit is a lead magnet: 46 beta crews, 19% convert to paid.",
        "Churn held at 1.2% monthly, all voluntary downgrades."
      ],
      sources: [{ name: "LinkedIn", value: 38 }, { name: "Referrals", value: 31 }, { name: "Webinars", value: 16 }, { name: "Cold email", value: 10 }, { name: "Other", value: 5 }]
    }
  ];

  const plan = [
    { id: "pl1", text: "Approve the Northwind discount before the budget resets", done: false, meta: "Deal · $16,200", href: "approvals" },
    { id: "pl2", text: "Sign off on Kestrel Freight's SOW", done: false, meta: "Contracts · $24,000", href: "approvals" },
    { id: "pl3", text: "Record a 2-minute Fieldkit beta walkthrough", done: false, meta: "Founder only · 10 min" },
    { id: "pl4", text: "Review the week 52 digest from Lens", done: true, meta: "Reports · 4 min" },
    { id: "pl5", text: "Approve January capacity plan", done: false, meta: "Nova · 5 min", href: "agents" }
  ];

  const chat = [
    { role: "user", at: ago(118), text: "Set up the morning. One screen: cash, pipeline, and what needs me." },
    { role: "nova", at: ago(116), text: "Queued. Radar is sourcing, Till is chasing the two overdue invoices, and Lens is refreshing attribution. I'll only bring you decisions that move money or touch a customer." },
    { role: "user", at: ago(34), text: "Give me the one-screen version. What actually needs me today?" },
    { role: "nova", at: ago(27), text: "Morning, Syed. Overnight the team sourced 12 leads, booked 2 demos, and collected $2,388 from Sunrise Clinics. Northwind is the one that matters today: Dana signs if you approve the 10% discount, and their budget resets January 2." }
  ];

  const series = [
    { label: "W41", value: 38900 }, { label: "W42", value: 40100 }, { label: "W43", value: 41800 },
    { label: "W44", value: 43200 }, { label: "W45", value: 45700 }, { label: "W46", value: 47100 },
    { label: "W47", value: 49600 }, { label: "W48", value: 52400 }, { label: "W49", value: 55900 },
    { label: "W50", value: 58600 }, { label: "W51", value: 62180 }, { label: "W52", value: 67212 }
  ];

  return {
    version: 4,
    founder: { name: "Syed", full: "Syed Mastafa", initials: "SM", company: "Prome AI" },
    view: "command",
    autonomy: "supervised",
    tick: 0,
    agents, products, leads, approvals, invoices, events, reports, plan, chat,
    series,
    stats: {
      cashMtd: 84260,
      cashPrev: 71200,
      winRate: 34,
      founderMinutes: 12,
      autonomyPct: 78,
      newLeadsToday: 12,
      demosBooked: 2
    },
    seq: { approval: 10, invoice: 1043, lead: 20, event: 20 }
  };
})();
