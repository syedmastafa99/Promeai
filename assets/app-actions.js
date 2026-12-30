/* Actions, effects, simulation, chat, boot */

function toast(title, sub, kind) {
  const root = el("toast-root");
  if (!root) return;
  while (root.children.length > 3) root.firstElementChild.remove();
  const div = document.createElement("div");
  div.className = "toast";
  const ico = kind === "rose" ? "alert" : kind === "amber" ? "clock" : "check";
  div.innerHTML = `<span class="t-ico ${kind === "amber" ? "amber" : kind === "rose" ? "rose" : ""}">${icon(ico)}</span>
    <div class="t-body"><strong>${esc(title)}</strong>${sub ? `<span>${esc(sub)}</span>` : ""}</div>
    <button class="t-close" aria-label="Dismiss">${icon("x")}</button>`;
  root.appendChild(div);
  const close = () => {
    div.style.opacity = "0";
    div.style.transform = "translateY(6px)";
    div.style.transition = "opacity .18s, transform .18s";
    setTimeout(() => div.remove(), 200);
  };
  div.querySelector(".t-close").onclick = close;
  setTimeout(close, 5400);
}

function pushEvent(agent, text, kind) {
  state.events.unshift({ id: uid("e"), agent, text, kind: kind || "info", at: Date.now() });
  if (state.events.length > 80) state.events.length = 80;
}

function addInvoice(client, amount, leadId) {
  state.seq.invoice += 1;
  state.invoices.unshift({
    id: "i" + state.seq.invoice,
    number: "INV-" + state.seq.invoice,
    client,
    amount,
    status: "sent",
    issued: Date.now(),
    due: "in 14 days",
    lead: leadId || null,
    age: 0
  });
}

function applyEffect(a) {
  const e = a.effect || {};
  if (e.type === "win") {
    const lead = leadById(e.lead);
    if (e.lead === "l1") { const it = state.plan.find((x) => x.id === "pl1"); if (it) it.done = true; }
    if (e.lead === "l6") { const it = state.plan.find((x) => x.id === "pl2"); if (it) it.done = true; }
    const client = lead ? lead.company : a.target;
    if (lead) {
      lead.stage = "won";
      lead.value = e.amount || lead.value;
      lead.days = 0;
      lead.next = "Closed — handoff to Halo";
      lead.timeline = lead.timeline || [];
      lead.timeline.unshift({ m: 0, t: `Won at ${moneyFull(lead.value)}. Approval logged, contract countersigned, onboarding queued.` });
    }
    if (e.deposit) addInvoice(client, e.deposit, lead ? lead.id : null);
    pushEvent("till", `Sent a ${moneyFull(e.deposit || 0)} deposit invoice to ${client}.`, "money");
    pushEvent("halo", `${client} moved to onboarding. Kickoff checklist and training links queued.`, "win");
    pushEvent("nova", `${client} is closed at ${moneyFull(e.amount || a.value)}. I moved three agents onto delivery.`, "win");
  } else if (e.type === "campaign") {
    const p = productById(e.product);
    for (let i = 0; i < (e.count || 2); i++) addWildLead(p);
    pushEvent(a.agent, `Campaign live for ${p.name}. First touches go out over the next 8 days.`, "info");
  } else if (e.type === "release") {
    const p = productById(e.product);
    if (p) {
      p.version = "v2.5";
      p.status = "Live";
      p.built = 100;
      p.customers += 2;
      p.mrr += 298;
    }
    state.stats.mrr = totalMRR();
    syncSeries();
    pushEvent("forge", "Relay CRM v2.5 is live. Canary promoted to 100% with zero errors.", "win");
    pushEvent("halo", "Release notes went to 128 Relay accounts. No support tickets so far.", "info");
    pushEvent("till", "Two upgrades came back from the release email: +$298 MRR.", "money");
  } else if (e.type === "refund") {
    state.stats.cashMtd -= e.amount || 0;
    pushEvent("till", `Refunded ${moneyFull(e.amount || 0)} to ${e.client || a.target}. Account retained, CSAT intact.`, "money");
  }
  syncSeries();
}

function syncSeries() {
  if (state.series && state.series.length) state.series[state.series.length - 1].value = totalMRR();
}

function approve(id, opts) {
  opts = opts || {};
  const a = state.approvals.find((x) => x.id === id);
  if (!a || a.status !== "pending") return false;
  a.status = "approved";
  a.decidedAt = Date.now();
  a.auto = !!opts.auto;
  applyEffect(a);
  const ag = agentById(a.agent);
  if (ag && ag.status === "waiting") {
    ag.status = "running";
    ag.progress = Math.round(6 + Math.random() * 10);
    ag.task = randomTask(ag.id);
  }
  pushEvent(a.agent, `${opts.auto ? "Auto-approved" : "Approved"} · ${a.title}`, "approval");
  save();
  if (!opts.silent) {
    toast(opts.auto ? "Auto-approved" : "Approved", `${a.title} · ${a.valueLabel}`, "lime");
    render();
    if (ui.drawer) renderDrawer();
  }
  return true;
}

