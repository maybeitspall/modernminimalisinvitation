/* ==========================================================================
   Aurelia & Bima — Undangan Pernikahan
   Vanilla JS: guest name, countdown, reveal, header state, mobile menu,
               copy bank number, RSVP
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    countdownTarget: '2026-09-19T09:00:00+07:00',
    defaultGuest: 'Nadira Kusuma',
    storageKeys: {
      rsvp: 'ab-rsvp-submission'
    }
  };

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  /* ------------------------------------------------------------------------
     Guest name from URL (?to=Nama+Tamu)
     ---------------------------------------------------------------------- */
  function getGuestName() {
    try {
      var name = (new URLSearchParams(window.location.search).get('to') || '').trim();
      if (name) return name;
    } catch (err) { /* ignore */ }
    return CONFIG.defaultGuest;
  }

  function applyGuestName() {
    var name = getGuestName();
    var heroGuest = $('#guest-name-hero');
    var input = $('#guest-input');

    if (heroGuest) heroGuest.textContent = name;
    if (input && !input.value) input.value = name;
  }

  /* ------------------------------------------------------------------------
     Countdown
     ---------------------------------------------------------------------- */
  function startCountdown() {
    var target = new Date(CONFIG.countdownTarget).getTime();
    var countdown = $('#countdown');
    var note = $('#countdown-note');
    var els = {
      days: $('#cd-days'),
      hours: $('#cd-hours'),
      mins: $('#cd-mins'),
      secs: $('#cd-secs')
    };
    if (!countdown || !els.days || isNaN(target)) return;

    function render() {
      var diff = target - Date.now();
      if (diff <= 0) {
        countdown.hidden = true;
        if (note) note.hidden = false;
        return true;
      }
      els.days.textContent = String(Math.floor(diff / 86400000));
      els.hours.textContent = pad2(Math.floor((diff % 86400000) / 3600000));
      els.mins.textContent = pad2(Math.floor((diff % 3600000) / 60000));
      els.secs.textContent = pad2(Math.floor((diff % 60000) / 1000));
      return false;
    }

    if (render()) return;

    var timer = window.setInterval(function () {
      if (render()) window.clearInterval(timer);
    }, 1000);
  }

  /* ------------------------------------------------------------------------
     Header: transparent over the hero, solid after
     ---------------------------------------------------------------------- */
  function initHeader() {
    var header = $('#site-header');
    var hero = $('#beranda');
    if (!header || !hero) return;

    function update() {
      var heroBottom = hero.getBoundingClientRect().bottom;
      var solid = heroBottom <= 70;
      header.classList.toggle('is-scrolled', solid);
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  /* ------------------------------------------------------------------------
     Mobile menu
     ---------------------------------------------------------------------- */
  function initMenu() {
    var toggle = $('#menu-toggle');
    var menu = $('#mobile-menu');
    var closeBtn = $('#menu-close');
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('menu-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(menu.hidden);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () { setOpen(false); });
    }

    $all('a', menu).forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !menu.hidden) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ---------------------------------------------------------------------- */
  function initReveal() {
    var items = $all('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------------
     Copy bank account number
     ---------------------------------------------------------------------- */
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text) ? undefined : Promise.reject(new Error('copy failed'));
      });
    }
    return legacyCopy(text) ? Promise.resolve() : Promise.reject(new Error('copy failed'));
  }

  function selectNodeText(node) {
    if (!node || !window.getSelection || !document.createRange) return;
    var range = document.createRange();
    range.selectNodeContents(node);
    var selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function initCopyCards() {
    $all('.copy-card').forEach(function (card) {
      function handleCopy() {
        var value = card.getAttribute('data-copy');
        var badge = $('.copy-badge', card);
        var number = $('.gift-number', card);
        if (!value) return;

        var original = badge ? (badge.getAttribute('data-label') || badge.textContent) : '';
        if (badge && !badge.hasAttribute('data-label')) badge.setAttribute('data-label', original);

        function flash(label) {
          if (!badge) return;
          badge.textContent = label;
          window.setTimeout(function () { badge.textContent = original; }, 2000);
        }

        copyText(value)
          .then(function () { flash('Tersalin!'); })
          .catch(function () {
            selectNodeText(number);
            flash('Pilih & Salin');
          });
      }

      card.addEventListener('click', handleCopy);
      card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleCopy();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     RSVP
     ---------------------------------------------------------------------- */
  function initRsvp() {
    var form = $('#rsvp-form');
    var success = $('#rsvp-success');
    if (!form || !success) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = {
        name: (form.elements.name ? form.elements.name.value : '').trim(),
        email: (form.elements.email ? form.elements.email.value : '').trim(),
        attendance: form.elements.attendance ? form.elements.attendance.value : 'hadir',
        guests: form.elements.guests ? form.elements.guests.value : '1',
        submittedAt: new Date().toISOString()
      };

      try {
        window.localStorage.setItem(CONFIG.storageKeys.rsvp, JSON.stringify(data));
      } catch (err) { /* storage unavailable */ }

      form.hidden = true;
      success.hidden = false;

      if (success.scrollIntoView) {
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Venue map (Leaflet + OpenStreetMap)
     Rendered directly in the page instead of a cross-origin Google Maps
     iframe, which mis-sizes its internal viewport on high-DPR mobile.
     Falls back to the static map card when Leaflet fails to load.
     ---------------------------------------------------------------------- */
  function initVenueMap() {
    var el = $('#venue-map');
    var frame = el ? el.closest('.map-frame') : null;
    if (!el || !frame || !window.L) return;

    var venue = { lat: -7.7821054, lng: 110.4030998 };

    try {
      var map = window.L.map(el, {
        center: [venue.lat, venue.lng],
        zoom: 16,
        zoomControl: true,
        scrollWheelZoom: false
      });

      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
      }).addTo(map);

      var pin = window.L.divIcon({
        className: 'map-marker',
        html: '<svg viewBox="0 0 38 48" aria-hidden="true" focusable="false">' +
          '<path d="M19 2C10.2 2 3 9.2 3 18c0 11.6 14.3 25.4 15 26.1.6.6 1.5.6 2.1 0C20.7 43.4 35 29.6 35 18 35 9.2 27.8 2 19 2z" fill="#0d0d0d"/>' +
          '<circle cx="19" cy="18" r="6.5" fill="#ffffff"/></svg>',
        iconSize: [38, 48],
        iconAnchor: [19, 46],
        popupAnchor: [0, -44]
      });

      window.L.marker([venue.lat, venue.lng], {
        icon: pin,
        title: 'Pendopo Agung Royal Ambarrukmo',
        alt: 'Pendopo Agung Royal Ambarrukmo'
      })
        .addTo(map)
        .bindPopup('Pendopo Agung Royal Ambarrukmo<br>Jl. Laksda Adisucipto No. 81, Yogyakarta');

      frame.classList.add('is-ready');

      window.setTimeout(function () { map.invalidateSize(); }, 300);
      window.addEventListener('resize', function () { map.invalidateSize(); });
    } catch (err) {
      frame.classList.remove('is-ready');
    }
  }

  /* ------------------------------------------------------------------------
     Text animations
     - Serif headings: blur-to-sharp per letter (stagger)
     - Script accents: clip reveal left to right ("drawn")
     - Hero tagline: typewriter
     Classes are only added when JS runs and motion is allowed; otherwise
     all text stays static and visible.
     ---------------------------------------------------------------------- */
  function initTextAnimations() {
    if (!('IntersectionObserver' in window)) return;

    /* Note: these decorative text animations intentionally run even when the
       OS/browser reports prefers-reduced-motion: reduce (e.g. Windows with
       "Animation effects" off), because that setting silently disabled the
       whole effect for many visitors. */

    var animated = [];
    var heroItems = [];

    function splitChars(el, opts) {
      opts = opts || {};
      var index = 0;

      function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var frag = document.createDocumentFragment();
            var text = child.nodeValue;
            for (var i = 0; i < text.length; i++) {
              var span = document.createElement('span');
              span.className = 'anim-char';
              span.style.setProperty('--i', index++);
              span.textContent = text.charAt(i);
              frag.appendChild(span);
            }
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1 && child.tagName !== 'BR') {
            walk(child);
          }
        });
      }

      walk(el);
      el.classList.add('anim-ready');
      el.classList.add(opts.className || 'anim-letters');
      if (opts.base != null) el.style.setProperty('--base', opts.base + 'ms');
      if (opts.stagger != null) el.style.setProperty('--stagger', opts.stagger + 'ms');
      if (opts.charDelay != null) el.style.setProperty('--char-delay', opts.charDelay + 'ms');

      animated.push(el);
      if (opts.hero) heroItems.push(el);
      return el;
    }

    function markDraw(el, base) {
      if (!el) return;
      el.classList.add('anim-ready', 'anim-draw');
      if (base != null) el.style.setProperty('--base', base + 'ms');
      animated.push(el);
    }

    function markFade(el, base, hero) {
      if (!el) return;
      el.classList.add('anim-ready', 'anim-fade');
      if (base != null) el.style.setProperty('--base', base + 'ms');
      animated.push(el);
      if (hero) heroItems.push(el);
    }

    /* --- Hero --- */
    $all('.hero-names > span').forEach(function (el, i) {
      splitChars(el, { base: 220 + i * 340, stagger: 55, hero: true });
    });

    var heroScript = $('.hero-script');
    if (heroScript) {
      splitChars(heroScript, { className: 'anim-type', base: 1050, charDelay: 42, hero: true });
    }

    markFade($('.embossed-monogram'), 80, true);
    markFade($('.hero-date'), 1850, true);
    markFade($('.hero-guest'), 2000, true);

    /* --- Section titles: serif word + script accent --- */
    $all('.section-title .display-md, .section-title .display-word').forEach(function (el) {
      splitChars(el, { base: 260, stagger: 28 });
    });
    $all('.section-title .script').forEach(function (el) {
      markDraw(el, 0);
    });
    $all('.section-title .section-lead').forEach(function (el) {
      markFade(el, 650);
    });

    /* --- Story / FAQ / footer CTA --- */
    $all('.story-title .display-xl').forEach(function (el) {
      splitChars(el, { base: 240, stagger: 45 });
    });
    $all('.story-title .script').forEach(function (el) {
      markDraw(el, 0);
    });

    $all('.faq-title .display-word').forEach(function (el) {
      splitChars(el, { base: 240, stagger: 30 });
    });
    $all('.faq-title .script').forEach(function (el) {
      markDraw(el, 0);
    });

    $all('.footer-cta .display-word').forEach(function (el) {
      splitChars(el, { base: 240, stagger: 32 });
    });
    $all('.footer-cta .script').forEach(function (el) {
      markDraw(el, 0);
    });

    /* --- Where to stay / Dress code / The venue --- */
    $all('.block-title .display-word').forEach(function (el) {
      splitChars(el, { base: 220, stagger: 34 });
    });
    $all('.block-title .script').forEach(function (el) {
      markDraw(el, 0);
    });

    /* --- Save the Date --- */
    $all('.save-date-inner > .display-xl').forEach(function (el, i) {
      splitChars(el, { base: i === 0 ? 0 : 620, stagger: 45 });
    });
    $all('.save-date-row > span').forEach(function (el, i) {
      markFade(el, 260 + i * 130);
    });
    var saveDateScript = $('.save-date-script');
    if (saveDateScript) markDraw(saveDateScript, 780);
    markFade($('.save-date-venue'), 1650);

    /* --- RSVP heading --- */
    $all('.rsvp-head .display-xl').forEach(function (el) {
      splitChars(el, { base: 0, stagger: 55 });
    });
    markFade($('.rsvp-lead'), 450);

    /* --- Footer contact title --- */
    var contactTitle = $('.contact-title');
    if (contactTitle) splitChars(contactTitle, { base: 120, stagger: 30 });

    if (!animated.length) return;

    /* Observe the heading/group container, not the clipped element itself
       (a fully clipped element reports zero intersection and would never
       receive its is-visible class). */
    var groups = [];
    animated.forEach(function (el) {
      if (heroItems.indexOf(el) !== -1) return;
      var group = el.closest && el.closest(
        '.section-title, .story-title, .block-title, .faq-title, ' +
        '.footer-cta-inner, .save-date-inner, .rsvp-head'
      );
      if (!group || group === el) group = el.parentElement;
      if (!group) return;
      var found = null;
      groups.forEach(function (g) { if (g.node === group) found = g; });
      if (!found) {
        found = { node: group, items: [] };
        groups.push(found);
      }
      found.items.push(el);
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        groups.forEach(function (g) {
          if (g.node !== entry.target) return;
          g.items.forEach(function (el) { el.classList.add('is-visible'); });
        });
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });

    groups.forEach(function (g) { observer.observe(g.node); });

    /* Hero intro plays immediately on load */
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        heroItems.forEach(function (el) { el.classList.add('is-visible'); });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ---------------------------------------------------------------------- */
  function init() {
    applyGuestName();
    startCountdown();
    initHeader();
    initMenu();
    initReveal();
    initCopyCards();
    initRsvp();
    initVenueMap();
    initTextAnimations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
