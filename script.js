/* =========================================================
   Aayurvira Wellness — script.js (vanilla ES6+, no libraries)
   ========================================================= */

/* ================== CONFIGURATION — EDIT HERE ==================
   Paste your deployed Google Apps Script Web App URL below.
   Both forms post to this one URL:
   - the page enquiry form  -> "Enquiries" sheet
   - the NeuroVira "Order करें" pop-up (formType: "order") -> "Order Enquiries" sheet
================================================================= */
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzKsK5pEoFCprLQenLNcgje2n_BDRSqhbtW62XtVZyteq9wABaxcXgEA3PcMgw9VzC0/exec";

/* ================== Helpers ================== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const isConfiguredUrl = () => /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(GOOGLE_SCRIPT_URL.trim());
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.documentElement.classList.remove("no-js");

/* ================== Images & labelled placeholders ==================
   Each <img data-src> is loaded; if the file isn't there yet, the frame
   shows a labelled placeholder naming the exact file that's needed.     */
function initImages() {
  const phIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/></svg>';

  $$("figure.media").forEach((fig) => {
    const img = $("img", fig);
    if (!img) return;
    const showPlaceholder = () => {
      fig.classList.remove("is-loaded");
      fig.classList.add("is-missing");
      if (!$(".media__ph", fig)) {
        const ph = document.createElement("div");
        ph.className = "media__ph";
        ph.innerHTML = `${phIcon}<strong>फ़ोटो चाहिए: ${fig.dataset.label || "फ़ोटो"}</strong>` +
          `<code>${fig.dataset.file || ""}</code>` +
          (fig.dataset.hint ? `<span>${fig.dataset.hint}</span>` : "");
        fig.appendChild(ph);
      }
    };
    img.addEventListener("load", () => { fig.classList.add("is-loaded"); fig.classList.remove("is-missing"); });
    img.addEventListener("error", showPlaceholder);
    if (img.dataset.src) img.src = img.dataset.src; else showPlaceholder();
  });

  // Logos: show the real logo only if the file exists; otherwise keep the text wordmark.
  $$(".brand").forEach((brand) => {
    const logo = $(".brand__logo", brand);
    if (!logo || !logo.dataset.src) return;
    logo.addEventListener("load", () => brand.classList.add("has-logo"));
    logo.addEventListener("error", () => logo.remove());
    logo.src = logo.dataset.src;
  });
}

/* ================== Navigation ================== */
function initNav() {
  const header = $(".header");
  const toggle = $(".nav-toggle");
  const nav = $("#site-nav");

  const setOpen = (open) => {
    if (open) document.documentElement.style.setProperty("--nav-top", `${header.getBoundingClientRect().bottom}px`);
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "मेनू बंद करें" : "मेनू खोलें");
    document.body.classList.toggle("nav-open", open);
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); } });
  window.addEventListener("resize", () => { if (window.innerWidth > 900 && nav.classList.contains("is-open")) setOpen(false); });

  // Smooth scroll for in-page links (CSS scroll-behavior handles most; this closes the menu and fixes focus)
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href");
    if (id === "#" || id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    setOpen(false);
    target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", id === "#home" ? location.pathname + location.search : id);
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  // Header shadow on scroll
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Active link highlighting
  const links = $$(".nav__link");
  const sections = links.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => io.observe(s));
  }
}

/* ================== FAQ accordion ================== */
function initAccordion() {
  $$(".acc__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      // One open at a time
      $$(".acc__btn").forEach((other) => {
        if (other !== btn) {
          other.setAttribute("aria-expanded", "false");
          $("#" + other.getAttribute("aria-controls")).hidden = true;
          other.closest(".acc").classList.remove("is-open");
        }
      });
      btn.setAttribute("aria-expanded", String(!open));
      $("#" + btn.getAttribute("aria-controls")).hidden = open;
      btn.closest(".acc").classList.toggle("is-open", !open);
    });
  });
}

/* ================== Scroll reveal ================== */
function initReveal() {
  const items = $$(".reveal");
  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach((el, i) => {
    // small stagger for siblings in grids
    const idx = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.transitionDelay = `${Math.min(idx, 4) * 70}ms`;
    io.observe(el);
  });
}

/* ================== Back to top ================== */
function initFloating() {
  const toTop = $("#to-top");
  const update = () => toTop.classList.toggle("is-visible", window.scrollY > 600);
  window.addEventListener("scroll", update, { passive: true });
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    $(".brand").focus({ preventScroll: true });
  });
  update();
}