function decide(id, status, note) {
  const a = state.approvals.find((x) => x.id === id);
  if (!a || a.status !== "pending") return;
  a.note = note || "";
  if (status === "revising") {
    a.status = "revising";
    a.wait = 0;
    pushEvent(a.agent, `Revision requested · ${a.title}`);
    toast("Sent back for changes", note || `${agentById(a.agent).name} will revise and resubmit.`, "amber");
  } else {
    a.status = "rejected";
    a.decidedAt = Date.now();
    pushEvent(a.agent, `Rejected · ${a.title}`);
    toast("Decision rejected", note || "The agent will log it and move on.", "rose");
  }
  ui.rejecting = null;
  ui.revising = null;
  save();
  render();
  if (ui.drawer) renderDrawer();
}

function approveLow() {
  const ids = pending().filter((a) => a.risk === "low").map((a) => a.id);
  if (!ids.length) return 0;
  let n = 0;
  ids.forEach((id) => { if (approve(id, { silent: true, auto: true })) n += 1; });
  save();
  toast(`Approved ${n} low-risk ${n === 1 ? "decision" : "decisions"}`, "The agents keep moving. High-risk items still wait for you.");
  render();
  if (ui.drawer) renderDrawer();
  return n;
}

const LEAD_POOL = [
  ["Vela Freight", "Marta Ruiz", "Head of Ops"], ["Juniper Works", "Eli Cohen", "COO"],
  ["Atlas Dental", "Nora Blake", "Owner"], ["Cobalt Studio", "Ravi Mehta", "Producer"],
  ["Northstar Roofing", "Bea Fleming", "GM"], ["Pollen Goods", "Owen Park", "Founder"],
  ["Harborline", "Sofia Lind", "VP Ops"], ["Quarry & Co", "Dmitri Volkov", "Partner"],
  ["Bluebird Clinics", "Aisha Bello", "Ops Lead"], ["Foundry 22", "Liam Walsh", "CTO"],
  ["Sable Interiors", "Grace Kim", "Principal"], ["Meridian West", "Jonas Berg", "COO"]
];

function addWildLead(product) {
  const p = product || pick(state.products);
  const unused = LEAD_POOL.filter((x) => !state.leads.some((l) => l.company === x[0]));
  if (!unused.length) return;
  const [company, contact, title] = pick(unused);
  state.seq.lead += 1;
  const value = p.kind === "Custom software" ? 12000 + Math.round(Math.random() * 18) * 1000 : p.price * 12;
  const sources = ["LinkedIn", "Inbound", "Referral", "Cold email", "Webinar", "Podcast"];
  state.leads.unshift({
    id: "l" + state.seq.lead, company, contact, title, product: p.id, value,
    stage: "sourced", score: 62 + Math.floor(Math.random() * 22), source: pick(sources),
    owner: "radar", days: 0, next: "Enrich and score",
    timeline: [{ m: 0, t: `Radar sourced ${company} from ${pick(sources)} and matched it to ${p.name}.` }]
  });
  state.stats.newLeadsToday += 1;
  pushEvent("radar", `Added ${company} to the top of the funnel. ${p.name} fit looks strong.`);
}

function approvalBase(o) {
  return Object.assign({ id: uid("a"), status: "pending", created: Date.now(), value: 0, valueLabel: "", target: "", deadline: "today", policy: "", payload: {}, wait: 0 }, o);
}

function createCampaignApproval(p) {
  const existing = pending().find((a) => a.kind === "Campaign" && a.productId === p.id);
  if (existing) return existing;
  const prospects = 180 + Math.floor(Math.random() * 90);
  const a = approvalBase({
    agent: "echo", kind: "Campaign", risk: "low", productId: p.id,
    title: `Launch a ${p.name} campaign to ${prospects} prospects`,
    why: `Echo matched ${prospects} accounts to the ${p.name} ICP. A 3-step sequence over 8 days, capped at 40 sends a day. Last cohort replied at 9%, so I expect 2 to 3 demos.`,
    value: p.price * 12 * 5, valueLabel: `${money(p.price * 12 * 5)} pipeline`,
    target: `${p.name} · new cohort`, deadline: "today", policy: "Within send cap · domain warmed",
    effect: { type: "campaign", product: p.id, count: 2 },
    payload: { prospects, sequence: "3 steps over 8 days", dailyCap: 40, expectedReplies: 9, expectedDemos: 3 }
  });
  state.approvals.unshift(a);
  pushEvent("echo", `Drafted a ${p.name} campaign for your approval.`, "approval");
  pushEvent("nova", `Echo has a ${p.name} campaign ready. It needs one click from you.`, "info");
  save();
  return a;
}

