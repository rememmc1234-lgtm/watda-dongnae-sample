/* =========================================================
   왔따쪽갈비 동래직영점 — demo site interactions
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

  /* ---------- demo badge ---------- */
  const badge = $("#demoBadge");
  if (badge) {
    try {
      if (sessionStorage.getItem("watda-badge-closed") === "1") badge.classList.add("is-hidden");
    } catch (e) { /* ignore */ }
    $("#demoBadgeClose")?.addEventListener("click", () => {
      badge.classList.add("is-hidden");
      try { sessionStorage.setItem("watda-badge-closed", "1"); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- header ---------- */
  const header = $("#siteHeader");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile nav ---------- */
  const navToggle = $("#navToggle");
  const mobileNav = $("#mobileNav");
  const closeNav = () => {
    if (!mobileNav || mobileNav.hidden) return;
    mobileNav.hidden = true;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "메뉴 열기");
  };
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
    $$("a, [data-close-nav]", mobileNav).forEach((el) => el.addEventListener("click", closeNav));
    window.addEventListener("resize", () => { if (window.innerWidth > 960) closeNav(); });
  }

  /* ---------- toast ---------- */
  const toastEl = $("#toast");
  let toastTimer = null;
  function toast(message, ms) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastTimer = setTimeout(() => { toastEl.hidden = true; }, 320);
    }, ms || 2800);
  }

  /* ---------- scroll reveal ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- menu tabs ---------- */
  const tabsWrap = $(".tabs");
  const tabs = $$(".tab");
  const ink = $(".tab__ink");
  const groups = $$(".menu-group");
  const grid = $("#menuGrid");

  function moveInk(tab) {
    if (!ink || !tabsWrap || !tab) return;
    const wrapRect = tabsWrap.getBoundingClientRect();
    const rect = tab.getBoundingClientRect();
    ink.style.width = rect.width + "px";
    ink.style.transform = `translateX(${rect.left - wrapRect.left - 5}px)`;
  }

  function setFilter(cat) {
    let visible = 0;
    groups.forEach((g) => {
      const show = cat === "all" || g.dataset.cat === cat;
      g.hidden = !show;
      if (show) visible += 1;
    });
    grid.classList.toggle("is-single", visible === 1);
    const active = tabs.find((t) => t.dataset.filter === cat);
    tabs.forEach((t) => {
      const on = t === active;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
    });
    moveInk(active);
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setFilter(tab.dataset.filter));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      setFilter(next.dataset.filter);
    });
  });
  window.addEventListener("load", () => moveInk($(".tab.is-active")));
  window.addEventListener("resize", () => moveInk($(".tab.is-active")));

  /* ---------- coupon text ---------- */
  const couponGift = $("#couponGift");
  const couponGiftModal = $("#couponGiftModal");
  $$("[data-coupon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-coupon]").forEach((b) => b.classList.toggle("is-active", b === btn));
      const text = btn.dataset.coupon;
      if (couponGift) couponGift.textContent = text;
      if (couponGiftModal) couponGiftModal.textContent = text;
      toast("쿠폰 문구가 바뀌었습니다 · 저장 후 바로 반영됩니다", 2200);
    });
  });

  /* ---------- modal engine ---------- */
  let lastFocus = null;
  function openModal(id) {
    const modal = document.getElementById(id + "Modal");
    if (!modal) return;
    lastFocus = document.activeElement;
    closeNav();
    modal.hidden = false;
    document.body.classList.add("is-locked");
    const panel = modal.querySelector(".modal__panel");
    if (panel) panel.scrollTop = 0;
    const focusTarget = modal.querySelector("[data-autofocus]") || modal.querySelector(".modal__close");
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 40);
    if (id === "reserve") scrollActiveDateIntoView();
  }
  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (!$$(".modal:not([hidden])").length) document.body.classList.remove("is-locked");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
    if (modal.id === "reserveModal") resetReserveView();
  }

  function resetReserveView() {
    const f = $("#reserveForm");
    const d = $("#reserveDone");
    const panel = f && f.closest(".modal__panel");
    if (f) f.hidden = false;
    if (d) d.hidden = true;
    if (panel) panel.scrollTop = 0;
  }

  $$("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.open));
  });
  $$(".modal").forEach((modal) => {
    $$("[data-close]", modal).forEach((el) => el.addEventListener("click", () => closeModal(modal)));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = $$(".modal:not([hidden])").pop();
    if (open) closeModal(open);
    closeNav();
  });
  const couponCard = $("#couponCard");
  if (couponCard) {
    couponCard.addEventListener("click", () => openModal("coupon"));
    couponCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal("coupon"); }
    });
  }

  /* ---------- happy hour live state ---------- */
  function updateHappyHour() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const ongoing = mins >= 16 * 60 && mins <= 17 * 60 + 30;
    const dot = $("[data-happyhour-dot]");
    const heroText = $("[data-happyhour-text]");
    const status = $("[data-happyhour-status]");
    if (dot) {
      dot.classList.toggle("is-live", ongoing);
      dot.classList.toggle("is-off", !ongoing);
    }
    if (heroText) heroText.textContent = ongoing ? "지금 해피아워 진행 중" : "16:00–17:30 해피아워";
    if (status) {
      status.textContent = ongoing ? "지금 진행 중" : (mins < 16 * 60 ? "오늘 16:00 시작" : "내일 16:00 시작");
      status.classList.toggle("is-ongoing", ongoing);
    }
  }
  updateHappyHour();
  setInterval(updateHappyHour, 60000);

  /* ---------- reservation ---------- */
  const dateList = $("#dateList");
  const slotList = $("#slotList");
  const partyList = $("#partyList");
  const form = $("#reserveForm");
  const done = $("#reserveDone");
  const state = { date: null, time: null, party: 2 };

  function buildDates() {
    if (!dateList) return;
    const today = new Date();
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 14; i += 1) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "date";
      btn.dataset.date = d.toISOString().slice(0, 10);
      btn.dataset.label = `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.innerHTML =
        `<span class="date__day">${i === 0 ? "오늘" : i === 1 ? "내일" : WEEK[d.getDay()] + "요일"}</span>` +
        `<span class="date__num">${d.getDate()}</span>` +
        `<span class="date__mon">${d.getMonth() + 1}월</span>`;
      btn.addEventListener("click", () => selectDate(btn));
      frag.appendChild(btn);
    }
    dateList.appendChild(frag);
    selectDate(dateList.querySelector(".date"));
  }

  function selectDate(btn) {
    if (!btn) return;
    $$(".date", dateList).forEach((b) => {
      const on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-checked", String(on));
    });
    state.date = btn.dataset.date;
    state.dateLabel = btn.dataset.label;
    // 오늘을 고른 경우 지난 시간대 비활성화
    const todayStr = new Date().toISOString().slice(0, 10);
    const nowMins = new Date().getHours() * 60 + new Date().getMinutes();
    $$(".slot", slotList).forEach((s) => {
      const t = s.dataset.time.split(":");
      const slotMins = Number(t[0]) * 60 + Number(t[1]);
      const off = state.date === todayStr && slotMins <= nowMins + 30;
      s.classList.toggle("is-off", off);
      s.disabled = off;
      if (off && s.classList.contains("is-active")) {
        s.classList.remove("is-active");
        s.setAttribute("aria-checked", "false");
        state.time = null;
      }
    });
  }
  function scrollActiveDateIntoView() {
    const active = $(".date.is-active", dateList);
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "center" });
  }

  function buildSlots() {
    if (!slotList) return;
    const frag = document.createDocumentFragment();
    for (let m = 16 * 60; m <= 23 * 60 + 30; m += 30) {
      const h = String(Math.floor(m / 60)).padStart(2, "0");
      const mi = String(m % 60).padStart(2, "0");
      const label = `${h}:${mi}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot";
      btn.dataset.time = label;
      btn.textContent = label;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.addEventListener("click", () => selectSlot(btn));
      frag.appendChild(btn);
    }
    slotList.appendChild(frag);
    const defaultSlot = $('.slot[data-time="18:00"]', slotList) || $(".slot", slotList);
    selectSlot(defaultSlot);
  }

  function selectSlot(btn) {
    if (!btn || btn.disabled) return;
    $$(".slot", slotList).forEach((b) => {
      const on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-checked", String(on));
    });
    state.time = btn.dataset.time;
  }

  function buildParty() {
    if (!partyList) return;
    [2, 3, 4, 5, 6, 7, 8, 10].forEach((n) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "party";
      btn.dataset.party = String(n);
      btn.textContent = n >= 10 ? "10명 이상" : `${n}명`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.addEventListener("click", () => {
        $$(".party", partyList).forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-checked", String(on));
        });
        state.party = n;
      });
      partyList.appendChild(btn);
    });
    const first = partyList.querySelector(".party");
    first.click();
  }

  buildDates();
  buildSlots();
  buildParty();

  const phoneInput = $("#reservePhone");
  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      const digits = phoneInput.value.replace(/\D/g, "").slice(0, 11);
      let out = digits;
      if (digits.length > 3 && digits.length <= 7) out = `${digits.slice(0, 3)}-${digits.slice(3)}`;
      else if (digits.length > 7) out = `${digits.slice(0, 3)}-${digits.slice(3, digits.length - 4)}-${digits.slice(-4)}`;
      phoneInput.value = out;
    });
  }

  function fillSummary() {
    const name = ($("#reserveName")?.value || "").trim();
    const phone = ($("#reservePhone")?.value || "").trim();
    const note = ($("#reserveNote")?.value || "").trim();
    $("#sumDate").textContent = state.dateLabel || "-";
    $("#sumTime").textContent = state.time ? `${state.time}${Number(state.time.slice(0, 2)) < 18 ? " · 해피아워" : ""}` : "-";
    $("#sumParty").textContent = state.party >= 10 ? "10명 이상" : `${state.party}명`;
    $("#sumName").textContent = name || "미입력";
    $("#sumPhone").textContent = phone || "미입력";
    $("#sumNoteRow").hidden = !note;
    $("#sumNote").textContent = note;
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state.date || !state.time) {
        toast("날짜와 시간을 선택해 주세요");
        return;
      }
      const phone = ($("#reservePhone")?.value || "").replace(/\D/g, "");
      if (phone && phone.length < 9) {
        $("#reservePhone").classList.add("is-error");
        $("#reservePhone").focus();
        toast("연락처를 다시 확인해 주세요");
        return;
      }
      fillSummary();
      form.hidden = true;
      done.hidden = false;
      const panel = form.closest(".modal__panel");
      if (panel) panel.scrollTop = 0;
      done.scrollIntoView({ block: "nearest" });
    });
  }

  $("#reserveAgain")?.addEventListener("click", () => {
    done.hidden = true;
    form.hidden = false;
    $("#reserveName")?.focus();
  });

  /* ---------- demo actions ---------- */
  $$("[data-demo=call]").forEach((btn) => {
    btn.addEventListener("click", () => toast("시연 모드입니다. 실제 도입 시 매장 대표번호로 바로 연결됩니다.", 3200));
  });

  /* ---------- smooth anchor scroll with sticky offset ---------- */
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const headerH = header ? header.getBoundingClientRect().height : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH + 1;
    window.scrollTo({ top, behavior: "smooth" });
    history.replaceState(null, "", "#" + id);
  });
})();