/* ================== Policy dialogs ================== */
function initDialogs() {
  $$("[data-dialog]").forEach((btn) => {
    const dlg = document.getElementById(btn.dataset.dialog);
    if (!dlg) return;
    btn.addEventListener("click", () => {
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    });
  });
  $$("dialog").forEach((dlg) => {
    $$("[data-close]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close ? dlg.close() : dlg.removeAttribute("open")));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // click backdrop
  });
}

/* ================== Customer enquiry form (Full name + Mobile number) ================== */
function initEnquiryForm() {
  const form = $("#order-form");
  const f = { name: $("#f-name"), mobile: $("#f-mobile"), hp: $("#f-website") };
  const submitBtn = $("#submit-btn");
  const status = $("#form-status");
  const loadedAt = Date.now();
  let submitting = false;
  let lastSubmittedKey = null; // blocks re-sending identical details after success

  const rules = {
    name: () => (f.name.value.trim().length >= 2 && /^[\p{L}\p{M} .'-]+$/u.test(f.name.value.trim())) || "कृपया अपना पूरा नाम लिखें (सिर्फ़ अक्षर)।",
    mobile: () => /^[6-9]\d{9}$/.test(f.mobile.value) || "6, 7, 8 या 9 से शुरू होने वाला सही 10 अंकों का भारतीय मोबाइल नंबर लिखें।",
  };

  function setError(key, msg) {
    const input = f[key];
    input.closest(".field").classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", `e-${key}`);
    $(`#e-${key}`).textContent = msg;
  }
  function clearError(key) {
    const input = f[key];
    input.closest(".field").classList.remove("has-error");
    input.removeAttribute("aria-invalid");
    $(`#e-${key}`).textContent = "";
  }
  function validate(key) {
    const res = rules[key]();
    if (res === true) { clearError(key); return true; }
    setError(key, res); return false;
  }

  // Mobile: keep digits only; accept pasted "+91 98765 43210" or "098765 43210"
  f.mobile.addEventListener("input", () => {
    let v = f.mobile.value.replace(/\D/g, "");
    if (v.length > 10 && v.startsWith("91")) v = v.slice(2);
    if (v.length > 10 && v.startsWith("0")) v = v.slice(1);
    f.mobile.value = v.slice(0, 10);
  });

  Object.keys(rules).forEach((key) => {
    const el = f[key];
    el.addEventListener("blur", () => { if (el.value !== "") validate(key); });
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("has-error")) validate(key); });
  });

  function showStatus(type, title, html) {
    status.hidden = false;
    status.className = `form-status field--full is-${type}`;
    status.innerHTML = `<h3>${title}</h3>${html}`;
    status.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
  }

  function setLoading(on) {
    submitting = on;
    submitBtn.disabled = on;
    submitBtn.classList.toggle("is-loading", on);
    submitBtn.setAttribute("aria-busy", String(on));
    $(".btn__label", submitBtn).textContent = on ? "भेजा जा रहा है…" : "जमा करें";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitting) return; // duplicate-click guard

    const results = Object.keys(rules).map((k) => validate(k));
    if (results.includes(false)) {
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      showStatus("error", "कृपया हाइलाइट किए गए फ़ील्ड जाँचें", "<p>कुछ जानकारी अधूरी या गलत है।</p>");
      return;
    }
    if (!isConfiguredUrl()) {
      showStatus("error", "फ़ॉर्म अभी जुड़ा नहीं है", "<p>फ़ॉर्म भेजने की सुविधा अभी चालू नहीं हुई है (साइट मालिक: <code>script.js</code> में अपना Apps Script Web App URL डालें)। आपकी जानकारी फ़ॉर्म में ही है।</p>");
      return;
    }

    const payload = {
      name: f.name.value.trim(),
      mobile: f.mobile.value,
      website: f.hp.value,                 // honeypot — must stay empty
      elapsedMs: Date.now() - loadedAt,    // time on page (basic bot check)
    };

    const key = JSON.stringify([payload.name.toLowerCase(), payload.mobile]);
    if (key === lastSubmittedKey) {
      showStatus("error", "पहले ही मिल चुका है", "<p>यह जानकारी हमें पहले ही मिल चुकी है। हमारी टीम आपसे संपर्क करेगी।</p>");
      return;
    }

    setLoading(true);
    status.hidden = true;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
      // text/plain avoids a CORS preflight, which Apps Script cannot answer.
      const res = await fetch(GOOGLE_SCRIPT_URL.trim(), {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: controller.signal,
        redirect: "follow",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data && data.success) {
        lastSubmittedKey = key;
        welcomeStore.markSubmitted();
        showStatus("success", "धन्यवाद — आपकी जानकारी हमें मिल गई है!", "<p>हमारी टीम जल्द ही आपसे संपर्क करेगी।</p>");
        form.reset();
      } else {
        showStatus("error", "आपकी जानकारी जमा नहीं हो सकी",
          `<p>${escapeHtml(serverMessageHi(data && data.message))} आपकी जानकारी फ़ॉर्म में ही है — कृपया उसे जाँचकर फिर से कोशिश करें।</p>`);
      }
    } catch (err) {
      const msg = err.name === "AbortError" ? "अनुरोध का समय खत्म हो गया।" : "हमारे सर्वर से संपर्क नहीं हो सका।";
      showStatus("error", "कनेक्शन में समस्या",
        `<p>${msg} कृपया अपना इंटरनेट कनेक्शन जाँचें और फिर से कोशिश करें। आपकी जानकारी फ़ॉर्म में सुरक्षित है।</p>`);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  });
}