function spawnApproval() {
  const lead = state.leads.find((l) => ["proposal", "negotiation"].includes(l.stage));
  if (lead && !pending().some((a) => a.effect && a.effect.lead === lead.id)) {
    const discounted = Math.round(lead.value * 0.92);
    state.approvals.unshift(approvalBase({
      agent: "deal", kind: "Discount", risk: "medium",
      title: `Approve an 8% close discount for ${lead.company}`,
      why: `${lead.contact} is ready to sign at ${moneyFull(discounted)}. The discount stays under your 15% floor and net margin holds above 58%. Waiting risks the budget cycle.`,
      value: discounted, valueLabel: moneyFull(discounted), target: lead.company, deadline: "today",
      policy: "Inside discount floor", effect: { type: "win", lead: lead.id, amount: discounted, deposit: Math.round(discounted * 0.4) },
      payload: { listPrice: moneyFull(lead.value), proposed: moneyFull(discounted), discount: "8%", floor: "15%", terms: "40 / 40 / 20" }
    }));
    pushEvent("deal", `${lead.company} is ready to close. I put an 8% discount in your queue.`, "approval");
    return;
  }
  const p = pick(state.products);
  createCampaignApproval(p);
}

function launchCampaign(productId) {
  const p = productById(productId);
  const before = pending().length;
  const a = createCampaignApproval(p);
  if (pending().length === before && a.status === "pending") {
    toast("Already in your queue", `A ${p.name} campaign is waiting for approval.`, "amber");
  } else {
    toast("Campaign drafted", `Echo queued it in approvals · ${p.name}.`);
  }
  ui.drawer = { type: "approval", id: a.id };
  render();
  renderDrawer();
}

function advanceDeal(id) {
  const l = leadById(id);
  if (!l) return;
  const order = STAGES.map((s) => s[0]);
  const i = order.indexOf(l.stage);
  if (i < 0 || i >= order.length - 1) return;
  const next = order[i + 1];
  l.stage = next;
  l.days = 0;
  l.timeline = l.timeline || [];
  l.timeline.unshift({ m: 0, t: `Founder moved the deal to ${next}.` });
  if (next === "won") {
    addInvoice(l.company, Math.round(l.value * 0.4), l.id);
    pushEvent("till", `Deposit invoice queued for ${l.company}.`, "money");
    pushEvent("halo", `${l.company} onboarding kicked off.`, "win");
  }
  pushEvent("deal", `${l.company} advanced to ${next}.`, "info");
  toast("Deal advanced", `${l.company} → ${next}`);
  save();
  render();
  if (ui.drawer) renderDrawer();
}

function loseDeal(id) {
  const l = leadById(id);
  if (!l) return;
  l.stage = "lost";
  l.next = "Revisit next quarter";
  l.timeline = l.timeline || [];
  l.timeline.unshift({ m: 0, t: "Marked lost by founder. Nova will set a Q2 follow-up." });
  pushEvent("deal", `${l.company} marked lost. Follow-up scheduled for Q2.`, "info");
  toast("Marked lost", `${l.company} moved out of the pipeline.`, "amber");
  save();
  render();
  if (ui.drawer) renderDrawer();
}

function pauseAgent(id) {
  const a = agentById(id);
  a.status = "paused";
  a.task = "Paused by founder";
  pushEvent(id, "Paused by founder. Work is saved and resumable.", "info");
  toast(`${a.name} paused`, "Nothing is lost. Resume any time.");
  save();
  render();
  if (ui.drawer) renderDrawer();
}

function resumeAgent(id) {
  const a = agentById(id);
  a.status = "running";
  a.progress = 6;
  a.task = randomTask(id);
  pushEvent(id, "Resumed. Picking up where I left off.", "info");
  toast(`${a.name} is back`, a.task);
  save();
  render();
  if (ui.drawer) renderDrawer();
}

function setAutonomy(value) {
  state.autonomy = value;
  el("autonomy-menu").hidden = true;
  el("autonomy-btn").setAttribute("aria-expanded", "false");
  renderAutonomyMenu();
  pushEvent("nova", `Autonomy set to ${AUTONOMY[value].label}. ${value === "autopilot" ? "Low-risk work will now clear itself; money and contracts still escalate." : value === "copilot" ? "I'll keep you in the loop weekly and escalate anything external." : "I'll bring every risky action to you."}`, "info");
  toast("Autonomy updated", AUTONOMY[value].desc);
  save();
  render();
  if (ui.drawer) renderDrawer();
}

function nudgeInvoice(id) {
  const inv = state.invoices.find((i) => i.id === id);
  if (!inv) return;
  inv.lastNudge = "reminder sent just now";
  pushEvent("till", `Sent a payment reminder to ${inv.client} for ${inv.number}.`, "money");
  toast("Reminder sent", `${inv.client} · ${moneyFull(inv.amount)}`);
  save();
  render();
}

