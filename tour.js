/* Onboarding for MR Tracker:
   Tour.start()      spotlight tour on the Dashboard: dims the page, highlights one control at a time and
                     puts a short tip right beside it (name menu -> "Quick tour", or once for a new account)
   Tour.afterSign()  short, visual invite shown to someone who just signed a PDF without an account */
(function(w){
  "use strict";
  const esc = s => String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

  const CSS = `
  .tr-layer{ position:fixed; inset:0; z-index:1200; font-family:inherit; }
  .tr-layer.center{ background:rgba(15,23,42,.6); }
  .tr-hole{ position:fixed; border-radius:12px; box-shadow:0 0 0 9999px rgba(15,23,42,.6), 0 0 0 3px #60a5fa; transition:all .28s ease; pointer-events:none; }
  .tr-pop{ position:fixed; width:320px; max-width:calc(100vw - 16px); background:#fff; color:#1f2933; border-radius:14px; box-shadow:0 18px 48px rgba(0,0,0,.35); padding:16px 18px 14px; transition:top .28s ease, left .28s ease; }
  .tr-pop.mid{ left:50%!important; top:50%!important; transform:translate(-50%,-50%); width:400px; }
  .tr-arrow{ position:absolute; width:14px; height:14px; background:#fff; transform:rotate(45deg); }
  .tr-step{ font-size:11px; font-weight:800; letter-spacing:.5px; text-transform:uppercase; color:#2f6fed; }
  .tr-pop h3{ margin:4px 0 6px; font-size:16.5px; letter-spacing:-.2px; }
  .tr-pop p{ margin:0; font-size:13.5px; line-height:1.55; color:#4b5563; }
  .tr-pop p b{ color:#111827; }
  .tr-bar{ height:4px; background:#e5e7eb; border-radius:99px; margin:14px 0 12px; overflow:hidden; } .tr-bar i{ display:block; height:100%; background:#2f6fed; border-radius:99px; transition:width .28s; }
  .tr-nav{ display:flex; align-items:center; gap:8px; }
  .tr-nav .sp{ flex:1; }
  .tr-nav button{ font:inherit; font-size:13px; font-weight:700; padding:8px 14px; border-radius:8px; border:1px solid #d7dbe0; background:#fff; color:#1f2933; cursor:pointer; }
  .tr-nav .go{ background:#2f6fed; border-color:#2f6fed; color:#fff; } .tr-nav .go:hover{ background:#2050bd; }
  .tr-nav .skip{ border:0; background:none; color:#6b7280; font-weight:600; padding-left:0; }

  @media print{ .tr-layer{ display:none!important; } }`;
  function css(){ if(document.getElementById("trCss")) return; const st=document.createElement("style"); st.id="trCss"; st.textContent=CSS; document.head.appendChild(st); }

  /* ---------------- spotlight tour (Dashboard) ---------------- */
  const DASH_STEPS = [
    {t:"Welcome to MR Tracker", h:"This is where we <b>request, approve and track</b> materials purchases. Let me show you around — it takes 1 minute."},
    {sel:'a[href="index.html"] button.primary', t:"Start a requisition", h:"Press here to open the form. Pick your <b>project</b>, add items and prices, then press <b>Submit for approval</b> — you get <b>one link</b> to send to your approvers."},
    {sel:"#pipeline", t:"Every stage at a glance", h:"Each box counts requisitions at one stage: <b>Manager → Procurement → Received</b>. Click a box to show only that stage."},
    {sel:"#needsChip", t:"What needs you", h:"Things waiting for <b>your</b> signature, or a declined request you need to fix. Check here first."},
    {sel:".view-toggle", t:"List or Cards", h:"Switch the layout. <b>Point</b> at a requisition to preview it, <b>click</b> it to open the full form (with Withdraw, Regenerate link and more)."},
    {sel:'.ab-nav a[href="items.html"]', t:"Purchase History", h:"What we bought before — <b>supplier, price and date</b>. Tick an item to reorder it."},
    {sel:'.ab-nav a[href="projects.html"]', t:"Projects", h:"The shared project list. Anyone can add one; it fills the project details on the form for you."},
    {sel:"#asFab", t:"Ask anything", h:"Try “<b>where is REQ-00031?</b>”, “<b>did my screws arrive?</b>” or “<b>how do I withdraw?</b>”."},
    {sel:".ab-userbtn", t:"Your menu", h:"<b>Settings</b> (profile, PIN, notifications, reminders), the <b>Manual</b> — and this <b>Quick tour</b> if you want it again."},
    {t:"You're all set", h:"Press <b>+ New requisition</b> whenever you need to buy something. Have a good one!"}
  ];

  /* ---------------- one short guide per page (shown once to a new account, or from the name menu -> Quick tour) ---------------- */
  const PAGES = {
    index: {name:"New requisition", steps:[
      {t:"The requisition form", h:"Fill this in to ask for materials. It takes a few minutes, and it <b>saves itself</b> as you go."},
      {sel:"#projectName", t:"1. Project details", h:"Start typing the <b>project name</b>. Pick a saved project and the location, PC no. and PM are filled in for you."},
      {sel:"#itemsTable", t:"2. Add your items", h:"One row per item: name, quantity, unit price, delivery / tax and the <b>product link</b>. Start typing a name to see what we <b>bought before</b> and its last price. Use the small currency box if a price is not in SGD."},
      {sel:".add-row", t:"More rows", h:"Press <b>+ Add Material</b> for another item."},
      {sel:"#verifierRow", t:"3. Who verifies it", h:"The total decides which manager must sign. Pick the person and they are notified, or send the link yourself."},
      {sel:"#submitBtn", t:"4. Submit", h:"Press <b>Submit for approval</b>. You get <b>one signing link</b>; the same link moves on to Procurement and then to Received."},
      {sel:"#phDraftBtns", t:"Drafts", h:"Not ready yet? It is already in <b>My Drafts</b>. Press <b>Share</b> to let a colleague edit it with you."},
      {sel:".action-toolbar", t:"Export", h:"Save the form as <b>PDF</b> or <b>CSV</b>, or print it. Untick “Include ‘Received by’” to leave that line out."},
      {t:"That's it", h:"Fill it in from top to bottom and press <b>Submit for approval</b>. You can follow it on the Dashboard."}]},
    view: {name:"Form view", steps:[
      {t:"One requisition", h:"Everything about this requisition on one page: its items, who signed, and what happens next."},
      {sel:".status-pill", t:"Where it is", h:"The current stage: Submitted, Manager Approved, Purchased, Received, or Declined / Withdrawn."},
      {sel:".turn-bar", t:"Your turn", h:"When a step is yours, a blue bar appears here with one button, such as <b>Mark as ordered</b> or <b>Mark as received</b>. No signature needed."},
      {sel:"#actionBar", t:"Actions", h:"Copy the signing link, edit, fix and resubmit, or withdraw. What you see depends on your role and the stage."},
      {sel:".items-t", t:"Items and totals", h:"The materials, prices and the grand total."},
      {sel:".sign-grid", t:"Sign-off", h:"Who approved, ordered and received it, and when."},
      {sel:".inc-recv", t:"Export", h:"Print, or save as PDF / CSV in the standard format."}]},
    drafts: {name:"My Drafts", steps:[
      {t:"My Drafts", h:"Forms you started but have not sent. The form saves itself while you type, so you can stop and carry on later, on any device."},
      {sel:"#list .acts .btn.primary", t:"Carry on", h:"Press <b>Continue</b> to open a draft where you left it."},
      {sel:"#list [data-share]", t:"Work on it together", h:"<b>Share</b> lets colleagues edit the same draft with you. Drafts others shared with you are marked “Shared by …”."},
      {sel:".pagehead .btns", t:"Start a new one", h:"Press <b>+ New requisition</b> for a blank form. A draft leaves this list once it is submitted."}]},
    items: {name:"Purchase History", steps:[
      {t:"Purchase History", h:"What we bought before: <b>the price, the shop and when</b>. Check a price before you order, or reorder in a few taps."},
      {sel:"#q", t:"Search", h:"Type part of a name, for example “screw” or “HDMI”. Short words find more."},
      {sel:"#sort", t:"Filter and sort", h:"Show one shop or a time period, and sort by most recent, most bought, biggest spend or biggest price gap."},
      {sel:"#view .irow", t:"Price check", h:"Each row shows the last price and the cheapest we paid. <b>“+11% vs cheapest”</b> means the last purchase cost more than before. Tap a row for every purchase and the price at each shop."},
      {sel:"#view .irow button", t:"Reorder", h:"<b>Add to requisition</b> opens a new form with the name, price and link filled in. Tick several items to add them together."},
      {sel:"#tab-sup", t:"Suppliers", h:"See every shop we used, how much we spent there and when."}]},
    projects: {name:"Projects", steps:[
      {t:"Projects", h:"The shared list of projects. When you pick one on the form, its location, PC no. and PM are filled in."},
      {sel:"#q", t:"Find a project", h:"Search by name, location, PC no. or PM."},
      {sel:'button.primary[onclick^="openEdit"]', t:"Add a project", h:"Anyone can add a project. It is then available to everyone."},
      {sel:"#impBtn", t:"Import", h:"Add many at once from an Excel sheet."}]},
    analytics: {name:"Analytics", steps:[
      {t:"Analytics", h:"Where the money goes and how fast the 3 steps move: manager approval, ordering and receiving."},
      {sel:"#filters", t:"Filter", h:"Pick a period (or your own dates), a project, a supplier or a requester. Every number on the page follows."},
      {sel:"#kpis", t:"The headline numbers", h:"Total value against the period before, <b>open commitments</b> (approved but not yet received), cycle time, savings opportunity and decline rate."},
      {sel:"#c-spend", t:"Value over time", h:"Value by week or month with a moving average. A dashed bar is the <b>forecast</b> for the current month. Point at a bar for the exact numbers."},
      {sel:"#c-load", t:"Workload now", h:"Who open requisitions are waiting on and for how long. <b>Speed by person</b> next to it shows how fast each person acts."},
      {sel:"#c-proj", t:"Drill down", h:"Click a project, supplier or requester bar to see only that one. Press <b>Clear filters</b> to go back."},
      {sel:".pagehead .btns", t:"Export", h:"<b>Export CSV</b> downloads the requisitions in this view, with who did each step and when."}]},
    settings: {name:"Settings", steps:[
      {t:"Your settings", h:"Your profile, how you are notified, security and more."},
      {sel:"#tabAccount", t:"Account", h:"Your name and position, your <b>saved signature</b>, light or dark mode, and your PIN."},
      {sel:"#tabNotifications", t:"Notifications", h:"Get a message on <b>Telegram</b>, by <b>email</b> or as a phone alert when something needs you. Choose what you hear about."},
      {sel:"#tabSecurity", t:"Security", h:"See recent sign-ins and turn on alerts for sign-ins from a new device."},
      {sel:"#tabAgents", t:"AI agents", h:"Optional: set up an AI agent that can work for you, and choose exactly what it may do."},
      {sel:"#tabReminders", t:"Reminders", h:"Get reminded when one of your requisitions waits too long at a stage."}]},
    admin: {name:"Admin Settings", steps:[
      {t:"Admin Settings", h:"Manage people, roles and notifications. Only admins can open this page."},
      {sel:"#loginCard", t:"Unlock", h:"Enter your email and PIN once to open the admin tools."},
      {sel:"#peopleList", t:"People", h:"Everyone's roles and <b>appointment</b> (which amounts they can verify). Edit an email, change roles or remove someone."},
      {sel:"#addPersonForm", t:"Add a person", h:"Add someone who has not signed up yet."},
      {sel:"#rolesCard", t:"Roles & access", h:"Decide what each role can see and do, for example who can see every requisition or open Analytics."},
      {sel:"#notifCard", t:"Who gets notified", h:"Choose who hears about new, approved, ordered and declined requisitions."}]},
  };
  function page(){ const f = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, ""); return f || "index"; }
  function hasPage(p){ return !!PAGES[p || page()]; }

  // page guide: wait until the page has finished drawing (the controls stop appearing), at most ~3 seconds
  function whenSettled(steps, fn){
    const vis = el => { if(!el) return false; const r = el.getBoundingClientRect(); return r.width>0 && r.height>0; };
    const count = () => steps.filter(st => st.sel && vis(document.querySelector(st.sel))).length;
    let last = -1, same = 0, n = 0;
    (function tick(){ const c = count(); same = c === last ? same + 1 : 0; last = c; if(same >= 3 || n++ > 15) fn(); else setTimeout(tick, 200); })();
  }
  function start(opts){
    opts = opts || {};
    if(opts.page && PAGES[opts.page] && !opts._settled){ whenSettled(PAGES[opts.page].steps, () => start(Object.assign({}, opts, {_settled:true}))); return; }
    css();
    const STEPS = (opts.page && PAGES[opts.page] ? PAGES[opts.page].steps : DASH_STEPS).slice();
    const named = !!(opts.page && PAGES[opts.page]);
    if(document.getElementById("trLayer")) return;
    let i = 0, target = null;
    const layer = document.createElement("div"); layer.className = "tr-layer"; layer.id = "trLayer";
    layer.setAttribute("role","dialog"); layer.setAttribute("aria-modal","true"); layer.setAttribute("aria-label","Quick tour");
    layer.innerHTML = `<div class="tr-hole" id="trHole"></div><div class="tr-pop" id="trPop"><span class="tr-arrow" id="trArrow"></span><div id="trIn"></div></div>`;
    document.body.appendChild(layer);
    const hole = layer.querySelector("#trHole"), pop = layer.querySelector("#trPop"), inner = layer.querySelector("#trIn"), arrow = layer.querySelector("#trArrow");

    const visible = el => { if(!el) return false; const r = el.getBoundingClientRect(); return r.width>0 && r.height>0 && getComputedStyle(el).visibility!=="hidden"; };
    if(named){                                                    // page guide: only the controls that are on this page right now, so "Step x of y" stays right
      const keep = STEPS.filter(st => !st.sel || visible(document.querySelector(st.sel)));
      STEPS.length = 0; keep.forEach(st => STEPS.push(st));
    }
    function place(){
      if(!target){
        layer.classList.add("center"); hole.style.display="none"; arrow.style.display="none"; pop.classList.add("mid"); return;
      }
      layer.classList.remove("center"); hole.style.display=""; arrow.style.display=""; pop.classList.remove("mid");
      const r = target.getBoundingClientRect(), pad = 6, W = innerWidth, H = innerHeight;
      hole.style.left = (r.left-pad)+"px"; hole.style.top = (r.top-pad)+"px"; hole.style.width = (r.width+pad*2)+"px"; hole.style.height = (r.height+pad*2)+"px";
      const pw = pop.offsetWidth, ph = pop.offsetHeight, gap = 16;
      let top, left, side;
      if(r.height > H - ph - 60){                                                          // taller than the screen (e.g. the items table on a phone): tip docks at the bottom
        pop.style.top = (H - ph - 12)+"px"; pop.style.left = Math.max(8, (W - pw)/2)+"px"; arrow.style.display = "none"; return;
      }
      if(r.bottom + gap + ph <= H - 8){ top = r.bottom + gap; side = "top"; }            // tip below, arrow on its top edge
      else if(r.top - gap - ph >= 8){ top = r.top - gap - ph; side = "bottom"; }          // tip above
      else { top = Math.max(8, Math.min(H-ph-8, r.top)); side = r.left > W/2 ? "right" : "left"; }
      if(side==="top" || side==="bottom"){ left = Math.max(8, Math.min(W-pw-8, r.left + r.width/2 - pw/2)); }
      else if(side==="right"){ left = Math.max(8, r.left - gap - pw); } else { left = Math.min(W-pw-8, r.right + gap); }
      pop.style.top = top+"px"; pop.style.left = left+"px";
      const ax = Math.max(16, Math.min(pw-30, r.left + r.width/2 - left - 7)), ay = Math.max(16, Math.min(ph-30, r.top + r.height/2 - top - 7));
      arrow.style.left = arrow.style.top = arrow.style.right = arrow.style.bottom = "auto";
      if(side==="top"){ arrow.style.top="-7px"; arrow.style.left=ax+"px"; }
      else if(side==="bottom"){ arrow.style.bottom="-7px"; arrow.style.left=ax+"px"; }
      else if(side==="right"){ arrow.style.right="-7px"; arrow.style.top=ay+"px"; }
      else { arrow.style.left="-7px"; arrow.style.top=ay+"px"; }
    }
    function draw(){
      const s = STEPS[i], last = i===STEPS.length-1;
      const total = named ? STEPS.length - 1 : STEPS.length - 2;
      inner.innerHTML = `<div class="tr-step">${i===0 ? (named ? "Guide · " + esc(PAGES[opts.page].name) : "Quick tour") : "Step " + Math.min(i, total) + " of " + total}</div><h3>${esc(s.t)}</h3><p>${s.h}</p>
        <div class="tr-bar"><i style="width:${Math.round((i)/(STEPS.length-1)*100)}%"></i></div>
        <div class="tr-nav">${last?"":'<button type="button" class="skip" data-a="skip">Skip</button>'}<span class="sp"></span>${i>0&&!last?'<button type="button" data-a="back">Back</button>':""}<button type="button" class="go" data-a="${last?"done":"next"}">${i===0?"Show me":last?(named?"Got it":"Get started"):"Next"}</button></div>`;
      target = null;
      const show = ()=>{ place(); const g = pop.querySelector(".go"); if(g) g.focus({preventScroll:true}); };
      if(!s.sel){ show(); return; }
      let tries = 0;
      (function find(){
        const el = document.querySelector(s.sel);
        if(visible(el)){
          target = el;
          const r = el.getBoundingClientRect();
          if(r.top < 70 || r.bottom > innerHeight - 200){ el.scrollIntoView({block: r.height > innerHeight * 0.6 ? "start" : "center", behavior:"smooth"}); setTimeout(show, 380); } else show();
        } else if(tries++ < 10){ setTimeout(find, 120); }       // e.g. the Ask button loads a moment later
        else if(named && s.sel){ STEPS.splice(i, 1); if(i >= STEPS.length) { close(); return; } draw(); }   // page guide: skip a control that is not here
        else show();                                              // not on this page: show the tip in the middle
      })();
    }
    function go(d){ const n = i + d; if(n < 0) return; if(n >= STEPS.length){ close(); return; } i = n; draw(); }
    function close(){ removeEventListener("resize", place); removeEventListener("scroll", place, true); document.removeEventListener("keydown", onKey); layer.remove(); if(opts.onClose) opts.onClose(); }
    const onKey = e=>{ if(e.key==="Escape") close(); else if(e.key==="ArrowRight") go(1); else if(e.key==="ArrowLeft") go(-1); };
    layer.addEventListener("click", e=>{
      const a = e.target.getAttribute && e.target.getAttribute("data-a");
      if(a==="next") go(1); else if(a==="back") go(-1); else if(a==="skip"||a==="done") close();
    });
    addEventListener("resize", place); addEventListener("scroll", place, true); document.addEventListener("keydown", onKey);
    draw();
  }

  /* ---------------- invite after a PDF signature (no account) — uses the shared result card in notify.js ---------------- */
  function afterSign(opts){
    opts = opts || {};
    try{ if(sessionStorage.getItem("sl_person_id")) return; }catch(_){}
    if(!w.Notify) return;
    w.Notify.show({
      tone:"success", title:"You're signed!", sub:"Your signature is saved on this requisition.",
      track:{done: Math.max(1, Math.min(opts.stepCount || 3, opts.signedSteps || 1)), labels: opts.stepCount===4 ? undefined : ['Manager','Procurement','Received']},
      html:(opts.nextHtml || "") + '<div style="text-align:center;font-size:15px;font-weight:800;color:#111827;margin-top:6px">Want to follow it all the way?</div>',
      tiles:[{icon:"track",label:"Track every step"},{icon:"form",label:"Raise requests in minutes"},{icon:"price",label:"Reuse past prices"}],
      primary:{label:"Create my free account", href:"login.html?signup=1&redirect=dashboard.html"},
      secondary:{label:"Not now"},
      small:"Company email + 4-digit PIN · takes 1 minute",
      hideKey:"sl_aftersign_hide"
    });
  }

  w.Tour = {start, afterSign, page, hasPage};
})(window);