/* ================== Welcome pop-up frequency ==================
   - New visitor: the order pop-up opens automatically in "welcome" mode.
   - Closed without sending: not shown again for this browser tab session (sessionStorage).
   - Sent successfully (pop-up or page form): never shown again on this browser (localStorage).
   Clearing browser storage shows it again. If storage is blocked, it shows once per page load. */
const welcomeStore = (() => {
  const DONE = "aayurvira_enquiry_submitted";
  const SKIP = "aayurvira_welcome_closed";
  const get = (store, k) => { try { return window[store].getItem(k); } catch (e) { return null; } };
  const set = (store, k, v) => { try { window[store].setItem(k, v); } catch (e) { /* storage blocked */ } };
  let closedThisPage = false;
  return {
    shouldShow: () => !closedThisPage && !get("localStorage", DONE) && !get("sessionStorage", SKIP),
    dismissForSession: () => { closedThisPage = true; set("sessionStorage", SKIP, "1"); },
    markSubmitted: () => { closedThisPage = true; set("localStorage", DONE, new Date().toISOString()); },
  };
})();

/* ================== NeuroVira order enquiry pop-up ==================
   Opened by any [data-order-open] button. Sends name + mobile
   with formType "order". Product name, status and timestamp are set by Code.gs,
   never by the browser. Success is shown only after the sheet confirms the save. */