function generateReport(open) {
  const mrr = totalMRR();
  const pipe = pipelineValue();
  const live = state.leads.filter((l) => !["won", "lost"].includes(l.stage)).length;
  const won = state.leads.filter((l) => l.stage === "won").length;
  const d = new Date();
  const start = new Date(d.getTime() - 6 * 86400000);
  const fmt = (x) => x.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const week = Math.ceil((((d - new Date(d.getFullYear(), 0, 1)) / 86400000) + new Date(d.getFullYear(), 0, 1).getDay() + 1) / 7);
  const r = {
    id: "r" + Date.now(),
    title: `Week ${week} operating digest`,
    range: `${fmt(start)} – ${fmt(d)}`,
    createdAt: Date.now(),
    summary: `MRR holds at ${moneyFull(mrr)} with ${moneyFull(state.stats.cashMtd)} collected this month. Pipeline is ${moneyFull(pipe)} across ${live} live deals. ${pending().length} decisions are sitting with you; ${won} deals are closed overall. The fastest motion remains AI Ops retainers, and Fieldkit beta is converting at 19%.`,
    metrics: [
      { label: "MRR", value: moneyFull(mrr), delta: "+8.1%" },
      { label: "Cash collected", value: moneyFull(state.stats.cashMtd), delta: "+18.2%" },
      { label: "Deals won", value: String(won), delta: "all time" },
      { label: "Pipeline", value: moneyFull(pipe), delta: `${live} live` }
    ],
    highlights: [
      `${pending().length} decisions await founder review, worth ${money(pending().reduce((s, a) => s + a.value, 0))} in play.`,
      `LinkedIn remains the top source of pipeline at 42%; cold email reply rate is 3.1%.`,
      `Fieldkit beta holds 46 crews with 99.6% crash-free sessions.`,
      `${state.invoices.filter((i) => i.status === "overdue").length} invoices are overdue; Till has reminders queued.`
    ],
    sources: [{ name: "LinkedIn", value: 42 }, { name: "Referrals", value: 27 }, { name: "Inbound", value: 18 }, { name: "Cold email", value: 9 }, { name: "Other", value: 4 }]
  };
  state.reports.unshift(r);
  pushEvent("lens", `Generated ${r.title} from live workspace data.`, "info");
  save();
  render();
  if (open) {
    openDrawer("report", r.id);
    toast("Report ready", `${r.title} · written by Lens`);
  }
  return r;
}

function reportMarkdown(r) {
  return `# ${r.title}\n\n_${r.range} · generated ${new Date(r.createdAt).toLocaleString("en-US")} by Lens_\n\n## Summary\n\n${r.summary}\n\n## Metrics\n\n${r.metrics.map((m) => `- **${m.label}:** ${m.value} (${m.delta})`).join("\n")}\n\n## What moved\n\n${r.highlights.map((h) => `- ${h}`).join("\n")}\n\n## Pipeline by source\n\n${r.sources.map((s) => `- ${s.name}: ${s.value}%`).join("\n")}\n\n---\nGenerated by Solofounder AI.\n`;
}

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadReport(id) {
  const r = state.reports.find((x) => x.id === id);
  if (!r) return;
  download(r.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".md", reportMarkdown(r));
  toast("Report exported", "Markdown downloaded to your machine.");
}

function exportData() {
  download("solofounder-workspace.json", JSON.stringify(state, null, 2), "application/json");
  toast("Workspace exported", "A full JSON snapshot was downloaded.");
}

function resetDemo() {
  state = freshState();
  ui.drawer = null;
  ui.expanded = new Set();
  ui.rejecting = null;
  ui.revising = null;
  ui.typing = false;
  ui.prefill = null;
  ui.agentFilter = "all";
  ui.dealFilter = "all";
  ui.showLost = false;
  ui.approvalFilter = "all";
  save();
  renderDrawer();
  closePalette();
  setView("command");
  toast("Demo reset", "The seeded workspace is back. All local changes are cleared.");
}

/* ---------- chat ---------- */
function scrollChat() {
  const body = el("chat-body");
  if (body) body.scrollTop = body.scrollHeight;
}

function sendChatFromInput() {
  const input = el("chat-input");
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  input.style.height = "auto";
  state.chat.push({ role: "user", at: Date.now(), text });
  ui.typing = true;
  save();
  render();
  setTimeout(() => {
    const reply = novaRespond(text);
    state.chat.push({ role: "nova", at: Date.now(), text: reply });
    ui.typing = false;
    save();
    render();
  }, 850);
}

