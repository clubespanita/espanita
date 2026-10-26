const toggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector(".mobile-nav");
function setMenu(open) {
  toggle.classList.toggle("is-open", open);
  mobileNav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
  mobileNav.inert = !open;
  document.body.classList.toggle("menu-open", open);
}
toggle.addEventListener("click", () =>
  setMenu(toggle.getAttribute("aria-expanded") !== "true"),
);
mobileNav
  .querySelectorAll("a")
  .forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-header")) setMenu(false);
});
window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => {
  if (e.matches) setMenu(false);
});
// Animate feature items only when their strip enters the viewport.
// If IntersectionObserver is unavailable, the content remains visible.
(() => {
  const strip = document.querySelector(".hero-features");
  if (
    !strip ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  document.documentElement.classList.add("js-motion");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          strip.classList.add("is-visible");
          observer.unobserve(strip);
        }
      }
    },
    { threshold: 0.15 },
  );
  observer.observe(strip);
})();

// Seamless marquee: keep two identical, sufficiently wide halves.
(() => {
  const marquee = document.querySelector(".marquee");
  const track = marquee?.querySelector(".marquee-track");
  const first = track?.querySelector(".marquee-content");
  if (!marquee || !track || !first) return;

  const original = first.innerHTML;
  let resizeFrame = 0;
  function rebuildMarquee() {
    track.style.animation = "none";
    track.querySelectorAll(".marquee-content:not(:first-child)").forEach(el => el.remove());
    first.innerHTML = original;
    // One half must be at least viewport-wide to prevent blank intervals.
    let repeats = 0;
    while (first.getBoundingClientRect().width < marquee.clientWidth + 100 && repeats < 24) {
      first.insertAdjacentHTML("beforeend", original);
      repeats++;
    }
    const second = first.cloneNode(true);
    second.setAttribute("aria-hidden", "true");
    track.appendChild(second);
    track.style.animation = "";
  }
  rebuildMarquee();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(rebuildMarquee);
  }, { passive: true });
})();

// The route is drawn by actual scroll progress, on desktop AND mobile.
// Each step reveals as it reaches the viewport. Reduced-motion users see all.
(() => {
  document.querySelectorAll('.course-steps').forEach(section => {
  const route = section.querySelector('.steps-route');
  const items = [...section.querySelectorAll('.step-item')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!route || reduced.matches || !('IntersectionObserver' in window)) {
    section.querySelectorAll('.steps-line-progress').forEach(path => { path.style.strokeDashoffset = '0'; });
    return;
  }

  document.documentElement.classList.add('js-steps-motion');
  section.classList.add('is-visible');
  // Disable previous fixed-duration animations; progress follows the finger.
  const paths = [...section.querySelectorAll('.steps-line-progress')];
  paths.forEach(path => {
    path.style.animation = 'none';
    path.style.strokeDasharray = '100 100';
    path.style.strokeDashoffset = '100';
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-step-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.28 });
  items.forEach(item => observer.observe(item));

  let scheduled = false;
  function draw() {
    scheduled = false;
    const rect = route.getBoundingClientRect();
    const start = window.innerHeight * .78;
    const end = window.innerHeight * .24;
    const total = rect.height + start - end;
    const fraction = Math.max(0, Math.min(1, (start - rect.top) / total));
    const offset = (100 * (1 - fraction)).toFixed(2);
    paths.forEach(path => { path.style.strokeDashoffset = offset; });
  }
  function scheduleDraw() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(draw);
    }
  }
  window.addEventListener('scroll', scheduleDraw, { passive: true });
  window.addEventListener('resize', scheduleDraw, { passive: true });
  draw();
  });
})();


