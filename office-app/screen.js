// adris Office - the client's office screen, as the owner's own office looks (3 Dec 2026).
// The owner: "by showing them screen i meant the screen of money engine wht i see ... tht sort of similar screen
// shall be shown and tht sort of thing is wht we will give to them".
// The same isometric floor renderer as the real office (office.js, copied from the engine's office_web), fed with
// the rooms the visitor picked and SAMPLE work for their trade. No AI runs here; nothing is sent anywhere.
import { OfficeFloor } from "./office.js";

export const ROOMS = {
  front:    { name: "Front desk",            key: "council",     line: "One Inbox where you approve everything - also on your phone." },
  enquiry:  { name: "Enquiries & quotes",    key: "enquiry",     line: "Every enquiry answered and quoted the same day." },
  followup: { name: "Follow-ups",            key: "followup",    line: "No lead, quote or payment reminder forgotten." },
  whatsapp: { name: "WhatsApp & Discord desk", key: "call_center", line: "Customer questions answered on WhatsApp Business or Discord." },
  orders:   { name: "Orders & dispatch",     key: "operations",  line: "Every order tracked from PO to delivery." },
  accounts: { name: "Accounts & invoices",   key: "accounts",    line: "GST invoices, payments due, statements." },
  tenders:  { name: "Tenders",               key: "tenders",     line: "GeM / CPPP tenders found, checked, prepared." },
  purchase: { name: "Purchase",              key: "buying",      line: "Supplier quotes collected and compared." },
  reports:  { name: "Owner reports",         key: "hq",          line: "A Monday report on WhatsApp or Discord: sales, pending, collections." },
  // 4 Dec 2026: rooms our own office already runs every day, now offered too
  leads:     { name: "Leads & new customers",   key: "sales",       line: "Buyers in your trade found, first emails drafted. You approve each one." },
  proposals: { name: "Proposals & agreements",  key: "commercial",  line: "Proposals, decks and agreements drafted from the deal." },
  meetings:  { name: "Meetings & calendar",     key: "client_desk", line: "Google Meet booked, reminders sent, notes and next steps saved." },
  marketing: { name: "LinkedIn & marketing",    key: "marketing",   line: "Posts and articles drafted every week. Nothing goes out without you." },
  security:  { name: "Security & email checks", key: "skull",       line: "Your domain's email set-up checked weekly; fake and phishing mail flagged." },
};
export const ORDER = ["front", "enquiry", "followup", "leads", "proposals", "meetings", "whatsapp", "orders", "accounts", "tenders",
                      "purchase", "marketing", "security", "reports"];

// the jobs each room runs (desks with a worker each) - named like the real office's jobs
const JOBS = {
  front: ["inbox_sort", "approvals", "phone_alerts"],
  enquiry: ["read_enquiries", "price_check", "draft_quotes", "send_approved"],
  followup: ["due_today", "quote_chasers", "payment_reminders"],
  whatsapp: ["whatsapp_replies", "catalogue_answers", "lead_capture"],
  orders: ["order_tracker", "dispatch_updates", "customer_notify"],
  accounts: ["gst_invoices", "payments_due", "monthly_statement"],
  tenders: ["tender_scan", "eligibility_check", "bid_checklist"],
  purchase: ["supplier_rfq", "quote_compare"],
  reports: ["weekly_report", "sales_summary"],
  leads: ["buyer_search", "decision_makers", "first_emails"],
  proposals: ["proposal_draft", "deck_builder", "agreement_draft"],
  meetings: ["meet_invites", "reminders", "meeting_notes"],
  marketing: ["linkedin_posts", "articles", "post_calendar"],
  security: ["mail_check", "phishing_watch", "weekly_scan"],
};

export const INDUSTRIES = {
  construction: { name: "Construction & PEB", item: "a 40 x 60 m PEB shed", client: "a logistics park in Chakan", unit: "Rs 1,850 / sq m", order: "Columns batch 2 dispatched to site" },
  textiles: { name: "Textiles & garments", item: "5,000 m of cotton poplin", client: "a kurta brand in Jaipur", unit: "Rs 142 / m", order: "Swatches couriered, arrive Fri" },
  engineering: { name: "Engineering & manufacturing", item: "200 SS304 ball valves", client: "a pharma plant in Baddi", unit: "Rs 1,240 / no.", order: "PO 4471 machining 70% done" },
  trading: { name: "Trading & distribution", item: "50 cartons of LED panels", client: "a retailer in Pune", unit: "Rs 465 / pc", order: "Invoice 2219 out for delivery" },
  clinic: { name: "Clinics & diagnostics", item: "a health check for 30 staff", client: "an IT company in Whitefield", unit: "Rs 2,100 / person", order: "Reports: 28 of 30 sent" },
  logistics: { name: "Logistics & transport", item: "a 32 ft container to Chennai", client: "an appliances brand", unit: "Rs 58,000 / trip", order: "Trip 1182 crossed Hubli" },
  other: { name: "Your business", item: "your product", client: "a new customer", unit: "your price", order: "Order 1024 on schedule" },
};