function novaRespond(text) {
  const t = text.toLowerCase();
  const p = pending();

  if (/hello|^hi\b|morning|hey/.test(t)) {
    const nw = leadById("l1");
    const nwPending = p.find((a) => a.effect && a.effect.lead === "l1");
    return `Morning. ${p.length} decisions are in your queue and ${state.agents.filter((a) => a.status === "running").length} agents are working. ${nwPending ? `Northwind is the one that matters: Dana signs today at ${moneyFull(16200)} if you approve the discount.` : nw && nw.stage === "won" ? `Northwind closed at ${moneyFull(nw.value)}; Halo is onboarding them now.` : "Nothing is on fire."}`;
  }
  if (/approve/.test(t)) {
    if (/low|all|risk/.test(t)) {
      const n = approveLow();
      return n ? `Approved ${n} low-risk ${n === 1 ? "item" : "items"} and told the agents to keep moving. Money and contracts still wait for you.` : "The low-risk queue is already clear. Everything left needs a founder signature.";
    }
    return `Open Approvals and approve the card you mean — I don't auto-click money decisions. The Northwind discount is the highest-value one today.`;
  }
  if (/report|digest|summary|investor/.test(t)) {
    const r = generateReport(false);
    return `Done. “${r.title}” is in Reports. Headline: ${moneyFull(totalMRR())} MRR, ${moneyFull(pipelineValue())} pipeline, ${p.length} decisions waiting. I can export it as markdown for the board pack.`;
  }
  if (/campaign|outreach|prospect|sequence|email/.test(t)) {
    const prod = /relay/.test(t) ? productById("p1") : /invoice/.test(t) ? productById("p2") : productById("p3");
    const a = createCampaignApproval(prod);
    return `The ${prod.name} campaign is drafted: ${a.payload.prospects} ICP accounts, 3 steps, 40 sends a day. I estimated ${a.payload.expectedDemos} demos. It is sitting in Approvals under “Campaign” — approve it and Echo starts tomorrow at 9am.`;
  }
  if (/build|ship|deploy|release|feature|app/.test(t)) {
    const existing = p.find((a) => a.kind === "Release");
    if (existing) return `Relay v2.4 is staged and waiting on your release approval. QA is green at 312/312 and the canary held at 2%.`;
    return `I can put a build on Forge's queue, but I need a scope: which offer, which feature, and the deadline. For example: “add Stripe invoicing to Relay by Friday.”`;
  }
  if (/discount|price|refund|money|cash/.test(t)) {
    return `Policy is simple: discounts under 15% and refunds under $100 are low risk, but I still surface them because it is your money. Right now ${moneyFull(state.stats.cashMtd)} is collected this month and ${moneyFull(state.invoices.filter((i) => i.status === "overdue").reduce((s, i) => s + i.amount, 0))} is overdue. Till has reminders queued.`;
  }
  if (/pipeline|deal|sales|close|northwind|kestrel/.test(t)) {
    const late = state.leads.filter((l) => ["proposal", "negotiation"].includes(l.stage)).sort((a, b) => b.value - a.value).slice(0, 3);
    const nwPending = p.find((a) => a.effect && a.effect.lead === "l1");
    const nw = leadById("l1");
    return `Pipeline is ${moneyFull(pipelineValue())} across ${state.leads.filter((l) => !["won", "lost"].includes(l.stage)).length} live deals. Closest to cash:\n\n${late.map((l) => `• ${l.company} — ${moneyFull(l.value)}, ${l.stage}. ${l.next}.`).join("\n")}${nwPending ? "\n\nNorthwind closes today if you approve the 10% discount." : nw && nw.stage === "won" ? "\n\nNorthwind is already in onboarding." : ""}`;
  }
  if (/plan|day|capacity|schedule|week|priority|attention/.test(t)) {
    const top = p.slice(0, 3);
    const nwPending = p.find((a) => a.effect && a.effect.lead === "l1");
    if (!top.length) return "Your founder queue is clear. Every agent is working; I'll ping you the moment something needs a signature.";
    return `Your ${Math.max(6, Math.round(p.length * 2.4 + 2))}-minute founder block:\n\n${top.map((a, i) => `${i + 1}. ${a.title} — ${a.valueLabel}, ${a.deadline}.`).join("\n")}\n\nEverything else is handled.${nwPending ? " If you only do one thing, do Northwind: the budget resets January 2." : ""}`;
  }
  if (/fieldkit|relay|invoicepilot|atlas/.test(t)) {
    const prod = /relay/.test(t) ? productById("p1") : /invoice/.test(t) ? productById("p2") : /atlas/.test(t) ? productById("p4") : productById("p3");
    return `${prod.name}: ${prod.priceLabel}, ${prod.customers} customers, ${prod.mrr ? moneyFull(prod.mrr) + " MRR" : "project revenue"}. ${prod.status === "Beta" ? "Beta is at " + prod.built + "% build with " + prod.customers + " crews." : "Live and stable."} ${prod.tagline}`;
  }
  return `Here is how I would run it: I will scope the work, assign the right agent, and bring you only the decision that needs a founder. ${p.length ? `Right now ${p.length} decisions are waiting — the biggest is “${p[0].title}”.` : "Your approval queue is clear right now."} Tell me the outcome you want and I will draft the plan.`;
}

