/* Command center, agents, pipeline, products */

const STAGES = [
  ["sourced", "Sourced"],
  ["qualified", "Qualified"],
  ["contacted", "Contacted"],
  ["proposal", "Proposal"],
  ["negotiation", "Negotiation"],
  ["won", "Won"]
];

function avatar(agent, size) {
  const h = agent ? agent.color : "#9BA79A";
  const letter = agent ? agent.name[0] : "?";
  return `<span class="avatar avatar-${size || "sm"}" style="color:${h};background:${hexA(h, 0.13)};border-color:${hexA(h, 0.24)}">${letter}</span>`;
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function sparkline(values) {
  const w = 62, h = 26;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${(h - 2 - ((v - min) / span) * (h - 5)).toFixed(1)}`).join(" ");
  return `<svg class="spark" viewBox="0 0 62 26" fill="none" aria-hidden="true"><polyline points="${pts}" stroke="#C8F751" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/></svg>`;
}

function chartSVG(series, height) {
  height = height || 190;
  const w = 640, padL = 42, padR = 12, padT = 12, padB = 22;
  const vals = series.map((d) => d.value);
  const min = Math.min(...vals), max = Math.max(...vals);
  const lo = min - (max - min) * 0.22;
  const hi = max + (max - min) * 0.14 || max * 1.1;
  const x = (i) => padL + (i * (w - padL - padR)) / (series.length - 1);
  const y = (v) => padT + (1 - (v - lo) / (hi - lo)) * (height - padT - padB);
  const pts = series.map((d, i) => [x(i), y(d.value)]);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `M${pts[0][0].toFixed(1)},${height - padB} ` + pts.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + ` L${pts[pts.length - 1][0].toFixed(1)},${height - padB} Z`;
  const grid = [0, 0.5, 1].map((t) => {
    const yy = padT + t * (height - padT - padB);
    const val = Math.round(hi - (hi - lo) * t);
    return `<line class="grid-line" x1="${padL}" y1="${yy.toFixed(1)}" x2="${w - padR}" y2="${yy.toFixed(1)}"/><text class="axis" x="${padL - 7}" y="${(yy + 3).toFixed(1)}" text-anchor="end">${money(val)}</text>`;
  }).join("");
  const labels = series.map((d, i) => (i % 2 === 0 ? `<text class="axis" x="${x(i).toFixed(1)}" y="${height - 6}" text-anchor="middle">${d.label}</text>` : "")).join("");
  const last = pts[pts.length - 1];
  return `<div class="chart-wrap"><svg class="chart" viewBox="0 0 ${w} ${height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Revenue trend">
    <defs><linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8F751" stop-opacity=".22"/><stop offset="1" stop-color="#C8F751" stop-opacity="0"/></linearGradient></defs>
    ${grid}${labels}
    <path class="area" d="${area}"/>
    <path class="line" d="${line}"/>
    <circle class="last-pulse" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="7"/>
    <circle class="last-dot" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.5"/>
  </svg></div>`;
}

function money(n) {
  const a = Math.abs(n);
  if (a >= 1000000) return "$" + (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (a >= 1000) {
    const v = n / 1000;
    return "$" + (v >= 100 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, "")) + "k";
  }
  return "$" + Math.round(n).toLocaleString("en-US");
}

function renderCommand() {
  const p = pending();
  const atStake = p.reduce((s, a) => s + (a.value || 0), 0);
  const mrr = totalMRR();
  const pipe = pipelineValue();
  const active = state.agents.filter((a) => a.status === "running").length;
  const done = state.plan.filter((x) => x.done).length;
  const pendingCount = p.length;
  const mins = Math.max(6, Math.round(pendingCount * 2.4 + 2));
  const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";
  const last = state.series[state.series.length - 1].value;
  const prev = state.series[state.series.length - 2].value;
  const mrrDelta = (((last - prev) / prev) * 100).toFixed(1);
  const rounds = Math.round((state.stats.autonomyPct / 100) * 289.03);
  const nw = leadById("l1");
  const nwLine = nw && nw.stage === "won"
    ? `closed <b>Northwind</b> at <b>${moneyFull(nw.value)}</b>`
    : `moved <b>Northwind</b> to signature-ready`;

  return `<div class="stack">
    <section class="briefing">
      <div class="briefing-copy">
        <div class="kicker">${todayLabel()} · Nova briefing</div>
        <h2 class="h1">${greeting}, ${state.founder.name}.</h2>
        <p>While you were offline, the team sourced <b>${state.stats.newLeadsToday} leads</b>, booked <b>${state.stats.demosBooked} demos</b>, and ${nwLine}. <b>${pendingCount} decisions</b> need you — about <b>${mins} minutes</b> of founder time.</p>
        <div class="briefing-actions">
          <button class="btn btn-primary" data-action="nav" data-view="approvals">Review ${pendingCount} approvals ${icon("arrowRight")}</button>
          <button class="btn btn-ghost" data-action="nav" data-view="console">${icon("console")} Talk to Nova</button>
        </div>
      </div>
      <div class="briefing-side">
        <div class="ring">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle class="track" cx="50" cy="50" r="42" fill="none" stroke-width="6"/>
            <circle class="fill" cx="50" cy="50" r="42" fill="none" stroke-width="6" stroke-dasharray="${rounds} 264" />
          </svg>
          <div class="ring-center"><span class="ring-val">${state.stats.autonomyPct}%</span><span class="ring-label">Autonomous</span></div>
        </div>
        <div class="ring-note"><b>of this week's work</b> shipped without you. Founder time today: <b>${mins} min</b>.</div>
      </div>
    </section>

    <section class="kpis">
      <article class="card kpi">
        <div class="kpi-label">Cash collected · MTD</div>
        <div class="kpi-value">${moneyFull(state.stats.cashMtd)}</div>
        <div class="kpi-foot"><span class="delta">${icon("arrowUpRight")}18.2%</span><span>vs November</span></div>
        ${sparkline([4, 6, 5, 8, 7, 9, 8, 11, 10, 13, 12, 15])}
      </article>
      <article class="card kpi">
        <div class="kpi-label">Recurring revenue</div>
        <div class="kpi-value">${money(mrr)}<small>/ mo</small></div>
        <div class="kpi-foot"><span class="delta">${icon("arrowUpRight")}${mrrDelta}%</span><span>vs last week</span></div>
        ${sparkline(state.series.map((s) => s.value))}
      </article>
      <article class="card kpi">
        <div class="kpi-label">Open pipeline</div>
        <div class="kpi-value">${money(pipe)}</div>
        <div class="kpi-foot"><span class="delta">${icon("arrowUpRight")}18%</span><span>${state.leads.filter((l) => !["won", "lost"].includes(l.stage)).length} live deals</span></div>
        ${sparkline([6, 8, 7, 9, 8, 10, 12, 11, 13, 14, 13, 16])}
      </article>
      <article class="card kpi attention">
        <div class="kpi-label">Waiting on you</div>
        <div class="kpi-value">${pendingCount}<small>decisions</small></div>
        <div class="kpi-foot"><span>${money(atStake)} in play</span></div>
      </article>
    </section>

    <div class="grid-main">
      <div class="stack">
        <section class="card">
          <div class="card-head">
            <div><div class="card-title">${icon("chart")} Recurring revenue</div><div class="card-sub">Net MRR across 4 live offers</div></div>
            <div class="legend"><span><i style="background:var(--lime)"></i>MRR</span><span class="chip">12 weeks</span></div>
          </div>
          <div class="chart-top"><span class="chart-big">${moneyFull(mrr)}</span><span class="delta">${icon("arrowUpRight")}${mrrDelta}%</span><span class="tiny dim">week over week</span></div>
          ${chartSVG(state.series)}
        </section>
        ${approvalsPreview(atStake)}
      </div>
      <div class="stack">
        ${agentFloor(active)}
        ${activityFeedCard()}
      </div>
    </div>

    <div class="grid-half">
      <section class="card">
        <div class="card-head">
          <div><div class="card-title">${icon("check")} Today's plan</div><div class="card-sub">Curated by Nova · founder-only work</div></div>
          <span class="tiny dim mono">${done}/${state.plan.length} done</span>
        </div>
        <div class="plan">
          ${state.plan.map((it) => `<button class="plan-item ${it.done ? "done" : ""}" data-action="toggle-plan" data-id="${it.id}">
            <span class="check">${icon("check")}</span>
            <span><span class="plan-text">${esc(it.text)}</span><span class="plan-meta">${esc(it.meta)}</span></span>
          </button>`).join("")}
        </div>
        <div class="plan-foot"><span class="tiny dim">Founder time today · ${mins} min</span><button class="link-btn" data-action="nav" data-view="console">Reschedule with Nova ${icon("chevronRight")}</button></div>
      </section>
      ${watchCard()}
    </div>
  </div>`;
}

function approvalsPreview(atStake) {
  const list = pending().slice(0, 3);
  return `<section class="card">
    <div class="card-head">
      <div><div class="card-title">${icon("approve")} Waiting on you</div><div class="card-sub">${pending().length} decisions · ${money(atStake)} in play</div></div>
      <button class="link-btn" data-action="nav" data-view="approvals">All approvals ${icon("chevronRight")}</button>
    </div>
    <div class="approval-mini">
      ${list.length ? list.map((a) => {
        const ag = agentById(a.agent);
        return `<div class="mini-row">
          ${avatar(ag, "sm")}
          <div class="mini-main"><div class="mini-title">${esc(a.title)}</div><div class="mini-meta"><span>${esc(ag.name)}</span><span class="dot" style="background:${ag.color}"></span><span>${a.risk} risk</span><span>·</span><span>${a.valueLabel}</span></div></div>
          <button class="approve-ico" data-action="approve" data-id="${a.id}" aria-label="Approve ${esc(a.title)}">${icon("check")}</button>
        </div>`;
      }).join("") : `<div class="empty">Nothing waiting. Nova is keeping it that way.</div>`}
    </div>
  </section>`;
}

function agentFloor(active) {
  const order = { waiting: 0, running: 1, idle: 2, paused: 3 };
  const list = [...state.agents].sort((a, b) => (order[a.status] - order[b.status]) || (a.progress - b.progress)).slice(0, 6);
  return `<section class="card">
    <div class="card-head">
      <div><div class="card-title"><span class="pulse-dot"></span> Agent floor</div><div class="card-sub">${active} running · ${state.agents.length} on the team</div></div>
      <button class="link-btn" data-action="nav" data-view="agents">Meet the team ${icon("chevronRight")}</button>
    </div>
    <div class="agent-floor">
      ${list.map((a) => `<button class="agent-row" data-action="open-agent" data-id="${a.id}">
        ${avatar(a, "sm")}
        <span class="agent-row-main">
          <span class="agent-row-name">${esc(a.name)} <span class="dim" style="font-weight:400">${esc(a.role)}</span></span>
          <span class="agent-row-task">${esc(a.task)}</span>
          <span class="bar" style="--bar-color:${a.color}"><i style="width:${a.status === "running" ? a.progress : a.status === "waiting" ? 100 : 60}%"></i></span>
        </span>
        <span class="agent-pct">${a.status === "waiting" ? "BLOCKED" : a.status === "idle" ? "IDLE" : Math.round(a.progress) + "%"}</span>
      </button>`).join("")}
    </div>
  </section>`;
}

function activityFeedCard() {
  return `<section class="card">
    <div class="card-head">
      <div><div class="card-title"><span class="pulse-dot"></span> Live activity</div><div class="card-sub">Every action, logged · ${state.events.length} today</div></div>
      <span class="chip">Live</span>
    </div>
    <div class="feed">
      ${state.events.slice(0, 8).map((e) => {
        const ag = agentById(e.agent);
        return `<div class="feed-item">
          ${avatar(ag, "sm")}
          <div class="feed-body"><div class="feed-text"><b>${esc(ag.name)}</b> ${esc(e.text)}</div><div class="feed-time"><span class="feed-kind ${e.kind}"></span>${rel(e.at)}</div></div>
        </div>`;
      }).join("")}
    </div>
  </section>`;
}

function watchCard() {
  const overdue = overdueTotal();
  const nw = leadById("l1");
  return `<section class="card">
    <div class="card-head"><div><div class="card-title">${icon("shield")} Nova is watching</div><div class="card-sub">Risks and quiet wins, ranked</div></div><span class="chip">Auto</span></div>
    <div class="watch">
      <div class="watch-item">
        <span class="watch-icon">${icon("alert")}</span>
        <div><div class="watch-title">${moneyFull(overdue)} overdue</div><div class="watch-desc">Till sent two reminders. Harbor promised payment Friday.</div></div>
      </div>
      ${nw && nw.stage === "won" ? `<div class="watch-item">
        <span class="watch-icon ok">${icon("check")}</span>
        <div><div class="watch-title">Northwind is closed</div><div class="watch-desc">Won at ${moneyFull(nw.value)}. Deposit invoice sent, Halo on onboarding.</div></div>
      </div>` : `<div class="watch-item">
        <span class="watch-icon">${icon("clock")}</span>
        <div><div class="watch-title">Northwind budget resets Jan 2</div><div class="watch-desc">Dana is ready to sign. This needs you today.</div></div>
      </div>`}
      <div class="watch-item">
        <span class="watch-icon ok">${icon("shield")}</span>
        <div><div class="watch-title">Fieldkit beta is stable</div><div class="watch-desc">99.6% crash-free across 46 crews. Pocket is on build 214.</div></div>
      </div>
      <div class="watch-item">
        <span class="watch-icon ok">${icon("zap")}</span>
        <div><div class="watch-title">Deliverability is healthy</div><div class="watch-desc">Sending domain warmed. Bounce rate 0.4%, inside policy.</div></div>
      </div>
    </div>
  </section>`;
}

function renderAgents() {
  const counts = {
    all: state.agents.length,
    running: state.agents.filter((a) => a.status === "running").length,
    waiting: state.agents.filter((a) => a.status === "waiting").length,
    idle: state.agents.filter((a) => a.status === "idle").length
  };
  const tasks = state.agents.reduce((s, a) => s + a.tasks, 0);
  const saved = state.agents.reduce((s, a) => s + parseFloat(a.saved), 0).toFixed(1);
  const list = ui.agentFilter === "all" ? state.agents : state.agents.filter((a) => a.status === ui.agentFilter);

  return `<div>
    <div class="view-head">
      <div><h2 class="h2">The team</h2><p>Thirteen agents with narrow jobs, shared memory, and one boss. Pause anyone, read their work, or hand them a new mission.</p></div>
      <button class="btn" data-action="nav" data-view="console">${icon("console")} Brief the team</button>
    </div>
    <div class="stat-strip">
      <div class="card strip-card"><span class="strip-icon">${icon("bot")}</span><div><div class="strip-val">${counts.running} / ${counts.all}</div><div class="strip-key">Running now</div></div></div>
      <div class="card strip-card"><span class="strip-icon">${icon("clock")}</span><div><div class="strip-val">${counts.waiting}</div><div class="strip-key">Waiting on you</div></div></div>
      <div class="card strip-card"><span class="strip-icon">${icon("check")}</span><div><div class="strip-val">${tasks}</div><div class="strip-key">Tasks today</div></div></div>
      <div class="card strip-card"><span class="strip-icon">${icon("zap")}</span><div><div class="strip-val">${saved}h</div><div class="strip-key">Founder time saved</div></div></div>
    </div>
    <div class="row-wrap" style="justify-content:space-between;margin-bottom:14px">
      <div class="seg">
        ${["all", "running", "waiting", "idle"].map((f) => `<button class="${ui.agentFilter === f ? "on" : ""}" data-action="filter-agents" data-filter="${f}">${f[0].toUpperCase() + f.slice(1)} <span class="n">${counts[f] || 0}</span></button>`).join("")}
      </div>
      <span class="tiny dim">Autonomy: ${autonomyLabel().toLowerCase()} · escalation policy v3</span>
    </div>
    <div class="agents-grid">
      ${list.map((a) => `<button class="card agent-card ${a.status === "paused" ? "off" : ""}" data-action="open-agent" data-id="${a.id}">
        <div class="agent-head">
          ${avatar(a, "md")}
          <div class="truncate"><div class="agent-name">${esc(a.name)}</div><div class="agent-role">${esc(a.role)}</div></div>
          <span class="status ${a.status}"><span class="dot"></span>${a.status}</span>
        </div>
        <div class="agent-task">${esc(a.task)}</div>
        <div class="bar" style="--bar-color:${a.color}"><i style="width:${a.status === "running" ? a.progress : a.status === "waiting" ? 100 : 55}%"></i></div>
        <div class="agent-foot">
          <span>Tasks<b>${a.tasks}</b></span>
          <span>Success<b>${a.success}%</b></span>
          <span>Saved<b>${a.saved}</b></span>
          <span class="grow"></span>
          ${icon("arrowRight")}
        </div>
      </button>`).join("")}
    </div>
  </div>`;
}

function dealCard(l) {
  const p = productById(l.product);
  const owner = agentById(l.owner);
  return `<button class="deal" data-action="open-deal" data-id="${l.id}">
    <div class="deal-top"><span><span class="deal-company">${esc(l.company)}</span><span class="deal-product">${esc(p.name)}</span></span><span class="deal-value">${money(l.value)}</span></div>
    <div class="deal-foot">
      <span class="score">${icon("target")}<b>${l.score}</b><span class="score-bar"><i style="width:${l.score}%"></i></span></span>
      <span class="row" style="gap:5px">${avatar(owner, "sm")}<span class="deal-age">${l.days}d</span></span>
    </div>
  </button>`;
}

function renderPipeline() {
  const kinds = { all: "All", saas: "SaaS", custom: "Custom", mobile: "Mobile", retainer: "Retainer" };
  const kindOf = (p) => (p.kind === "SaaS web app" ? "saas" : p.kind === "Custom software" ? "custom" : p.kind === "Mobile app" ? "mobile" : "retainer");
  const list = ui.dealFilter === "all" ? state.leads : state.leads.filter((l) => kindOf(productById(l.product)) === ui.dealFilter);
  const live = list.filter((l) => !["won", "lost"].includes(l.stage));
  const total = live.reduce((s, l) => s + l.value, 0);

  return `<div>
    <div class="view-head">
      <div><h2 class="h2">Pipeline</h2><p>${live.length} live deals worth ${moneyFull(total)}. Agents move deals; you step in for discounts, contracts, and stuck threads.</p></div>
      <div class="row-wrap">
        <button class="btn ${ui.showLost ? "" : "btn-ghost"}" data-action="toggle-lost">${ui.showLost ? "Hide lost" : "Show lost"}</button>
        <button class="btn" data-action="nav" data-view="console">${icon("sparkle")} Ask Nova</button>
      </div>
    </div>
    <div class="row-wrap" style="justify-content:space-between;margin-bottom:14px">
      <div class="seg">
        ${Object.entries(kinds).map(([k, v]) => `<button class="${ui.dealFilter === k ? "on" : ""}" data-action="filter-deals" data-filter="${k}">${v}</button>`).join("")}
      </div>
      <span class="tiny dim">Owner agents · Radar → Sift → Echo → Knock → Deal → Quill</span>
    </div>
    <div class="board">
      ${STAGES.map(([key, label]) => {
        const items = list.filter((l) => l.stage === key);
        const sum = items.reduce((s, l) => s + l.value, 0);
        return `<section class="col ${key === "won" ? "won" : ""}">
          <div class="col-head"><span class="col-name"><span class="dot" style="background:${stageColor(key)}"></span>${label}</span><span class="col-count">${items.length}</span><span class="col-sum">${sum ? money(sum) : "—"}</span></div>
          ${items.length ? items.map(dealCard).join("") : `<div class="col-empty">Nova is working this stage</div>`}
        </section>`;
      }).join("")}
      ${ui.showLost ? `<section class="col lost">
        <div class="col-head"><span class="col-name"><span class="dot" style="background:#6E7A6B"></span>Lost</span><span class="col-count">${list.filter((l) => l.stage === "lost").length}</span></div>
        ${list.filter((l) => l.stage === "lost").map(dealCard).join("") || `<div class="col-empty">No losses</div>`}
      </section>` : ""}
    </div>
  </div>`;
}

function stageColor(stage) {
  return { sourced: "#6E7A6B", qualified: "#7FB8F7", contacted: "#B79CF7", proposal: "#F5B34A", negotiation: "#E8D3A3", won: "#7BE495", lost: "#6E7A6B" }[stage] || "#6E7A6B";
}

function renderProducts() {
  const mrr = totalMRR();
  return `<div>
    <div class="view-head">
      <div><h2 class="h2">What we sell</h2><p>Four live offers and one beta. Agents scope, build, launch, and support every one. ${moneyFull(mrr)} of recurring revenue rides on this catalog.</p></div>
      <button class="btn btn-primary" data-action="new-offer">${icon("plus")} Spin up an offer</button>
    </div>
    <div class="products-grid">
      ${state.products.map((p) => `<button class="card product" data-action="open-product" data-id="${p.id}" style="--pc:${p.color}">
        <div class="product-top">
          <span class="chip ${kindChip(p.kind)}">${p.kind}</span>
          <span class="chip ${p.status === "Live" ? "lime" : "violet"}"><span class="dot"></span>${p.status}</span>
        </div>
        <div>
          <div class="product-name">${esc(p.name)}</div>
          <div class="product-tag">${esc(p.tagline)}</div>
        </div>
        <div class="product-price">${p.priceLabel}<span>${p.kind === "Custom software" ? "per rollout" : "billed monthly"}</span></div>
        <div class="product-stats">
          <div class="pstat"><strong>${p.customers}</strong><span>Customers</span></div>
          <div class="pstat"><strong>${p.mrr ? money(p.mrr) : "—"}</strong><span>MRR</span></div>
          <div class="pstat"><strong>${p.built}%</strong><span>Built</span></div>
        </div>
        <div class="product-build">
          <div class="build-label"><span>${p.built === 100 ? "Shipping · " + p.version : "In build · " + p.version}</span><span>${p.built < 100 ? p.built + "%" : "live"}</span></div>
          <div class="bar" style="--bar-color:${p.color}"><i style="width:${p.built}%"></i></div>
        </div>
        <div class="product-foot">
          <span class="agent-avatars">${p.agents.map((id) => avatar(agentById(id), "sm")).join("")}</span>
          <span class="link-btn">Open offer ${icon("arrowRight")}</span>
        </div>
      </button>`).join("")}
    </div>
  </div>`;
}

function kindChip(kind) {
  return kind === "SaaS web app" ? "sky" : kind === "Custom software" ? "sand" : kind === "Mobile app" ? "violet" : "lime";
}