// the activity feed: what each room "just did" (sample work, the visitor's trade)
function events(room, I) {
  return {
    front: [`Quote for ${I.client} is waiting for your OK`, "3 items approved from your phone"],
    enquiry: [`New enquiry: ${I.item}`, `Draft quote ready: ${I.unit}`, "Price checked against your list"],
    followup: [`Reminder drafted: ${I.client}, quote sent 3 days ago`, "2 payment reminders due today"],
    whatsapp: ['WhatsApp: "Is it available this week?" - answer suggested', "Discord: 3 approvals sent to your team", "New lead saved from WhatsApp"],
    orders: [I.order, "Customer told the delivery date"],
    accounts: ["GST invoice 2231 drafted", "3 invoices due, 1 overdue 12 days"],
    tenders: [`GeM tender matched: ${I.item}`, "Eligibility checklist ready"],
    purchase: ["3 of 4 supplier quotes received", "Cheapest quote: 5-day delivery"],
    reports: ["Monday report ready: 23 enquiries, 4 won", "Pending payments summary sent to you"],
    leads: [`12 new buyers found for ${I.item}`, "First email drafted for the purchase head - waiting for your OK"],
    proposals: [`Proposal drafted for ${I.client}`, "Agreement ready to review: scope, payment, delivery"],
    meetings: [`Google Meet booked with ${I.client}, Thu 11:00`, "Reminder sent 1 hour before"],
    marketing: ["LinkedIn post drafted: a project you finished", "Next week's 3 posts planned"],
    security: ["Email check: SPF ok, DMARC missing - fix steps ready", "1 fake invoice mail flagged"],
  }[room] || [];
}

const ICON = { front: "▣", enquiry: "✉", followup: "↻", whatsapp: "◍", orders: "⇄", accounts: "₹", tenders: "§", purchase: "⊞", reports: "≡", leads: "◎", proposals: "▤", meetings: "◷", marketing: "↗", security: "⛨" };

function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function hhmm(d) { return d.toTimeString().slice(0, 5); }