/* ---------- simulation ---------- */
const TASKS = {
  nova: ["Rebalancing today's capacity across 6 agents", "Preparing tomorrow's founder brief", "Auditing agent spend against plan", "Routing new inbound to Sift", "Reviewing stalled deals with Deal"],
  radar: ["Enriching 24 contacts at mid-market logistics firms", "Scanning funding announcements for ERP triggers", "Building a 120-account list for Atlas", "Verifying emails for the Fieldkit cohort", "Watching 3 job boards for RevOps hires"],
  sift: ["Scoring this morning's inbound against the ICP", "Researching 6 accounts for discovery calls", "Refreshing ICP weights with last week's wins", "Building the daily A-tier list", "Checking firmographics on 18 new accounts"],
  echo: ["Writing sequence v4 for Atlas ERP", "A/B testing subject lines on 250 sends", "Personalizing first lines for DACH founders", "Cleaning the send list after 3 bounces", "Drafting a re-engagement sequence"],
  knock: ["Handling replies from yesterday's sequence", "Booking demos for next week", "Answering security questions from Lightpath", "Following up with Vantage Legal", "Triaging 9 new replies"],
  deal: ["Updating Northwind's mutual action plan", "Preparing Harbor & Co.'s bundle proposal", "Forecasting January close dates", "Re-engaging Ironclad for Q2", "Building a business case for Cobalt"],
  quill: ["Redlining Kestrel Freight's MSA", "Drafting a renewal for the AI Ops retainer", "Checking liability caps on 3 SOWs", "Chasing a countersignature from Meridian", "Updating the standard MSA template"],
  forge: ["Shipping saved views to Relay staging", "Refactoring the pipeline API", "Building an InvoicePilot payout report", "Fixing a timezone bug in Atlas migration", "Writing integration tests for webhooks"],
  pocket: ["Fieldkit build 214 — offline sync on TestFlight", "Fixing photo upload on Android", "Cutting build 215 for beta crews", "Optimizing app cold start", "Wiring push notifications"],
  probe: ["Dependency audit of the Relay pipeline API", "Running 312 regression tests", "Pen-testing the InvoicePilot export", "Checking Fieldkit crash reports", "Verifying the Atlas migration script"],
  till: ["Chasing 2 overdue invoices", "Reconciling Stripe payouts", "Sending payment links for new deals", "Preparing the monthly revenue report", "Handling a failed payment retry"],
  halo: ["Onboarding Meridian Dental's team", "Answering 4 support tickets", "Writing a Fieldkit help article", "Checking in with Sunrise Clinics", "Preparing the Q1 customer webinar"],
  lens: ["Refreshing channel attribution for this week", "Forecasting January MRR", "Auditing pipeline coverage", "Writing the week 53 digest", "Checking CAC by channel"]
};

const EVENT_LINES = {
  nova: ["Rebalanced capacity: Forge moves to the Northwind integration.", "Founder brief drafted. Three decisions, ranked by revenue at risk.", "Agent spend is 14% under plan for the month."],
  radar: ["Enriched 24 contacts at mid-market logistics firms. 6 match the ICP exactly.", "Found 3 accounts with fresh ERP intent signals.", "Verified 41 emails; bounce risk under 1%."],
  sift: ["Scored this morning's inbound: 3 A-tier, 11 B-tier. A-tier routed to Knock.", "Brightline Studios moved to A-tier after the ICP refresh.", "Built today's target list: 31 accounts, 87% match."],
  echo: ["Sequence v3 for Fieldkit finished at 41% open and 9% reply over 5 days.", "A/B test winner: short subject, first-name line. Reply rate +22%.", "Drafted 42 personalized first lines for the Atlas cohort."],
  knock: ["Booked a demo with Vantage Legal for Thursday 10:00.", "Handled a pricing objection from Quantile Labs; demo still on.", "Triaged 9 replies: 2 demos, 5 nurtures, 2 no-fits."],
  deal: ["Northwind is signature-ready. Waiting on your discount decision.", "Harbor & Co. asked for a bundle. I modeled a 12% discount at 63% margin.", "Moved Cobalt into a discovery call after the webinar."],
  quill: ["Kestrel's MSA is down to one open clause: the liability cap.", "Countersignature received from Meridian Dental.", "Renewal paper for the AI Ops retainer is drafted."],
  forge: ["Relay CRM v2.4 is staged. Canary held at 2% with zero errors.", "Shipped saved views to staging. 312 tests green.", "Payout report for InvoicePilot is in code review."],
  pocket: ["Fieldkit build 214 is on TestFlight with offline sync.", "Fixed the Android photo upload race. Build 215 is cooking.", "Cold start is down 18% after today's optimization."],
  probe: ["Dependency audit of the Relay API: 0 critical, 2 low. Patch queued.", "Ran the full regression suite: 312/312 pass.", "Fieldkit crash-free rate is 99.6% across 46 crews."],
  till: ["Collected $2,388 from Sunrise Clinics on INV-1041.", "Chased 2 overdue invoices. Harbor promised payment Friday.", "Reconciled this week's Stripe payouts. Zero mismatches."],
  halo: ["Onboarded Meridian Dental's team of 6. Time-to-value: 2 days.", "Answered 4 tickets. Median first response: 7 minutes.", "Published a Fieldkit help article on offline sync."],
  lens: ["Attribution refresh: LinkedIn drives 42% of pipeline, referrals 27%.", "Forecast updated: January MRR lands between $71k and $74k.", "CAC is down 9% this month, mostly from referral mix."]
};

