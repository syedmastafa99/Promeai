/* Approvals, revenue, reports */

function approvalMatches(a) {
  if (ui.approvalFilter === "low") return a.risk === "low";
  if (ui.approvalFilter === "deals") return ["Discount", "Contract"].includes(a.kind);
  if (ui.approvalFilter === "ops") return ["Release", "Refund"].includes(a.kind);
  if (ui.approvalFilter === "growth") return ["Campaign", "Target list"].includes(a.kind);
  return true;
}

function approvalCard(a) {
  const ag = agentById(a.agent);
  const isOpen = ui.expanded.has(a.id);
  const box = ui.rejecting === a.id ? "reject" : ui.revising === a.id ? "revise" : null;
  return `<article class="card approval risk-${a.risk} ${a.status !== "pending" ? "decided" : ""}">
    <div class="approval-top">
      <div class="approval-agent">
        ${avatar(ag, "md")}
        <div><div class="name">${esc(ag.name)} <span class="dim" style="font-weight:400">· ${esc(ag.role)}</span></div><div class="role">${rel(a.created)} · ${a.status === "pending" ? "needs a decision" : a.status}</div></div>
      </div>
      <div class="row-wrap">
        <span class="chip">${a.kind}</span>
        <span class="chip ${a.risk}">${a.risk} risk</span>
        ${a.status !== "pending" ? `<span class="chip ${a.status === "approved" ? "low" : "rose"}">${a.status}</span>` : ""}
      </div>
    </div>
    <h3 class="approval-title">${esc(a.title)}</h3>
    <p class="approval-why">${esc(a.why)}</p>
    <div class="approval-meta">
      <div><div class="ameta-key">Impact</div><div class="ameta-val money">${esc(a.valueLabel)}</div></div>
      <div><div class="ameta-key">Target</div><div class="ameta-val">${esc(a.target)}</div></div>
      <div><div class="ameta-key">Needs you</div><div class="ameta-val">${esc(a.deadline)}</div></div>
      <div><div class="ameta-key">Policy check</div><div class="ameta-val">${esc(a.policy)}</div></div>
    </div>
    ${a.status === "pending" ? `<div class="approval-actions">
      <button class="btn btn-primary" data-action="approve" data-id="${a.id}">${icon("check")} Approve</button>
      <button class="btn" data-action="revise-open" data-id="${a.id}">Ask for changes</button>
      <button class="btn btn-danger" data-action="reject-open" data-id="${a.id}">${icon("x")} Reject</button>
      <span class="spacer"></span>
      <button class="detail-toggle ${isOpen ? "open" : ""}" data-action="toggle-detail" data-id="${a.id}">${icon("chevronRight")} ${isOpen ? "Hide" : "Evidence"} ${isOpen ? "" : `(${Object.keys(a.payload || {}).length})`}</button>
    </div>` : `<div class="approval-actions"><span class="tiny dim">Decided ${rel(a.decidedAt || a.created)}${a.auto ? " · policy auto-approved" : ""}${a.note ? " · “" + esc(a.note) + "”" : ""}</span><span class="spacer"></span><button class="detail-toggle ${isOpen ? "open" : ""}" data-action="toggle-detail" data-id="${a.id}">${icon("chevronRight")} ${isOpen ? "Hide" : "Evidence"}</button></div>`}
    ${box ? `<div class="reject-box">
      <textarea data-note placeholder="${box === "reject" ? "Why are you rejecting this? Nova will log the reason and coach the agent." : "What should the agent change? Nova will send it back with your note."}"></textarea>
      <div class="row">
        <button class="btn btn-sm btn-ghost" data-action="reject-cancel">Cancel</button>
        <button class="btn btn-sm ${box === "revise" ? "btn-primary" : "btn-danger"}" data-action="${box === "revise" ? "revise-confirm" : "reject-confirm"}" data-id="${a.id}">${box === "revise" ? "Send back" : "Reject decision"}</button>
      </div>
    </div>` : ""}
    ${isOpen ? `<pre class="approval-detail">${esc(JSON.stringify(a.payload || {}, null, 2))}</pre>` : ""}
  </article>`;
}