function initOrderEnquiry() {
  const dlg = $("#order-dialog");
  const form = $("#od-form");
  if (!dlg || !form) return;
  const view = $("#od-view");
  const success = $("#od-success");
  const status = $("#od-status");
  const submitBtn = $("#od-submit");
  const f = { name: $("#od-name"), mobile: $("#od-mobile"), hp: $("#od-website") };
  let openedAt = Date.now();
  let submitting = false;
  let mode = "order";       // "order" (opened by a button) or "welcome" (opened automatically)
  let submittedNow = false; // true once the sheet confirmed a save during this opening
  const welcome = $("#od-welcome");
  const head = $("#od-head");
  const successText = $("#od-success-text");
  // Welcome header logo: shown only if the logo file exists; otherwise the text wordmark stays
  const wLogo = $(".od-welcome__logo");
  if (wLogo && wLogo.dataset.src) {
    wLogo.addEventListener("load", () => wLogo.parentElement.classList.add("has-logo"), { once: true });
    wLogo.src = wLogo.dataset.src;
  }
  const LABELS = { order: "ऑर्डर पूछताछ भेजें", welcome: "अपनी जानकारी भेजें" };
  const SUCCESS = {
    order: "आपकी NeuroVira Syrup + Powder की ऑर्डर पूछताछ सफलतापूर्वक प्राप्त हो गई है। हमारी टीम आपसे संपर्क करेगी।",
    welcome: "आपकी जानकारी सफलतापूर्वक प्राप्त हो गई है। हमारी टीम जल्द ही आपसे संपर्क करेगी।",
  };

  const rules = {
    name: () => (f.name.value.trim().length >= 2 && /^[\p{L}\p{M} .'-]+$/u.test(f.name.value.trim())) || "कृपया अपना पूरा नाम लिखें (सिर्फ़ अक्षर)।",
    mobile: () => /^[6-9]\d{9}$/.test(f.mobile.value) || "6, 7, 8 या 9 से शुरू होने वाला सही 10 अंकों का भारतीय मोबाइल नंबर लिखें।",
  };

  function check(key) {
    const res = rules[key]();
    const ok = res === true;
    const input = f[key];
    input.closest(".field").classList.toggle("has-error", !ok);
    $(`#e-od-${key}`).textContent = ok ? "" : res;
    if (ok) { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
    else { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", `e-od-${key}`); }
    return ok;
  }

  // Mobile: digits only; accept pasted "+91 98765 43210" or "098765 43210"
  f.mobile.addEventListener("input", () => {
    let v = f.mobile.value.replace(/\D/g, "");
    if (v.length > 10 && v.startsWith("91")) v = v.slice(2);
    if (v.length > 10 && v.startsWith("0")) v = v.slice(1);
    f.mobile.value = v.slice(0, 10);
  });
  ["name", "mobile"].forEach((key) => {
    f[key].addEventListener("blur", () => { if (f[key].value !== "") check(key); });
    f[key].addEventListener("input", () => { if (f[key].closest(".field").classList.contains("has-error")) check(key); });
  });

  function showStatus(title, html) {
    status.hidden = false;
    status.className = "form-status is-error";
    status.innerHTML = `<h3>${title}</h3>${html}`;
    status.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
  }
  function setLoading(on) {
    submitting = on;
    submitBtn.disabled = on;
    submitBtn.classList.toggle("is-loading", on);
    submitBtn.setAttribute("aria-busy", String(on));
    $(".btn__label", submitBtn).textContent = on ? "भेजा जा रहा है…" : LABELS[mode];
  }

  function openForm(asMode) {
    if (dlg.open) return;
    mode = asMode === "welcome" ? "welcome" : "order";
    const isWelcome = mode === "welcome";
    welcome.hidden = !isWelcome;
    head.hidden = isWelcome;
    dlg.setAttribute("aria-labelledby", isWelcome ? "od-welcome-title" : "od-title");
    $(".btn__label", submitBtn).textContent = LABELS[mode];
    successText.textContent = SUCCESS[mode];
    view.hidden = false;
    success.hidden = true;
    status.hidden = true;
    submittedNow = false;
    openedAt = Date.now();
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    document.documentElement.classList.add("is-modal-open"); // stop the page scrolling behind
    // Focus the first field on desktop; on touch screens wait for a tap so the keyboard does not cover the welcome text
    if (!isWelcome || !window.matchMedia("(pointer: coarse)").matches) f.name.focus();
  }
  $$("[data-order-open]").forEach((btn) => btn.addEventListener("click", () => openForm("order")));

  // Phones: when the on-screen keyboard opens, keep the focused field visible inside the pop-up
  form.addEventListener("focusin", (e) => {
    if (!e.target.matches("input, textarea") || !window.matchMedia("(max-width: 640px)").matches) return;
    setTimeout(() => e.target.scrollIntoView({ block: "center", behavior: "auto" }), 300);
  });

  dlg.addEventListener("close", () => {
    document.documentElement.classList.remove("is-modal-open");
    // Closed the automatic welcome form without sending it: do not show it again in this browsing session
    if (mode === "welcome" && !submittedNow) welcomeStore.dismissForSession();
  });

  // Automatic welcome pop-up for new visitors
  if (welcomeStore.shouldShow()) {
    const show = () => setTimeout(() => {
      if (!welcomeStore.shouldShow() || document.querySelector("dialog[open]")) return;
      openForm("welcome");
    }, 1200);
    if (document.readyState === "complete") show(); else window.addEventListener("load", show, { once: true });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitting) return; // repeated-click guard

    const results = Object.keys(rules).map(check);
    if (results.includes(false)) {
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      showStatus("कृपया हाइलाइट किए गए फ़ील्ड जाँचें", "<p>कुछ जानकारी अधूरी या गलत है।</p>");
      return;
    }
    if (!isConfiguredUrl()) {
      showStatus("फ़ॉर्म अभी जुड़ा नहीं है", "<p>ऑर्डर पूछताछ भेजने की सुविधा अभी चालू नहीं हुई है (साइट मालिक: <code>script.js</code> में अपना Apps Script Web App URL डालें)। आपकी जानकारी फ़ॉर्म में ही है।</p>");
      return;
    }

    const payload = {
      formType: "order",
      name: f.name.value.trim(),
      mobile: f.mobile.value,
      website: f.hp.value,                // honeypot — must stay empty
      elapsedMs: Date.now() - openedAt,   // time since the pop-up opened (basic bot check)
    };

    setLoading(true);
    status.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch(GOOGLE_SCRIPT_URL.trim(), {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // avoids a CORS preflight
        body: JSON.stringify(payload),
        signal: controller.signal,
        redirect: "follow",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data && data.success) {
        submittedNow = true;
        welcomeStore.markSubmitted(); // never show the automatic welcome form to this visitor again
        form.reset();
        Object.keys(rules).forEach((k) => { f[k].closest(".field").classList.remove("has-error"); $(`#e-od-${k}`).textContent = ""; });
        view.hidden = true;
        success.hidden = false;
        success.focus();
      } else {
        showStatus("आपकी ऑर्डर पूछताछ नहीं भेजी जा सकी",
          `<p>${escapeHtml(serverMessageHi(data && data.message))} आपकी जानकारी फ़ॉर्म में ही है — कृपया उसे जाँचकर फिर से कोशिश करें।</p>`);
      }
    } catch (err) {
      const msg = err.name === "AbortError" ? "अनुरोध का समय खत्म हो गया।" : "हमारे सर्वर से संपर्क नहीं हो सका।";
      showStatus("कनेक्शन में समस्या", `<p>${msg} कृपया अपना इंटरनेट कनेक्शन जाँचें और फिर से कोशिश करें। आपकी जानकारी फ़ॉर्म में सुरक्षित है।</p>`);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  });
}

/* Mobile sticky "Order करें" bar: shown after the hero, hidden while the
   order CTA band, the page enquiry form or the footer is on screen. */
function initOrderBar() {
  const bar = $("#order-bar");
  const hero = $("#home");
  if (!bar || !hero) return;
  document.body.classList.add("has-order-bar");
  const avoid = ["#order-cta", "#order", ".footer"].map((sel) => $(sel)).filter(Boolean);
  let ticking = false;
  const update = () => {
    ticking = false;
    const pastHero = hero.getBoundingClientRect().bottom < 0;
    const vh = window.innerHeight;
    const overlapping = avoid.some((el) => { const r = el.getBoundingClientRect(); return r.top < vh && r.bottom > 0; });
    bar.classList.toggle("is-visible", pastHero && !overlapping);
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* ================== Six-step awareness journey ==================
   Milestone checker: a parent's tick-list only. It counts taps and nothing
   else — no score, risk level or diagnosis is ever derived from it.        */
function initMilestones() {
  const grid = $("#mile-grid");
  if (!grid) return;
  const cards = $$(".mile", grid);
  const count = $("#mile-count");
  const update = () => { count.textContent = cards.filter((c) => c.getAttribute("aria-pressed") === "true").length; };
  cards.forEach((card) => card.addEventListener("click", () => {
    card.setAttribute("aria-pressed", card.getAttribute("aria-pressed") === "true" ? "false" : "true");
    update();
  }));
  $("#mile-reset").addEventListener("click", () => {
    cards.forEach((c) => c.setAttribute("aria-pressed", "false"));
    update();
  });
  update();
}

/* Step bar: highlight the step on screen and keep it visible in the scrolling bar. */
function initStepNav() {
  const links = $$(".stepnav__link");
  if (!links.length) return;
  const list = $(".stepnav__list");
  const sections = links.map((a) => document.getElementById(a.dataset.step)).filter(Boolean);
  let current = null;
  const setActive = (id) => {
    if (id === current) return;
    current = id;
    links.forEach((a) => {
      const on = a.dataset.step === id;
      a.classList.toggle("is-active", on);
      if (on) {
        a.setAttribute("aria-current", "step");
        const left = a.offsetLeft - (list.clientWidth - a.offsetWidth) / 2;
        list.scrollTo({ left: Math.max(0, left), behavior: prefersReducedMotion ? "auto" : "smooth" });
      } else {
        a.removeAttribute("aria-current");
      }
    });
  };
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = window.innerHeight * 0.35; // the step crossing 35% of the screen is "current"
    let id = sections[0].id;
    sections.forEach((sec) => { if (sec.getBoundingClientRect().top <= line) id = sec.id; });
    setActive(id);
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* Hindi text for the messages the Apps Script backend sends (Code.gs replies in English). */
const SERVER_MESSAGES_HI = {
  "Empty request.": "अनुरोध खाली था।",
  "Request too large.": "अनुरोध बहुत बड़ा है।",
  "Invalid request format.": "अनुरोध का फ़ॉर्मैट सही नहीं है।",
  "Submission could not be processed.": "फ़ॉर्म प्रोसेस नहीं हो सका।",
  "Please take a moment to review your details and try again.": "कृपया अपनी जानकारी एक बार जाँचें और फिर से कोशिश करें।",
  "Too many enquiries from this number. Please try again later.": "इस नंबर से बहुत ज़्यादा पूछताछ हो चुकी है। कृपया कुछ देर बाद फिर से कोशिश करें।",
  "Server busy. Please try again in a minute.": "सर्वर व्यस्त है। कृपया एक मिनट बाद फिर से कोशिश करें।",
  "Server busy. Please try again in a moment.": "सर्वर व्यस्त है। कृपया थोड़ी देर बाद फिर से कोशिश करें।",
  "Server error. Please try again.": "सर्वर में गड़बड़ी हुई। कृपया फिर से कोशिश करें।",
  "Please enter your full name.": "कृपया अपना पूरा नाम लिखें।",
  "Please enter a valid 10-digit Indian mobile number.": "कृपया सही 10 अंकों का भारतीय मोबाइल नंबर लिखें।",
  "Please enter your complete address.": "कृपया अपना पूरा पता लिखें।",
  "Consent is required.": "ऑर्डर पूछताछ भेजने के लिए आपकी सहमति ज़रूरी है।",
};
const serverMessageHi = (m) => SERVER_MESSAGES_HI[m] || "कुछ गड़बड़ हो गई।";

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ================== Product View: switch products + enlarge photo ================== */
function initProductView() {
  const stage = $("#pv-stage");
  const main = $("#pv-main");
  if (!stage || !main) return;
  const name = $("#pv-name");
  const size = $("#pv-size");
  const thumbs = $$(".pv__thumb");

  thumbs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("is-active")) return;
      thumbs.forEach((t) => { t.classList.remove("is-active"); t.setAttribute("aria-pressed", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      stage.classList.add("is-swapping");
      setTimeout(() => {
        main.src = btn.dataset.src;
        main.width = btn.dataset.w;
        main.height = btn.dataset.h;
        main.alt = btn.dataset.alt;
        name.textContent = btn.dataset.name;
        size.textContent = btn.dataset.size;
        stage.classList.remove("is-swapping");
      }, 200);
    });
  });

  const box = $("#lightbox");
  if (!box || typeof box.showModal !== "function") return;
  const img = $(".lightbox__img", box);
  const cap = $(".lightbox__cap", box);
  stage.addEventListener("click", () => {
    img.src = main.currentSrc || main.src;
    img.alt = main.alt;
    cap.textContent = main.alt;
    box.showModal();
  });
  $("[data-close]", box).addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
}

/* ================== Init ================== */
document.addEventListener("DOMContentLoaded", () => {
  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
  initImages();
  initNav();
  initAccordion();
  initReveal();
  initFloating();
  initDialogs();
  initProductView();
  initEnquiryForm();
  initOrderEnquiry();
  initOrderBar();
  initMilestones();
  initStepNav();
});


/* ============ Step 06 statistics count-up (2026-12-25) ============
   Runs only for verified, visible stat cards. Final text is already in the HTML,
   so the number is correct even without JavaScript or with reduced motion. */
(() => {
  const nums = [...document.querySelectorAll('.stat-card[data-verified="true"] .stat-card__num[data-count-to]')]
    .filter((el) => !el.closest("[hidden]"));
  if (!nums.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const fmt = (n) => n.toLocaleString("en-IN");
  const run = (el) => {
    const to = Number(el.dataset.countTo);
    const from = Number(el.dataset.countFrom || 0);
    const finalText = el.textContent;
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      const v = Math.round(e * to);
      el.textContent = el.hasAttribute("data-range") ? from + "–" + Math.max(from, v) : fmt(v) + (el.dataset.suffix || "");
      if (p < 1) requestAnimationFrame(tick); else el.textContent = finalText;
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach((en) => { if (en.isIntersecting) { run(en.target); obs.unobserve(en.target); } });
  }, { threshold: 0.6 });
  nums.forEach((el) => io.observe(el));
})();


/* ============ Family videos: only one plays at a time (2026-12-25) ============ */
(() => {
  const vids = [...document.querySelectorAll(".video-card__video")];
  vids.forEach((v) => v.addEventListener("play", () => {
    vids.forEach((o) => { if (o !== v && !o.paused) o.pause(); });
  }));
})();