function randomTask(id) {
  const pool = TASKS[id] || TASKS.nova;
  const a = agentById(id);
  let next = pick(pool);
  if (next === a.task) next = pick(pool);
  return next;
}

function randomEventLine(id) {
  return pick(EVENT_LINES[id] || EVENT_LINES.nova);
}

let lastUserAction = 0;
document.addEventListener("pointerdown", () => { lastUserAction = Date.now(); }, true);

function tick() {
  state.tick += 1;
  state.agents.forEach((a) => {
    if (a.status !== "running") return;
    a.progress = Math.min(100, a.progress + 2 + Math.random() * 7);
    if (a.progress >= 100) {
      a.progress = Math.round(4 + Math.random() * 12);
      a.tasks += 1;
      a.task = randomTask(a.id);
      pushEvent(a.id, randomEventLine(a.id), Math.random() < 0.18 ? "win" : "info");
    }
  });

  if (Math.random() < 0.6) {
    const running = state.agents.filter((a) => a.status === "running");
    const a = pick(running);
    if (a) pushEvent(a.id, randomEventLine(a.id), pick(["info", "info", "info", "money", "win"]));
  }

  state.approvals.forEach((a) => {
    if (a.status === "revising") {
      a.wait = (a.wait || 0) + 1;
      if (a.wait >= 3) {
        a.status = "pending";
        a.wait = 0;
        a.created = Date.now();
        pushEvent(a.agent, `Resubmitted with your notes · ${a.title}`, "approval");
      }
    }
  });

  state.invoices.forEach((inv) => {
    if (inv.status === "sent") {
      inv.age = (inv.age || 0) + 1;
      if (inv.age >= 2 && Math.random() < 0.35) {
        inv.status = "paid";
        inv.due = "paid just now";
        state.stats.cashMtd += inv.amount;
        pushEvent("till", `Collected ${moneyFull(inv.amount)} from ${inv.client} on ${inv.number}.`, "money");
      }
    }
  });

  if (state.tick % 9 === 0) addWildLead();
  if (state.tick % 11 === 0 && pending().length < 4) spawnApproval();

  if (state.autonomy === "autopilot") {
    const lows = pending().filter((a) => a.risk === "low");
    let n = 0;
    lows.forEach((a) => {
      a.autoWait = (a.autoWait || 0) + 1;
      if (a.autoWait >= 2 && approve(a.id, { silent: true, auto: true })) n += 1;
    });
    if (n) toast("Autopilot", `Auto-approved ${n} low-risk ${n === 1 ? "decision" : "decisions"}.`, "lime");
  }

  save();
  const interacting = Date.now() - lastUserAction < 1500;
  if (!ui.drawer && !ui.paletteOpen && !interacting) {
    if (state.view === "console") {
      updateChrome();
    } else {
      render();
    }
  } else {
    updateChrome();
    if (ui.drawer) renderDrawer();
  }
}

function startSim() {
  setInterval(tick, 3400);
}

