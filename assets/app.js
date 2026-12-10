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
  }
  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (!$$(".modal:not([hidden])").length) document.body.classList.remove("is-locked");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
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

  /* ---------- reservation: 네이버 예약으로 바로 연결 ---------- */
  /* 날짜·시간·인원은 네이버 예약(booking.naver.com)에서 고른다.
     이 페이지는 예약을 따로 받지 않으므로 이중 예약이 생기지 않는다.
     링크·전화번호는 index.html 의 예약 모달에서 관리한다. */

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