// One accessible video modal for the cat/phone and the platform CTA.
(() => {
  const modal = document.getElementById('platform-video-modal');
  const slot = document.getElementById('platform-modal-video');
  if (!modal || !slot) return;
  let previousFocus = null;
  const closeButton = modal.querySelector('.platform-modal-close');

  function openVideo(event) {
    event.preventDefault();
    previousFocus = document.activeElement;
    modal.inert = false;
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('is-open');
    document.body.classList.add('platform-modal-open');
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/A4uflRzaWtY?autoplay=1&playsinline=1&rel=0';
    frame.title = 'Відео про платформу Espanita';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    slot.replaceChildren(frame);
    closeButton.focus();
  }
  function closeVideo() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modal.inert = true;
    slot.replaceChildren(); // Stop playback on close.
    document.body.classList.remove('platform-modal-open');
    previousFocus?.focus?.();
  }
  document.querySelectorAll('[data-platform-play]').forEach(el => el.addEventListener('click', openVideo));
  modal.querySelectorAll('[data-platform-close]').forEach(el => el.addEventListener('click', closeVideo));
  document.addEventListener('keydown', event => {
    if (!modal.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeVideo();
    if (event.key === 'Tab') {
      const focusables = [...modal.querySelectorAll('button:not([disabled]), a[href]')];
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
})();

// Espanita pricing: accessible tabs, independent of other site interactions.
(() => {
  const root = document.querySelector('.es-pricing');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[data-es-tab]')];
  const activate = (tab, focus = false) => {
    tabs.forEach(button => {
      const selected = button === tab;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      const panel = root.querySelector('#es-panel-' + button.dataset.esTab);
      if (panel) panel.hidden = !selected;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(tabs[next], true);
    });
  });
})();

// Reviews carousel: 3 phones on desktop, 1 on mobile; accessible buttons and keyboard.
(() => {
  const carousel = document.querySelector('.reviews-carousel');
  if (!carousel) return;
  const slides = [...carousel.querySelectorAll('[data-review-item]')];
  const prev = carousel.querySelector('.reviews-prev');
  const next = carousel.querySelector('.reviews-next');
  const counter = carousel.querySelector('#reviews-current');
  const mobile = window.matchMedia('(max-width: 760px)');
  let index = 0;
  function render() {
    if (mobile.matches) {
      index = ((index % slides.length) + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        // Wrap the neighbors so all three phones are visible even on the first review.
        const distance = (i - index + slides.length) % slides.length;
        const position = distance === slides.length - 1 ? -1 : distance;
        slide.hidden = Math.abs(position) > 1;
        slide.classList.toggle('is-review-active', position === 0);
        slide.classList.toggle('is-review-prev', position === -1);
        slide.classList.toggle('is-review-next', position === 1);
        slide.setAttribute('aria-hidden', String(position !== 0));
        slide.inert = position !== 0;
      });
    } else {
      const count = 3;
      const maxStart = Math.max(0, slides.length - count);
      index = Math.max(0, Math.min(index, maxStart));
      slides.forEach((slide, i) => {
        slide.hidden = i < index || i >= index + count;
        slide.classList.remove('is-review-active', 'is-review-prev', 'is-review-next');
        slide.removeAttribute('aria-hidden');
        slide.inert = false;
      });
    }
    counter.textContent = String(index + 1).padStart(2, '0');
    prev.disabled = !mobile.matches && index === 0;
    next.disabled = !mobile.matches && index === Math.max(0, slides.length - 3);
  }
  prev.addEventListener('click', () => { index--; render(); });
  next.addEventListener('click', () => { index++; render(); });
  carousel.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' && !prev.disabled) { event.preventDefault(); prev.click(); }
    if (event.key === 'ArrowRight' && !next.disabled) { event.preventDefault(); next.click(); }
  });
  mobile.addEventListener('change', render);
  render();
  const reveal = document.querySelectorAll('.reviews-section [data-review-reveal]');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-motion');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: .12 });
  reveal.forEach(element => observer.observe(element));
})();



// Callback configuration. Never publish a real Telegram token in public frontend code.
// For production, set endpoint to your own serverless handler that sends to Telegram.
const CALLBACK_CONFIG = {
  endpoint: "", // e.g. "https://your-domain.com/api/contact"
  telegramBotToken: "", // insecure in browser; development-only fallback
  telegramChatId: ""    // numeric chat ID, NOT bot username
};
(() => {
  const modal = document.getElementById("callback-modal");
  const form = document.getElementById("callback-form");
  if (!modal || !form) return;
  const status = document.getElementById("callback-status");
  const submit = form.querySelector('[type="submit"]');
  let lastFocus;
  const close = () => {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    modal.inert = true;
    document.body.classList.remove("callback-modal-open");
    lastFocus?.focus?.();
  };
  const open = event => {
    event.preventDefault();
    lastFocus = document.activeElement;
    status.textContent = "";
    modal.inert = false;
    modal.setAttribute("aria-hidden", "false");
    modal.classList.add("is-open");
    document.body.classList.add("callback-modal-open");
    document.getElementById("callback-name").focus();
  };
  document.querySelectorAll("[data-callback-open]").forEach(el => el.addEventListener("click", open));
  modal.querySelectorAll("[data-callback-close]").forEach(el => el.addEventListener("click", close));
  document.addEventListener("keydown", e => {
    if (!modal.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") {
      const focusables = [...modal.querySelectorAll('button:not(:disabled),input:not(:disabled)')];
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    if (!name || !/^[+()\d\s-]{7,25}$/.test(phone)) {
      status.textContent = "Перевірте ім’я та номер телефону.";
      return;
    }
    submit.disabled = true;
    status.textContent = "Надсилаємо...";
    try {
      let url, body, headers = {"Content-Type": "application/json"};
      if (CALLBACK_CONFIG.endpoint) {
        url = CALLBACK_CONFIG.endpoint;
        body = JSON.stringify({name, phone, source: "Espanita website"});
      } else if (CALLBACK_CONFIG.telegramBotToken && CALLBACK_CONFIG.telegramChatId) {
        url = `https://api.telegram.org/bot${CALLBACK_CONFIG.telegramBotToken}/sendMessage`;
        body = JSON.stringify({chat_id: CALLBACK_CONFIG.telegramChatId, text: `📞 Нова заявка Espanita\nІм’я: ${name}\nТелефон: ${phone}`});
      } else {
        throw new Error("not_configured");
      }
      const response = await fetch(url, {method:"POST",headers,body});
      if (!response.ok) throw new Error("request_failed");
      const data = await response.json().catch(() => ({}));
      if (data.ok === false) throw new Error("telegram_failed");
      status.textContent = "Дякуємо! Заявку надіслано. Скоро зв’яжемося з вами.";
      form.reset();
    } catch (error) {
      status.textContent = error.message === "not_configured"
        ? "Форма ще не підключена до Telegram. Налаштуйте відправлення в app.js."
        : "Не вдалося надіслати. Спробуйте пізніше.";
    } finally { submit.disabled = false; }
  });
})();

// Footer copyright year
(() => { const year = document.getElementById("es-footer-year"); if (year) year.textContent = String(new Date().getFullYear()); })();
