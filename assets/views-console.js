/* Console and drawers */

function chatMessagesHTML() {
  return state.chat.map((m) => {
    if (m.role === "user") {
      return `<div class="msg user"><div class="msg-body"><div class="msg-who">You · ${rel(m.at)}</div><div class="bubble">${esc(m.text)}</div></div></div>`;
    }
    return `<div class="msg">${avatar(agentById("nova"), "md")}<div class="msg-body"><div class="msg-who">Nova <span class="chip">orchestrator</span></div><div class="bubble">${esc(m.text)}</div><div class="msg-time">${rel(m.at)}</div></div></div>`;
  }).join("") + (ui.typing ? `<div class="msg">${avatar(agentById("nova"), "md")}<div class="msg-body"><div class="msg-who">Nova</div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div></div></div>` : "");
}

function renderConsole() {
  const p = pending();
  const running = state.agents.filter((a) => a.status === "running").slice(0, 5);
  const northwind = leadById("l1");
  return `<div class="console">
    <section class="card chat-card">
      <div class="chat-head">
        ${avatar(agentById("nova"), "md")}
        <div class="grow"><div class="name">Nova</div><div class="sub"><span class="dot" style="background:#7BE495"></span>Orchestrator · supervising ${state.agents.length} agents</div></div>
        <span class="chip">${autonomyLabel()}</span>
      </div>
      <div class="chat-body" id="chat-body">${chatMessagesHTML()}</div>
      <div class="suggest">
        <button data-action="chat-suggest" data-text="What needs my attention today?">What needs my attention?</button>
        <button data-action="chat-suggest" data-text="Launch an outbound campaign for Fieldkit">Launch a Fieldkit campaign</button>
        <button data-action="chat-suggest" data-text="How is the pipeline looking?">Pipeline check</button>
        <button data-action="chat-suggest" data-text="Generate this week's report">Generate report</button>
        <button data-action="chat-suggest" data-text="Approve all low-risk items">Approve low-risk</button>
      </div>
      <div class="composer">
        <textarea id="chat-input" rows="1" placeholder="Tell Nova what to do — try “launch a campaign for Fieldkit”" aria-label="Message Nova"></textarea>
        <button class="send-btn" data-action="chat-send" aria-label="Send message">${icon("send")}</button>
      </div>
    </section>
    <aside class="ctx">
      <div class="card ctx-card">
        <div class="ctx-title">On shift now</div>
        ${running.map((a) => `<div class="ctx-agent">${avatar(a, "sm")}<div style="min-width:0;flex:1"><div class="n">${esc(a.name)}</div><div class="t">${esc(a.task)}</div></div><span class="r">${Math.round(a.progress)}%</span></div>`).join("")}
      </div>
      <div class="card ctx-card">
        <div class="ctx-title">Waiting on you · ${p.length}</div>
        ${p.slice(0, 3).map((a) => `<button class="ctx-approval" data-action="open-approval" data-id="${a.id}"><span class="ct">${esc(a.title)}</span><span class="cv">${a.valueLabel} · ${a.risk} risk</span></button>`).join("") || `<div class="tiny dim">Nothing waiting. I'll keep it that way.</div>`}
      </div>
      ${northwind ? `<div class="card ctx-card">
        <div class="ctx-title">${northwind.stage === "won" ? "Closed today" : "Pinned by Nova"}</div>
        <button class="ctx-approval" data-action="open-deal" data-id="${northwind.id}"><span class="ct">${esc(northwind.company)}</span><span class="cv">${moneyFull(northwind.value)} · ${northwind.stage}${northwind.stage === "won" ? " · onboarding" : " · closes today"}</span></button>
        <div class="note" style="margin-top:8px">${icon(northwind.stage === "won" ? "check" : "clock")}${northwind.stage === "won" ? "Approved and signed. Deposit invoice sent; Halo is onboarding the team." : "Budget resets Jan 2. A 10% discount is sitting in approvals."}</div>
      </div>` : ""}
      <div class="card ctx-card">
        <div class="ctx-title">Shortcuts</div>
        <div class="stack" style="gap:6px">
          <button class="btn btn-sm btn-block btn-ghost" data-action="nav" data-view="approvals">Open approvals</button>
          <button class="btn btn-sm btn-block btn-ghost" data-action="nav" data-view="reports">Read the digest</button>
        </div>
      </div>
    </aside>
  </div>`;
}

function drawerHead(kicker, title, sub, extra) {
  return `<div class="drawer-head">
    <div class="grow"><div class="kicker">${kicker}</div><h3>${title}</h3>${sub ? `<div class="sub">${sub}</div>` : ""}${extra || ""}</div>
    <button class="icon-btn" data-action="close-drawer" aria-label="Close panel">${icon("x")}</button>
  </div>`;
}

function drawerAgent(id) {
  const a = agentById(id);
  const pend = state.approvals.filter((x) => x.agent === id && x.status === "pending");
  const acts = state.events.filter((e) => e.agent === id).slice(0, 5);
  return `${drawerHead("Agent profile", `${esc(a.name)} <span class="status ${a.status}" style="vertical-align:middle"><span class="dot"></span>${a.status}</span>`, `${esc(a.role)} · ${a.success}% success`)}
    <div class="drawer-body">
      <p class="desc">${esc(a.desc)}</p>
      <div class="stat-grid">
        <div><div class="sg-k">Tasks today</div><div class="sg-v">${a.tasks}</div></div>
        <div><div class="sg-k">Success</div><div class="sg-v">${a.success}%</div></div>
        <div><div class="sg-k">Time saved</div><div class="sg-v">${a.saved}</div></div>
      </div>
      <div>
        <div class="dsec-title">Current task <span>${a.status === "waiting" ? "blocked" : a.status}</span></div>
        <div class="desc" style="margin-bottom:7px">${esc(a.task)}</div>
        <div class="bar" style="--bar-color:${a.color}"><i style="width:${a.status === "waiting" ? 100 : a.progress}%"></i></div>
      </div>
      ${pend.length ? `<div>
        <div class="dsec-title">Needs your decision · ${pend.length}</div>
        <div class="approval-mini">${pend.map((ap) => `<div class="mini-row">${avatar(a, "sm")}<div class="mini-main"><div class="mini-title">${esc(ap.title)}</div><div class="mini-meta"><span>${ap.valueLabel}</span><span>·</span><span>${ap.risk} risk</span></div></div><button class="approve-ico" data-action="approve" data-id="${ap.id}" aria-label="Approve">${icon("check")}</button></div>`).join("")}</div>
      </div>` : ""}
      <div>
        <div class="dsec-title">Recent work</div>
        <div class="tl">${acts.length ? acts.map((e) => `<div class="tl-item"><div class="tl-text">${esc(e.text)}</div><div class="tl-time">${rel(e.at)}</div></div>`).join("") : `<div class="desc">Quiet shift. No events logged yet.</div>`}</div>
      </div>
    </div>
    <div class="drawer-foot">
      <button class="btn" data-action="${a.status === "paused" ? "resume-agent" : "pause-agent"}" data-id="${a.id}">${a.status === "paused" ? icon("play") + " Resume agent" : icon("pause") + " Pause agent"}</button>
      <button class="btn btn-primary" data-action="message-agent" data-id="${a.id}">${icon("console")} Message ${esc(a.name)}</button>
    </div>`;
}

function drawerDeal(id) {
  const l = leadById(id);
  const p = productById(l.product);
  const order = STAGES.map((s) => s[0]);
  const idx = order.indexOf(l.stage);
  const owner = agentById(l.owner);
  return `${drawerHead(`${esc(p.name)} · ${moneyFull(l.value)}`, esc(l.company), `${esc(l.contact)} · ${esc(l.title)}`)}
    <div class="drawer-body">
      <div class="steps">${STAGES.map(([k, label], i) => `<span class="step ${k === l.stage ? "current" : idx > i ? "done" : ""}">${label}</span>`).join("")}${l.stage === "lost" ? `<span class="step" style="color:#F79A93;border-color:rgba(244,115,106,.3)">Lost</span>` : ""}</div>
      <div class="kv">
        <div><div class="k">Deal value</div><div class="v money">${moneyFull(l.value)}</div></div>
        <div><div class="k">Fit score</div><div class="v">${l.score} / 100</div></div>
        <div><div class="k">Source</div><div class="v">${esc(l.source)}</div></div>
        <div><div class="k">Days in stage</div><div class="v">${l.days} days</div></div>
        <div><div class="k">Owner agent</div><div class="v">${esc(owner.name)} · ${esc(owner.role)}</div></div>
        <div><div class="k">Next step</div><div class="v">${esc(l.next)}</div></div>
      </div>
      <div>
        <div class="dsec-title">Deal thread</div>
        <div class="tl">${(l.timeline || []).map((t) => `<div class="tl-item"><div class="tl-text">${esc(t.t)}</div><div class="tl-time">${rel(Date.now() - t.m * 60000)}</div></div>`).join("")}</div>
      </div>
      ${state.approvals.filter((a) => a.status === "pending" && a.target === l.company).length ? `<div class="note">${icon("clock")}This deal has a decision waiting in approvals.</div>` : ""}
    </div>
    <div class="drawer-foot">
      ${l.stage !== "won" && l.stage !== "lost" ? `<button class="btn" data-action="advance-deal" data-id="${l.id}">${icon("arrowRight")} Advance stage</button>` : ""}
      ${l.stage !== "lost" && l.stage !== "won" ? `<button class="btn btn-danger" data-action="lose-deal" data-id="${l.id}">Mark lost</button>` : ""}
      <button class="btn btn-primary" data-action="message-deal" data-id="${l.id}">${icon("console")} Ask ${esc(owner.name)}</button>
    </div>`;
}

function drawerProduct(id) {
  const p = productById(id);
  const team = p.agents.map((a) => agentById(a));
  const acts = state.events.filter((e) => p.agents.includes(e.agent)).slice(0, 4);
  return `${drawerHead(`${p.kind} · ${p.status}`, esc(p.name), `${esc(p.priceLabel)} · ${p.customers} customers`)}
    <div class="drawer-body">
      <p class="desc">${esc(p.tagline)}</p>
      <div class="stat-grid">
        <div><div class="sg-k">Customers</div><div class="sg-v">${p.customers}</div></div>
        <div><div class="sg-k">MRR</div><div class="sg-v">${p.mrr ? money(p.mrr) : "—"}</div></div>
        <div><div class="sg-k">Build</div><div class="sg-v">${p.built}%</div></div>
      </div>
      <div>
        <div class="dsec-title">Positioning</div>
        <div class="tags">${p.features.map((f) => `<span class="chip">${esc(f)}</span>`).join("")}</div>
      </div>
      <div>
        <div class="dsec-title">Team on this offer</div>
        ${team.map((a) => `<div class="ctx-agent">${avatar(a, "sm")}<div style="flex:1;min-width:0"><div class="n">${esc(a.name)} · ${esc(a.role)}</div><div class="t">${esc(a.task)}</div></div><span class="r">${Math.round(a.progress)}%</span></div>`).join("")}
      </div>
      <div>
        <div class="dsec-title">Recent shipping notes</div>
        <div class="tl">${acts.map((e) => `<div class="tl-item"><div class="tl-text">${esc(e.text)}</div><div class="tl-time">${rel(e.at)}</div></div>`).join("") || `<div class="desc">No notes yet.</div>`}</div>
      </div>
    </div>
    <div class="drawer-foot">
      <button class="btn" data-action="launch-campaign" data-id="${p.id}">${icon("send")} Launch campaign</button>
      <button class="btn btn-primary" data-action="message-product" data-id="${p.id}">${icon("console")} Brief the team</button>
    </div>`;
}

function drawerReport(id) {
  const r = state.reports.find((x) => x.id === id);
  if (!r) return drawerHead("Report", "Report not found", "");
  return `${drawerHead(`Lens report · ${esc(r.range)}`, esc(r.title), `Generated ${rel(r.createdAt)}`)}
    <div class="drawer-body report-body">
      <div class="report-metrics">${r.metrics.map((m) => `<div class="rmetric"><div class="k">${esc(m.label)}</div><div class="v">${esc(m.value)}</div><div class="d">${esc(m.delta)}</div></div>`).join("")}</div>
      <div class="report-block"><h4>Summary</h4><p>${esc(r.summary)}</p></div>
      <div class="report-block"><h4>What moved</h4><ul class="report-headlines">${r.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></div>
      <div class="report-block"><h4>Pipeline by source</h4>${r.sources.map((s) => `<div class="source-row"><span>${esc(s.name)}</span><span class="bar"><i style="width:${s.value}%;background:var(--lime)"></i></span><b>${s.value}%</b></div>`).join("")}</div>
      <div class="note">${icon("shield")}Generated from live workspace data by Lens. Nothing was sent or changed.</div>
    </div>
    <div class="drawer-foot">
      <button class="btn" data-action="download-report" data-id="${r.id}">${icon("download")} Download markdown</button>
      <button class="btn btn-primary" data-action="close-drawer">Done</button>
    </div>`;
}

function drawerApproval(id) {
  const a = state.approvals.find((x) => x.id === id);
  if (!a) return drawerHead("Approval", "Decision not found", "");
  const ag = agentById(a.agent);
  return `${drawerHead(`Decision · ${a.kind} · ${a.risk} risk`, esc(a.title), `${esc(ag.name)} · ${rel(a.created)}`)}
    <div class="drawer-body">
      <p class="desc">${esc(a.why)}</p>
      <div class="kv">
        <div><div class="k">Impact</div><div class="v money">${esc(a.valueLabel)}</div></div>
        <div><div class="k">Target</div><div class="v">${esc(a.target)}</div></div>
        <div><div class="k">Needs you</div><div class="v">${esc(a.deadline)}</div></div>
        <div><div class="k">Policy</div><div class="v">${esc(a.policy)}</div></div>
      </div>
      <div>
        <div class="dsec-title">Evidence</div>
        <pre class="approval-detail">${esc(JSON.stringify(a.payload || {}, null, 2))}</pre>
      </div>
      <div class="note">${icon("shield")}Approval is logged with your name and timestamp. The agent gets the decision immediately.</div>
    </div>
    <div class="drawer-foot">
      ${a.status === "pending" ? `<button class="btn" data-action="open-approvals">Review with options</button><button class="btn btn-primary" data-action="approve" data-id="${a.id}">${icon("check")} Approve</button>` : `<span class="chip ${a.status === "approved" ? "low" : "rose"}" style="align-self:center">${a.status} ${rel(a.decidedAt)}</span><button class="btn btn-primary" data-action="close-drawer">Close</button>`}
    </div>`;
}

function drawerFounder() {
  const agents = state.agents.length;
  return `${drawerHead("Founder profile", esc(state.founder.full), `${esc(state.founder.company)} · one human, ${agents} agents`)}
    <div class="drawer-body">
      <div class="kv">
        <div><div class="k">Decisions this week</div><div class="v">${state.approvals.filter((a) => a.status !== "pending").length + 18}</div></div>
        <div><div class="k">Founder time</div><div class="v">${Math.max(6, Math.round(pending().length * 2.4 + 2))} min / day</div></div>
        <div><div class="k">Cash collected</div><div class="v money">${moneyFull(state.stats.cashMtd)}</div></div>
        <div><div class="k">Agents on shift</div><div class="v">${state.agents.filter((a) => a.status !== "paused").length} of ${agents}</div></div>
      </div>
      <div>
        <div class="dsec-title">Autonomy level</div>
        <div class="stack" style="gap:6px">
          ${Object.entries(AUTONOMY).map(([k, v]) => `<button class="auto-option ${state.autonomy === k ? "active" : ""}" data-action="set-autonomy" data-value="${k}"><span class="autonomy-dot" style="background:${v.color}"></span><span><strong>${v.label}</strong><span>${v.desc}</span></span></button>`).join("")}
        </div>
      </div>
      <div>
        <div class="dsec-title">Workspace</div>
        <div class="desc">Demo workspace. Everything runs locally in your browser and resets cleanly. No customer data leaves this device.</div>
        <div class="stack" style="gap:8px;margin-top:10px">
          <button class="btn btn-block" data-action="export-data">${icon("download")} Export workspace JSON</button>
          <button class="btn btn-block btn-danger" data-action="reset-demo">${icon("refresh")} Reset demo data</button>
        </div>
      </div>
    </div>
    <div class="drawer-foot"><button class="btn btn-primary" data-action="close-drawer">Close</button></div>`;
}

function renderDrawer() {
  const root = el("drawer-root");
  if (!ui.drawer) { root.innerHTML = ""; document.body.classList.remove("locked"); return; }
  const { type, id } = ui.drawer;
  let html = "";
  if (type === "agent") html = drawerAgent(id);
  else if (type === "deal") html = drawerDeal(id);
  else if (type === "product") html = drawerProduct(id);
  else if (type === "report") html = drawerReport(id);
  else if (type === "approval") html = drawerApproval(id);
  else if (type === "founder") html = drawerFounder();
  root.innerHTML = `<div class="drawer-root"><div class="drawer-scrim" data-action="close-drawer"></div><aside class="drawer" role="dialog" aria-modal="true">${html}</aside></div>`;
  document.body.classList.add("locked");
}