export class OfficeScreen {
  // host: an element; the screen is drawn at a fixed desktop size and scaled to fit the host
  constructor(host, { interactive = true, W = 1440, H = 820 } = {}) {
    this.host = host; this.W = W; this.H = H; this.interactive = interactive;
    this.st = { company: "", industry: "other", rooms: ["front"], kind: "offcloud" };
    host.classList.add("ao-host");
    this.stage = h("div", "ao" + (interactive ? "" : " ao-still"));
    this.stage.style.width = W + "px"; this.stage.style.height = H + "px";
    this.stage.innerHTML = `
      <header class="ao-top">
        <div class="ao-brand"><span class="ao-logo">▦</span><div><b class="ao-co"></b><small>Digital Office</small></div></div>
        <nav class="ao-tabs"></nav>
        <div class="ao-online"><i></i><b>Office Online</b><span class="ao-upd"></span></div>
        <div class="ao-search">⌕ Search rooms, workers or commands… <kbd>Ctrl K</kbd></div>
      </header>
      <div class="ao-body">
        <div class="ao-floorwrap"><svg class="ao-floor iso"></svg></div>
        <div class="ao-pill"><b class="ao-npend">0</b> decisions waiting for you</div>
        <section class="ao-panel ao-depts"><h4>Rooms</h4><ul></ul>
          <p class="ao-legend"><i class="w"></i>working <i class="d"></i>done <i class="n"></i>needs you</p></section>
        <section class="ao-panel ao-feed"><h4>Live Activity Feed</h4><ol></ol></section>
        <section class="ao-panel ao-stats">
          <div><span>Running</span><b class="ao-run">0</b></div><div><span>Queued</span><b class="ao-q">0</b></div>
          <div><span>Completed today</span><b class="ao-done">0</b></div><div><span>Pending approval</span><b class="ao-pend">0</b></div>
        </section>
        <div class="ao-cmd">&gt;_ <span class="ao-ask"></span><b>➤</b></div>
        <section class="ao-panel ao-quick"><h4>Quick Overview</h4>
          <dl><dt>Office health</dt><dd class="ok">Good</dd><dt>Active rooms</dt><dd class="ao-act"></dd>
          <dt>Where it runs</dt><dd class="ao-kind"></dd><dt>Plan</dt><dd class="ao-plan"></dd><dt>Data</dt><dd>Encrypted, yours</dd></dl></section>
        <aside class="ao-insp" hidden></aside>
      </div>`;
    host.appendChild(this.stage);
    this.$ = (s) => this.stage.querySelector(s);
    this.floor = new OfficeFloor(this.$(".ao-floor"), { onSelectDept: (k) => this._inspect(k), onSelectJob: (_j, k) => this._inspect(k) });
    // 3 Dec 2026 (the owner: "the preview keeps blinking"): the floor was rebuilt every tick because a working desk
    // moves to the front of the seat order; the structure now only changes when the rooms change
    this.floor._signature = (depts) => JSON.stringify(depts.map((d) => [d.key, d.label, (d.jobs || []).map((j) => j.key).sort()]));
    const seated = this.floor._seated.bind(this.floor);
    this.floor._seated = (d) => seated({ ...d, jobs: (d.jobs || []).map((j) => ({ ...j, running: false, last_ok: true })) })
      .map((j) => (d.jobs || []).find((x) => x.key === j.key));
    this.done = 0; this.feed = []; this.pending = 2;
    this._fit(); new ResizeObserver(() => this._fit()).observe(host);
    this._tick = setInterval(() => this._live(), 1600);
  }
  _fit() {
    const r = this.host.getBoundingClientRect();
    if (!r.width) return;
    const fill = this.host.classList.contains("ao-fill");          // fill = fit inside the host's own height
    const s = fill && r.height > 40 ? Math.min(r.width / this.W, r.height / this.H) : r.width / this.W;
    this.stage.style.transform = `scale(${s})`;
    this.floor.insets = { l: 250 * s, r: 250 * s, t: 50 * s, b: 160 * s };   // the panels, in screen pixels
    this.stage.style.left = Math.max(0, (r.width - this.W * s) / 2) + "px";
    this.stage.style.top = fill ? Math.max(0, (r.height - this.H * s) / 2) + "px" : "0px";
    if (!fill) this.host.style.height = Math.round(this.H * s) + "px";
    requestAnimationFrame(() => this.floor.fit());
  }
  set(st) {
    const first = !this.rooms;
    const before = first ? [] : this.st.rooms.slice();
    this.st = { ...this.st, ...st };
    const I = INDUSTRIES[this.st.industry] || INDUSTRIES.other;
    this.$(".ao-co").textContent = this.st.company || (this.st.industry === "other" && this.st.other ? this.st.other : I.name);
    const rooms = ORDER.filter((k) => this.st.rooms.includes(k));
    this.$(".ao-ask").textContent = `Talk to your office… e.g. "quote ${I.item} for ${I.client}"`;
    this.$(".ao-pend").textContent = this.$(".ao-npend").textContent = this.pending || 0;
    this.$(".ao-tabs").innerHTML = ["Office", "Inbox", "Activity"].concat(rooms.filter((k) => k !== "front").slice(0, 5).map((k) => ROOMS[k].name.split(" ")[0]))
      .map((t, i) => `<span class="${i ? "" : "on"}">${esc(t)}${t === "Inbox" ? ' <em class="ao-ibadge">${this.pending || 0}</em>' : ""}</span>`).join("");
    const ul = this.$(".ao-depts ul");
    ul.innerHTML = rooms.map((k) => `<li data-room="${k}"><span class="ic">${ICON[k]}</span>${esc(ROOMS[k].name)}<i class="dot w"></i></li>`).join("");
    ul.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => this._inspect(ROOMS[li.dataset.room].key)));
    const added = rooms.filter((k) => !before.includes(k));
    this.$(".ao-act").textContent = `${rooms.length} / ${rooms.length}`;
    this.$(".ao-kind").textContent = this.st.kind === "cloud" ? "Cloud (we run it)" : "Off-Cloud (your PC)";
    const n = rooms.filter((k) => k !== "front").length;
    this.$(".ao-plan").textContent = n <= 3 ? "Starter" : n <= 6 ? "Growth" : "Business";
    this.rooms = rooms;
    this._draw();
    requestAnimationFrame(() => this.floor.fit());
    added.forEach((k) => { if (!first) this._push(k, `${ROOMS[k].name} room added - ${ROOMS[k].line}`, true); });
    if (!this.feed.length) rooms.forEach((k) => this._push(k, events(k, I)[0]));
  }
  _draw() {
    const run = this._running || {};
    const depts = this.rooms.map((k) => {
      const jobs = (JOBS[k] || []).map((j, i) => ({ key: `${k}.${j}`, what: j.replace(/_/g, " "), running: !!run[`${k}.${j}`], last_ok: true, important: i === 0 }));
      const working = jobs.some((j) => j.running);
      return { key: ROOMS[k].key, label: ROOMS[k].name, state: k === "front" && this.pending ? "needs you" : working ? "working" : "done",
               jobs, jobs_total: jobs.length, running: working ? jobs.find((j) => j.running).what : "", detail: ROOMS[k].line };
    });
    this.floor.update({ departments: depts });
    this.stage.querySelectorAll(".ao-depts li").forEach((li) => {
      const d = depts.find((x) => x.key === ROOMS[li.dataset.room].key);
      li.querySelector(".dot").className = "dot " + (d.state === "working" ? "w" : d.state === "needs you" ? "n" : "d");
    });
  }
  _push(room, text, fresh = false) {
    if (!text) return;
    this.feed.unshift({ t: hhmm(new Date()), room, text, fresh });
    this.feed = this.feed.slice(0, 7);
    this.$(".ao-feed ol").innerHTML = this.feed.map((e, i) =>
      `<li class="${i === 0 ? "new" : ""}"><span class="ok">✓</span><time>${e.t}</time><b>${esc(ROOMS[e.room].name)}:</b> ${esc(e.text)}</li>`).join("");
  }
  _live() {
    if (!this.rooms || !this.rooms.length || document.hidden) return;
    const I = INDUSTRIES[this.st.industry] || INDUSTRIES.other;
    const k = this.rooms[Math.floor(Math.random() * this.rooms.length)];
    const jobs = JOBS[k] || [];
    this._running = {};
    const j = jobs[Math.floor(Math.random() * jobs.length)];
    if (j) this._running[`${k}.${j}`] = true;
    const k2 = this.rooms[Math.floor(Math.random() * this.rooms.length)];
    const j2 = (JOBS[k2] || [])[0]; if (j2) this._running[`${k2}.${j2}`] = true;
    if (Math.random() < 0.55) {
      const ev = events(k, I); this._push(k, ev[Math.floor(Math.random() * ev.length)]);
      this.done += 1;
      if (Math.random() < 0.35) this.pending = Math.min(9, (this.pending || 0) + 1);
      else if (this.pending && Math.random() < 0.3) this.pending -= 1;
    }
    this.$(".ao-run").textContent = Object.keys(this._running).length;
    this.$(".ao-q").textContent = 1 + (this.done % 4);
    this.$(".ao-done").textContent = 40 + this.done;
    this.$(".ao-pend").textContent = this.pending || 0;
    this.$(".ao-npend").textContent = this.pending || 0;
    const ib = this.$(".ao-ibadge"); if (ib) ib.textContent = this.pending || 0;
    this.$(".ao-upd").textContent = "Last updated " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    this._draw();
  }
  _inspect(key) {
    if (!this.interactive) return;
    const k = Object.keys(ROOMS).find((r) => ROOMS[r].key === key);
    if (!k) return;
    const I = INDUSTRIES[this.st.industry] || INDUSTRIES.other;
    const box = this.$(".ao-insp");
    box.innerHTML = `<button class="x" aria-label="Close">×</button><p class="k">Room</p><h3>${esc(ROOMS[k].name)}</h3><p>${esc(ROOMS[k].line)}</p>
      <p class="k">Workers</p><ul>${(JOBS[k] || []).map((j) => `<li>${esc(j.replace(/_/g, " "))}</li>`).join("")}</ul>
      <p class="k">Just now (sample)</p>${events(k, I).map((e) => `<div class="card">${esc(e)}</div>`).join("")}
      ${k === "front" || k === "enquiry" ? '<div class="card"><b>Waiting for you</b><br>Quote for ' + esc(I.client) + '<br><span class="btn">Approve</span> <span class="btn g">Edit</span></div>' : ""}`;
    box.hidden = false;
    box.querySelector(".x").addEventListener("click", () => { box.hidden = true; });
    this.floor.select(key);
  }
  destroy() { clearInterval(this._tick); this.host.innerHTML = ""; }
}
