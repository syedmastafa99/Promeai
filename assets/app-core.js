/* Core: icons, state, helpers, chrome, palette */

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/>',
  pipeline: '<path d="M3 5h18l-7 8v6l-4-2v-4L3 5Z"/>',
  box: '<path d="M21 8.5 12 3 3 8.5v7L12 21l9-5.5v-7Z"/><path d="M3 8.5 12 14l9-5.5"/><path d="M12 14v7"/>',
  approve: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 2.6 2.6L16 9"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  console: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>',
  arrowUpRight: '<path d="M7 17 17 7"/><path d="M9 7h8v8"/>',
  arrowRight: '<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m4.5 12.5 4.5 4.5L19.5 6.5"/>',
  play: '<path d="M8 5.5v13l11-6.5-11-6.5Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M12 3v12"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4 19h16"/>',
  send: '<path d="m21 3-9.5 18-2.2-7.3L2 11.5 21 3Z"/><path d="M21 3 9.3 13.7"/>',
  alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5M12 17v.5"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.3 3 7.4 7 9.5 4-2.1 7-5.2 7-9.5V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  zap: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  file: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.2A3 3 0 0 1 16 11M17 14.6c2.6.4 4.5 2.4 4.5 5.4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>'
};

function icon(name, cls) {
  return `<svg class="ic ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

const el = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const uid = (p) => p + Date.now().toString(36).slice(-4) + Math.floor(Math.random() * 999);

function moneyFull(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

function rel(ts) {
  if (!ts) return "just now";
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 45) return "just now";
  if (s < 3600) return Math.round(s / 60) + "m ago";
  if (s < 86400) return Math.round(s / 3600) + "h ago";
  return Math.round(s / 86400) + "d ago";
}

function todayLabel() {
  return new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

const AUTONOMY = {
  supervised: { label: "Supervised", color: "#F5B34A", desc: "Every risky action waits for you. The safe default." },
  copilot: { label: "Copilot", color: "#7FB8F7", desc: "Agents run routine work; you steer the week." },
  autopilot: { label: "Autopilot", color: "#C8F751", desc: "Agents run end to end. Money and contracts still wait for you." }
};

const STORAGE_KEY = "solofounder.workspace.v2";

function freshState() {
  return JSON.parse(JSON.stringify(window.SEED));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === window.SEED.version) return parsed;
    }
  } catch (e) { /* storage unavailable */ }
  return freshState();
}

let state = loadState();

const ui = {
  drawer: null,
  paletteOpen: false,
  q: "",
  sel: 0,
  items: [],
  agentFilter: "all",
  dealFilter: "all",
  showLost: false,
  approvalFilter: "all",
  expanded: new Set(),
  rejecting: null,
  revising: null,
  typing: false,
  prefill: null,
  lastView: null
};

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

const pending = () => state.approvals.filter((a) => a.status === "pending");
const agentById = (id) => state.agents.find((a) => a.id === id) || state.agents[0];
const leadById = (id) => state.leads.find((l) => l.id === id);
const productById = (id) => state.products.find((p) => p.id === id);
const totalMRR = () => state.products.reduce((s, p) => s + (p.mrr || 0), 0);
const pipelineValue = () => state.leads.filter((l) => !["won", "lost"].includes(l.stage)).reduce((s, l) => s + l.value, 0);
const overdueTotal = () => state.invoices.filter((i) => i.status === "overdue").reduce((s, i) => s + i.amount, 0);
const autonomyLabel = () => AUTONOMY[state.autonomy].label;

const NAV = [
  { view: "command", label: "Command center", icon: "grid", group: "Operate" },
  { view: "agents", label: "Agents", icon: "bot", group: "Operate", count: () => state.agents.length },
  { view: "pipeline", label: "Pipeline", icon: "pipeline", group: "Operate", count: () => state.leads.filter((l) => !["won", "lost"].includes(l.stage)).length },
  { view: "products", label: "Products", icon: "box", group: "Operate" },
  { view: "approvals", label: "Approvals", icon: "approve", group: "Decide & collect", count: () => pending().length, alert: true },
  { view: "revenue", label: "Revenue", icon: "money", group: "Decide & collect" },
  { view: "reports", label: "Reports", icon: "chart", group: "Decide & collect" },
  { view: "console", label: "Console", icon: "console", group: "Decide & collect" }
];

const META = {
  command: { title: "Command center", sub: () => `${todayLabel()} · ${state.agents.filter((a) => a.status === "running").length} agents working` },
  agents: { title: "Agents", sub: () => `${state.agents.length} agents · ${autonomyLabel()} autonomy` },
  pipeline: { title: "Pipeline", sub: () => `${money(pipelineValue())} in play · ${state.leads.filter((l) => !["won", "lost"].includes(l.stage)).length} live deals` },
  products: { title: "Products", sub: () => `${state.products.length} offers · ${money(totalMRR())} MRR` },
  approvals: { title: "Approvals", sub: () => `${pending().length} waiting · money, contracts & releases` },
  revenue: { title: "Revenue", sub: () => `${moneyFull(totalMRR())} MRR · ${moneyFull(state.stats.cashMtd)} collected MTD` },
  reports: { title: "Reports", sub: () => "Written by Lens, every week" },
  console: { title: "Console", sub: () => "Direct line to Nova" }
};

function renderNav() {
  let html = "", group = "";
  NAV.forEach((n) => {
    if (n.group !== group) { group = n.group; html += `<div class="nav-label">${group}</div>`; }
    const count = n.count ? n.count() : 0;
    html += `<button class="nav-item ${state.view === n.view ? "active" : ""}" data-action="nav" data-view="${n.view}" title="${n.label}" aria-label="${n.label}">
      ${icon(n.icon)}<span class="label">${n.label}</span>
      ${n.count && count ? `<span class="nav-count ${n.alert ? "alert" : ""}">${count}</span>` : ""}
    </button>`;
  });
  el("nav").innerHTML = html;

  const items = [
    ["command", "Home", "grid"],
    ["pipeline", "Deals", "pipeline"],
    ["approvals", "Approve", "approve"],
    ["revenue", "Money", "money"],
    ["console", "Nova", "console"]
  ];
  el("mobile-nav").innerHTML = items.map(([view, label, ic]) => `<button class="m-item ${state.view === view ? "active" : ""}" data-action="nav" data-view="${view}">${icon(ic)}<span>${label}</span>${view === "approvals" && pending().length ? `<span class="m-badge">${pending().length}</span>` : ""}</button>`).join("");
}

function updateTopbar() {
  const a = AUTONOMY[state.autonomy];
  el("autonomy-label").textContent = a.label;
  el("autonomy-dot").style.background = a.color;
  el("bell-dot").style.display = pending().length ? "block" : "none";
  el("agents-online").textContent = state.agents.filter((x) => x.status !== "paused").length;
}

function renderAutonomyMenu() {
  el("autonomy-menu").innerHTML = Object.entries(AUTONOMY).map(([k, v]) => `<button class="auto-option ${state.autonomy === k ? "active" : ""}" data-action="set-autonomy" data-value="${k}">
    <span class="autonomy-dot" style="background:${v.color}"></span>
    <span><strong>${v.label}</strong><span>${v.desc}</span></span>
  </button>`).join("");
}

function render() {
  const meta = META[state.view] || META.command;
  el("view-title").textContent = meta.title;
  el("view-sub").textContent = meta.sub();
  updateTopbar();
  renderNav();

  const v = el("view");
  const y = window.scrollY;
  const fn = window.VIEWS[state.view] || window.VIEWS.command;
  v.innerHTML = fn();
  if (ui.lastView !== state.view) {
    v.classList.remove("enter");
    void v.offsetWidth;
    v.classList.add("enter");
  }
  ui.lastView = state.view;
  window.scrollTo(0, y);

  if (state.view === "console") {
    const input = el("chat-input");
    if (input && ui.prefill) {
      input.value = ui.prefill;
      ui.prefill = null;
      input.focus();
      input.style.height = "auto";
      input.style.height = Math.min(130, input.scrollHeight) + "px";
    }
    scrollChat();
  }
}

function updateChrome() {
  updateTopbar();
  renderNav();
}

function setView(view) {
  state.view = view;
  ui.rejecting = null;
  ui.revising = null;
  ui.drawer = null;
  renderDrawer();
  setSidebar(false);
  save();
  window.scrollTo(0, 0);
  render();
}

function setSidebar(open) {
  el("sidebar").classList.toggle("open", open);
  el("sidebar-scrim").classList.toggle("show", open);
}

function openDrawer(type, id) {
  ui.drawer = { type, id };
  renderDrawer();
}

function closeDrawer() {
  ui.drawer = null;
  renderDrawer();
}

/* ---------- command palette ---------- */
function paletteItems() {
  const q = (ui.q || "").trim().toLowerCase();
  const acts = NAV.map((n) => ({ group: "Go to", label: n.label, sub: "View", icon: n.icon, run: () => setView(n.view) }));
  acts.push(
    { group: "Actions", label: "Approve all low-risk decisions", sub: `${pending().filter((a) => a.risk === "low").length} waiting`, icon: "check", run: () => { if (!approveLow()) toast("Nothing to approve", "The low-risk queue is already clear.", "amber"); } },
    { group: "Actions", label: "Generate this week's report", sub: "Lens", icon: "chart", run: () => generateReport(true) },
    { group: "Actions", label: "Talk to Nova", sub: "Console", icon: "console", run: () => setView("console") },
    { group: "Actions", label: "Open approvals", sub: `${pending().length} waiting`, icon: "approve", run: () => setView("approvals") },
    { group: "Actions", label: "Reset demo workspace", sub: "Restores seeded data", icon: "refresh", run: () => resetDemo() }
  );
  const agents = state.agents.map((a) => ({ group: "Agents", label: a.name, sub: a.role, icon: "bot", run: () => openDrawer("agent", a.id) }));
  const deals = state.leads.map((l) => ({ group: "Deals", label: l.company, sub: `${l.contact} · ${money(l.value)}`, icon: "target", run: () => openDrawer("deal", l.id) }));
  const offers = state.products.map((p) => ({ group: "Offers", label: p.name, sub: p.kind, icon: "box", run: () => openDrawer("product", p.id) }));
  const all = acts.concat(agents, deals, offers);
  const filtered = q ? all.filter((i) => (i.label + " " + i.sub + " " + i.group).toLowerCase().includes(q)) : all;
  return filtered.slice(0, 40);
}

function openPalette() {
  ui.paletteOpen = true;
  ui.q = "";
  ui.sel = 0;
  el("palette-root").innerHTML = `<div class="overlay" data-action="palette-backdrop">
    <div class="palette" role="dialog" aria-modal="true" aria-label="Search and commands">
      <div class="palette-input">${icon("search")}<input id="palette-input" placeholder="Search agents, deals, offers, or run a command" autocomplete="off" spellcheck="false" /><kbd>esc</kbd><button class="palette-close" data-action="close-palette" aria-label="Close search">${icon("x")}</button></div>
      <div class="palette-list" id="palette-list"></div>
      <div class="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>⌘K</kbd> toggle</span></div>
    </div>
  </div>`;
  renderPaletteList();
  const input = el("palette-input");
  if (input) input.focus();
}

function renderPaletteList() {
  const list = el("palette-list");
  if (!list) return;
  ui.items = paletteItems();
  if (!ui.items.length) { list.innerHTML = `<div class="p-empty">No matches. Try “approve”, “Northwind”, or “report”.</div>`; return; }
  if (ui.sel >= ui.items.length) ui.sel = 0;
  let html = "", group = "";
  ui.items.forEach((it, i) => {
    if (it.group !== group) { group = it.group; html += `<div class="p-group">${group}</div>`; }
    html += `<button class="p-item ${i === ui.sel ? "sel" : ""}" data-action="palette-run" data-index="${i}"><span class="p-ico">${icon(it.icon)}</span><span class="p-label">${esc(it.label)}</span><span class="p-sub">${esc(it.sub || "")}</span></button>`;
  });
  list.innerHTML = html;
}

function updatePaletteSel() {
  const list = el("palette-list");
  if (!list) return;
  [...list.querySelectorAll(".p-item")].forEach((b, i) => b.classList.toggle("sel", i === ui.sel));
  const sel = list.querySelector(".p-item.sel");
  if (sel) sel.scrollIntoView({ block: "nearest" });
}

function runPalette(index) {
  const item = ui.items[index];
  closePalette();
  if (item) item.run();
}

function closePalette() {
  ui.paletteOpen = false;
  el("palette-root").innerHTML = "";
}