/* ---------- events ---------- */
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-action]");
  if (!t) return;
  const d = t.dataset;
  switch (d.action) {
    case "nav": setView(d.view); break;
    case "open-palette": openPalette(); break;
    case "close-palette": closePalette(); break;
    case "palette-backdrop": if (e.target === t) closePalette(); break;
    case "palette-run": runPalette(Number(d.index)); break;
    case "toggle-autonomy": {
      const m = el("autonomy-menu");
      m.hidden = !m.hidden;
      el("autonomy-btn").setAttribute("aria-expanded", String(!m.hidden));
      break;
    }
    case "set-autonomy": setAutonomy(d.value); break;
    case "open-sidebar": setSidebar(true); break;
    case "close-sidebar": setSidebar(false); break;
    case "open-agent": openDrawer("agent", d.id); break;
    case "open-deal": openDrawer("deal", d.id); break;
    case "open-product": openDrawer("product", d.id); break;
    case "open-report": openDrawer("report", d.id); break;
    case "open-approval": openDrawer("approval", d.id); break;
    case "open-founder": openDrawer("founder"); break;
    case "close-drawer": closeDrawer(); break;
    case "open-approvals": closeDrawer(); setView("approvals"); break;
    case "approve": approve(d.id); break;
    case "approve-low": approveLow(); break;
    case "reject-open": ui.rejecting = d.id; ui.revising = null; ui.expanded.add(d.id); render(); break;
    case "revise-open": ui.revising = d.id; ui.rejecting = null; ui.expanded.add(d.id); render(); break;
    case "reject-cancel": ui.rejecting = null; ui.revising = null; render(); break;
    case "reject-confirm": {
      const note = (t.closest(".reject-box") || {}).querySelector ? t.closest(".reject-box").querySelector("textarea").value.trim() : "";
      decide(d.id, "rejected", note);
      break;
    }
    case "revise-confirm": {
      const note = t.closest(".reject-box").querySelector("textarea").value.trim();
      decide(d.id, "revising", note);
      break;
    }
    case "toggle-detail": {
      if (ui.expanded.has(d.id)) ui.expanded.delete(d.id); else ui.expanded.add(d.id);
      render();
      break;
    }
    case "toggle-plan": {
      const item = state.plan.find((x) => x.id === d.id);
      if (item) { item.done = !item.done; save(); render(); }
      break;
    }
    case "filter-agents": ui.agentFilter = d.filter; render(); break;
    case "filter-deals": ui.dealFilter = d.filter; render(); break;
    case "filter-approvals": ui.approvalFilter = d.filter; render(); break;
    case "toggle-lost": ui.showLost = !ui.showLost; render(); break;
    case "pause-agent": pauseAgent(d.id); break;
    case "resume-agent": resumeAgent(d.id); break;
    case "advance-deal": advanceDeal(d.id); break;
    case "lose-deal": loseDeal(d.id); break;
    case "launch-campaign": launchCampaign(d.id); break;
    case "message-agent": {
      const a = agentById(d.id);
      ui.prefill = `Give me a status update on your current work, ${a.name}, and tell me what you need from me.`;
      setView("console");
      break;
    }
    case "message-deal": {
      const l = leadById(d.id);
      ui.prefill = `What is the fastest path to closing ${l.company}? Draft the next step and tell me what needs approval.`;
      setView("console");
      break;
    }
    case "message-product": {
      const p = productById(d.id);
      ui.prefill = `Brief me on ${p.name}: what shipped this week, what is blocked, and what should I approve next?`;
      setView("console");
      break;
    }
    case "new-offer": {
      ui.prefill = "I want to launch a new offer. Draft the scope, pricing, target buyer, and a launch plan for my review.";
      setView("console");
      break;
    }
    case "gen-report": generateReport(true); break;
    case "download-report": downloadReport(d.id); break;
    case "nudge-invoice": nudgeInvoice(d.id); break;
    case "chat-send": sendChatFromInput(); break;
    case "chat-suggest": {
      const input = el("chat-input");
      if (input) input.value = d.text;
      sendChatFromInput();
      break;
    }
    case "reset-demo": resetDemo(); break;
    case "export-data": exportData(); break;
  }
});

document.addEventListener("input", (e) => {
  if (e.target.id === "palette-input") {
    ui.q = e.target.value;
    ui.sel = 0;
    renderPaletteList();
  }
  if (e.target.id === "chat-input") {
    e.target.style.height = "auto";
    e.target.style.height = Math.min(130, e.target.scrollHeight) + "px";
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (ui.paletteOpen) closePalette(); else openPalette();
    return;
  }
  if (ui.paletteOpen) {
    if (e.key === "Escape") { e.preventDefault(); closePalette(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); ui.sel = Math.min(ui.items.length - 1, ui.sel + 1); updatePaletteSel(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); ui.sel = Math.max(0, ui.sel - 1); updatePaletteSel(); }
    else if (e.key === "Enter") { e.preventDefault(); runPalette(ui.sel); }
    return;
  }
  if (e.key === "Escape") {
    if (ui.drawer) closeDrawer();
    const m = el("autonomy-menu");
    if (m) m.hidden = true;
    setSidebar(false);
  }
  if (e.target && e.target.id === "chat-input" && e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendChatFromInput();
  }
});

document.addEventListener("click", (e) => {
  if (!e.target.closest("#autonomy-wrap")) {
    const m = el("autonomy-menu");
    if (m) m.hidden = true;
  }
});

function boot() {
  window.VIEWS = {
    command: renderCommand,
    agents: renderAgents,
    pipeline: renderPipeline,
    products: renderProducts,
    approvals: renderApprovals,
    revenue: renderRevenue,
    reports: renderReports,
    console: renderConsole
  };
  renderAutonomyMenu();
  render();
  if (!location.search.includes("freeze")) startSim();
}

boot();