function renderApprovals() {
  const p = pending();
  const decided = state.approvals.filter((a) => a.status !== "pending").sort((x, y) => (y.decidedAt || 0) - (x.decidedAt || 0));
  const stake = p.reduce((s, a) => s + (a.value || 0), 0);
  const low = p.filter((a) => a.risk === "low").length;
  const shown = p.filter(approvalMatches);
  const filters = [["all", "All"], ["low", "Low risk"], ["deals", "Deals"], ["growth", "Growth"], ["ops", "Product & ops"]];

  return `<div>
    <div class="view-head">
      <div><h2 class="h2">Approvals</h2><p>Agents do the work. You hold the keys to money, contracts, and anything that ships to customers.</p></div>
      <div class="row-wrap">
        ${low ? `<button class="btn" data-action="approve-low">${icon("check")} Approve ${low} low-risk</button>` : ""}
        <button class="btn" data-action="nav" data-view="console">${icon("console")} Ask Nova</button>
      </div>
    </div>
    <div class="stat-strip">
      <div class="card strip-card"><span class="strip-icon">${icon("approve")}</span><div><div class="strip-val">${p.length}</div><div class="strip-key">Waiting on you</div></div></div>
      <div class="card strip-card"><span class="strip-icon">${icon("money")}</span><div><div class="strip-val">${money(stake)}</div><div class="strip-key">Value in play</div></div></div>
      <div class="card strip-card"><span class="strip-icon">${icon("clock")}</span><div><div class="strip-val">9 min</div><div class="strip-key">Median response</div></div></div>
      <div class="card strip-card"><span class="strip-icon">${icon("zap")}</span><div><div class="strip-val">${state.stats.autonomyPct}%</div><div class="strip-key">Handled without you</div></div></div>
    </div>
    <div class="row-wrap" style="justify-content:space-between;margin-bottom:14px">
      <div class="seg">
        ${filters.map(([k, v]) => `<button class="${ui.approvalFilter === k ? "on" : ""}" data-action="filter-approvals" data-filter="${k}">${v}</button>`).join("")}
      </div>
      <span class="tiny dim">Policy: money &gt; $100, contracts, and releases always escalate</span>
    </div>
    <div class="approval-list">
      ${shown.length ? shown.map(approvalCard).join("") : p.length ? `<div class="empty">No approvals match this filter. ${p.length} are waiting elsewhere.</div>` : `<div class="card all-clear"><span class="big-check">${icon("check")}</span><h3>You're all clear</h3><p>Every decision is handled. Nova will ping you the moment something needs a founder.</p><button class="btn" data-action="nav" data-view="command" style="margin-top:6px">Back to command center</button></div>`}
    </div>
    ${decided.length ? `<div style="margin-top:24px">
      <div class="card-head"><div><div class="card-title">Recent decisions</div><div class="card-sub">${decided.length} this session · every decision is logged</div></div><span class="chip">Audit trail</span></div>
      <div class="card approval-history">
        ${decided.slice(0, 8).map((a) => `<div class="decision">
          <span class="chip ${a.status === "approved" ? "low" : "rose"}">${a.status}</span>
          <span class="d-title">${esc(a.title)}</span>
          <span class="d-time">${rel(a.decidedAt)}</span>
        </div>`).join("")}
      </div>
    </div>` : ""}
  </div>`;
}

function renderRevenue() {
  const mrr = totalMRR();
  const outstanding = state.invoices.filter((i) => ["sent", "overdue"].includes(i.status)).reduce((s, i) => s + i.amount, 0);
  const paid = state.invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.amount, 0);
  const total = state.products.reduce((s, p) => s + p.mrr, 0) || 1;

  return `<div>
    <div class="view-head">
      <div><h2 class="h2">Revenue</h2><p>Cash, recurring revenue, and the invoices Till is chasing. Nothing here needs a spreadsheet.</p></div>
      <button class="btn" data-action="nav" data-view="reports">${icon("chart")} Open the digests</button>
    </div>
    <div class="money-strip">
      <div class="card kpi"><div class="kpi-label">MRR</div><div class="kpi-value">${money(mrr)}</div><div class="kpi-foot"><span class="delta">${icon("arrowUpRight")}8.1%</span><span>30 days</span></div></div>
      <div class="card kpi"><div class="kpi-label">Cash collected · MTD</div><div class="kpi-value">${moneyFull(state.stats.cashMtd)}</div><div class="kpi-foot"><span class="delta">${icon("arrowUpRight")}18.2%</span><span>vs November</span></div></div>
      <div class="card kpi"><div class="kpi-label">Outstanding</div><div class="kpi-value">${money(outstanding)}</div><div class="kpi-foot"><span>${state.invoices.filter((i) => i.status === "overdue").length} overdue · Till is on it</span></div></div>
      <div class="card kpi"><div class="kpi-label">Net revenue retention</div><div class="kpi-value">104%</div><div class="kpi-foot"><span class="delta">${icon("arrowUpRight")}4 pts</span><span>trailing 90 days</span></div></div>
    </div>
    <div class="money-grid">
      <section class="card">
        <div class="card-head"><div><div class="card-title">${icon("chart")} MRR growth</div><div class="card-sub">Last 12 weeks · paid subscriptions only</div></div><span class="chip">Weekly</span></div>
        <div class="chart-top"><span class="chart-big">${moneyFull(mrr)}</span><span class="delta">${icon("arrowUpRight")}8.1%</span><span class="tiny dim">vs last week</span></div>
        ${chartSVG(state.series, 210)}
      </section>
      <section class="card">
        <div class="card-head"><div><div class="card-title">Where MRR comes from</div><div class="card-sub">By offer · ${state.products.filter((p) => p.mrr > 0).length} paid offers</div></div></div>
        <div class="mrr-bars">
          ${state.products.filter((p) => p.mrr > 0).sort((a, b) => b.mrr - a.mrr).map((p) => `<div class="mrr-row">
            <div class="mrr-line"><span>${esc(p.name)}</span><b>${moneyFull(p.mrr)}</b></div>
            <div class="bar" style="--bar-color:${p.color}"><i style="width:${((p.mrr / total) * 100).toFixed(1)}%"></i></div>
          </div>`).join("")}
        </div>
        <div class="note" style="margin-top:14px">${icon("shield")}Atlas ERP is project revenue and excluded from MRR. Retainers renew monthly; churn is 1.2%.</div>
      </section>
    </div>
    <section class="card flush">
      <div style="padding:18px 18px 0"><div class="card-head"><div><div class="card-title">${icon("money")} Invoices</div><div class="card-sub">Till sends payment links, reminders, and reconciles payouts</div></div><span class="chip">${state.invoices.length} open &amp; paid</span></div></div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Invoice</th><th>Client</th><th>Issued</th><th>Due</th><th class="num">Amount</th><th>Status</th><th class="num"></th></tr></thead>
          <tbody>
            ${state.invoices.map((inv) => `<tr>
              <td data-label="Invoice" class="strong mono" style="font-size:10.5px">${inv.number}</td>
              <td data-label="Client"><div class="inv-client">${esc(inv.client)}<span>${leadById(inv.lead) ? esc(productById(leadById(inv.lead).product).name) : "—"}</span></div></td>
              <td data-label="Issued" class="mono" style="font-size:10px">${rel(inv.issued)}</td>
              <td data-label="Due" class="mono" style="font-size:10px">${esc(inv.due)}${inv.lastNudge ? ` · <span class="dim">${esc(inv.lastNudge)}</span>` : ""}</td>
              <td data-label="Amount" class="num">${moneyFull(inv.amount)}</td>
              <td data-label="Status"><span class="chip status-${inv.status}">${inv.status}</span></td>
              <td data-label="Action"><div class="inv-actions">${["sent", "overdue"].includes(inv.status) ? `<button class="btn btn-sm btn-ghost" data-action="nudge-invoice" data-id="${inv.id}">${icon("send")} Nudge</button>` : `<span class="tiny dim">settled</span>`}</div></td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div style="padding:12px 18px;border-top:1px solid var(--line)" class="note">${icon("clock")}Till auto-chases overdue invoices every 72 hours, then escalates to you at 30 days.</div>
    </section>
  </div>`;
}

function renderReports() {
  const latest = state.reports[0];
  const rest = state.reports.slice(1);
  return `<div>
    <div class="view-head">
      <div><h2 class="h2">Reports</h2><p>Lens writes the operating picture every week: revenue, pipeline, attribution, and what to do next.</p></div>
      <button class="btn btn-primary" data-action="gen-report">${icon("sparkle")} Generate this week's digest</button>
    </div>
    ${latest ? `<section class="report-feature">
      <div>
        <div class="kicker">Generated by Lens · ${rel(latest.createdAt)}</div>
        <h2 class="h2">${esc(latest.title)}</h2>
        <div class="tiny dim mono" style="margin-top:4px">${esc(latest.range)}</div>
        <p class="report-summary">${esc(latest.summary)}</p>
        <ul class="report-headlines">${latest.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
        <div class="row-wrap" style="margin-top:16px">
          <button class="btn btn-sm" data-action="download-report" data-id="${latest.id}">${icon("download")} Download .md</button>
          <button class="btn btn-sm btn-ghost" data-action="open-report" data-id="${latest.id}">Open full report ${icon("arrowRight")}</button>
        </div>
      </div>
      <div>
        <div class="report-metrics">
          ${latest.metrics.map((m) => `<div class="rmetric"><div class="k">${esc(m.label)}</div><div class="v">${esc(m.value)}</div><div class="d">${esc(m.delta)}</div></div>`).join("")}
        </div>
        <div style="margin-top:16px">
          <div class="dsec-title">Pipeline by source</div>
          ${latest.sources.map((s) => `<div class="source-row"><span>${esc(s.name)}</span><span class="bar"><i style="width:${s.value}%;background:var(--lime)"></i></span><b>${s.value}%</b></div>`).join("")}
        </div>
      </div>
    </section>` : `<div class="empty">No reports yet. Generate the first digest.</div>`}
    <div class="report-grid">
      <section class="card">
        <div class="card-head"><div><div class="card-title">${icon("file")} Archive</div><div class="card-sub">Every digest, kept for the board pack</div></div><span class="chip">${state.reports.length} reports</span></div>
        <div class="report-list">
          ${state.reports.map((r) => `<button class="report-row" data-action="open-report" data-id="${r.id}">
            <span class="r-ico">${icon("file")}</span>
            <span style="flex:1;min-width:0"><span class="r-title">${esc(r.title)}</span><span class="r-meta" style="display:block">${esc(r.range)} · ${rel(r.createdAt)}</span></span>
            ${icon("chevronRight")}
          </button>`).join("")}
        </div>
      </section>
      <section class="card">
        <div class="card-head"><div><div class="card-title">${icon("sparkle")} Ask Lens for more</div><div class="card-sub">Reports are generated from live workspace data</div></div></div>
        <div class="stack" style="gap:8px">
          <button class="btn btn-block" data-action="gen-report">${icon("chart")} Weekly operating digest</button>
          <button class="btn btn-block" data-action="gen-report">${icon("target")} Pipeline review by stage</button>
          <button class="btn btn-block" data-action="gen-report">${icon("money")} Cash &amp; collections summary</button>
        </div>
        <div class="note" style="margin-top:12px">${icon("shield")}Reports are read-only. Lens never changes deals or sends anything without approval.</div>
      </section>
    </div>
  </div>`;
}
