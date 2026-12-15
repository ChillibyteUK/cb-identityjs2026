/*!
 * cb-identityjs2026 v1.0.0 (https://github.com/ChillibyteUK/cb-identityjs2026)
 * Copyright 2026 Chillibyte - DS
 * Licensed under GPL-3.0
 */
(function () {
	'use strict';

	/**
	 * Mobile nav toggle. Wires any button with aria-controls pointing at a
	 * .navbar-collapse to show/hide it and keep aria-expanded in sync — this is
	 * the entire replacement for Bootstrap's Collapse component for this use case.
	 */
	function initNavToggle() {
	  document.querySelectorAll('.navbar-toggler[aria-controls]').forEach(toggler => {
	    const target = document.getElementById(toggler.getAttribute('aria-controls'));
	    if (!target) return;
	    toggler.addEventListener('click', () => {
	      const isOpen = target.classList.toggle('is-open');
	      toggler.setAttribute('aria-expanded', String(isOpen));
	    });

	    // Close after choosing a link — expected mobile nav behaviour.
	    target.querySelectorAll('a').forEach(link => {
	      link.addEventListener('click', () => {
	        target.classList.remove('is-open');
	        toggler.setAttribute('aria-expanded', 'false');
	      });
	    });
	  });
	}

	/**
	 * Click-to-open nav dropdowns. Each dropdown-toggle button shows/hides its
	 * linked .dropdown-menu and keeps aria-expanded in sync. Clicking elsewhere,
	 * or pressing Escape, closes whatever is open — this is the entire
	 * replacement for hover-based submenus.
	 */
	function initNavDropdowns() {
	  const toggles = document.querySelectorAll('.dropdown-toggle[aria-controls]');
	  function close(toggle) {
	    const menu = document.getElementById(toggle.getAttribute('aria-controls'));
	    if (!menu) return;
	    menu.classList.remove('is-open');
	    toggle.setAttribute('aria-expanded', 'false');
	  }
	  function closeAllExcept(except) {
	    toggles.forEach(toggle => {
	      if (toggle !== except) close(toggle);
	    });
	  }
	  toggles.forEach(toggle => {
	    const menu = document.getElementById(toggle.getAttribute('aria-controls'));
	    if (!menu) return;
	    toggle.addEventListener('click', event => {
	      event.stopPropagation();
	      const isOpen = menu.classList.toggle('is-open');
	      toggle.setAttribute('aria-expanded', String(isOpen));
	      closeAllExcept(toggle);
	    });
	  });
	  document.addEventListener('click', event => {
	    if (event.target.closest('.dropdown-menu')) return;
	    closeAllExcept();
	  });
	  document.addEventListener('keydown', event => {
	    if (event.key !== 'Escape') return;
	    const openToggle = Array.from(toggles).find(toggle => toggle.getAttribute('aria-expanded') === 'true');
	    closeAllExcept();
	    if (openToggle) openToggle.focus();
	  });
	}

	/**
	 * Native <dialog> wiring — replaces Bootstrap's Modal component entirely.
	 * showModal()/close() do the heavy lifting (focus trap, Escape-to-close,
	 * ::backdrop); this just connects trigger/close buttons to a target dialog.
	 *
	 * Markup:
	 *   <button data-dialog-target="my-dialog">Open</button>
	 *   <dialog id="my-dialog">
	 *     <button data-dialog-close>Close</button>
	 *     ...
	 *   </dialog>
	 */
	function initDialogs() {
	  document.querySelectorAll('[data-dialog-target]').forEach(trigger => {
	    const dialog = document.getElementById(trigger.getAttribute('data-dialog-target'));
	    if (!(dialog instanceof HTMLDialogElement)) return;
	    trigger.addEventListener('click', () => dialog.showModal());
	    dialog.querySelectorAll('[data-dialog-close]').forEach(closeBtn => {
	      closeBtn.addEventListener('click', () => dialog.close());
	    });

	    // Click on the backdrop (the dialog element itself, outside its content) closes it.
	    dialog.addEventListener('click', event => {
	      if (event.target === dialog) dialog.close();
	    });
	  });
	}

	/**
	 * Logo reveal animation — ported verbatim from
	 * cb-identity2025/src/js/custom-javascript.js's "header logo clip animation"
	 * IIFE. Self-guarding: no-ops immediately if #site-logo-clip isn't on the
	 * page, so it's safe to always run regardless of which brand's header is
	 * active. See src/css/site/identity.css for the CSS half.
	 */
	function initLogoClipAnimate() {
	  const clip = document.getElementById('site-logo-clip');
	  if (!clip) return;
	  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	    clip.style.setProperty('--logo-final-offset', '0px');
	    clip.classList.add('animate');
	    return;
	  }

	  // Compute and apply the pixel offset based on the #logo-bars group's bbox.
	  function computeOffset() {
	    const svg = clip.querySelector('svg');
	    if (!svg) return;
	    const leftGroup = svg.getElementById ? svg.getElementById('logo-bars') : svg.querySelector('#logo-bars');
	    const group = leftGroup || svg.querySelector('g > g');
	    let viewBoxWidth = 0;
	    if (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) {
	      viewBoxWidth = svg.viewBox.baseVal.width;
	    } else {
	      const vb = svg.getAttribute('viewBox');
	      if (vb) viewBoxWidth = parseFloat(vb.split(' ')[2]) || 0;
	    }
	    if (!viewBoxWidth || !group || typeof group.getBBox !== 'function') {
	      clip.style.setProperty('--logo-final-offset', '0px');
	      return;
	    }
	    const vbX = svg.viewBox && svg.viewBox.baseVal ? svg.viewBox.baseVal.x : 0;
	    const bbox = group.getBBox();
	    const barsX = bbox.x - vbX; // bbox is in user space, which starts at the viewBox origin
	    const svgRect = svg.getBoundingClientRect();
	    const svgDisplayWidth = svgRect.width || 0;
	    // The bars slide out past whichever edge of the logo they sit on: the
	    // left for the English logo (offset negative), the right for the
	    // Arabic one (offset positive). Decided from the artwork itself, not
	    // the page direction.
	    if (barsX + bbox.width / 2 > viewBoxWidth / 2) {
	      const offsetPx = (viewBoxWidth - barsX) / viewBoxWidth * svgDisplayWidth;
	      clip.style.setProperty('--logo-final-offset', `${Math.ceil(offsetPx + 1)}px`);
	      return;
	    }
	    const offsetPx = (barsX + bbox.width) / viewBoxWidth * svgDisplayWidth;
	    const safeOffset = Math.ceil(offsetPx + 1);
	    clip.style.setProperty('--logo-final-offset', `-${safeOffset}px`);
	  }
	  function trigger() {
	    computeOffset();
	    requestAnimationFrame(() => {
	      setTimeout(() => clip.classList.add('animate'), 60);
	    });
	  }
	  trigger();
	  let resizeTimeout = null;
	  window.addEventListener('resize', () => {
	    clearTimeout(resizeTimeout);
	    resizeTimeout = setTimeout(() => {
	      clip.classList.remove('animate');
	      computeOffset();
	      void clip.offsetWidth;
	      requestAnimationFrame(() => setTimeout(() => clip.classList.add('animate'), 60));
	    }, 150);
	  });
	}

	/**
	 * Records a caught init/animation error to `window.__cbInitErrors` for
	 * inspection in devtools. console.error alone isn't enough on this theme —
	 * terser.config.json has drop_console: true, so every console.error call
	 * is stripped from the js/theme.min.js that actually ships. This survives
	 * that stripping since it's plain property access, not a console call.
	 *
	 * @param {string} source  Which script/function caught the error, e.g.
	 *                         '[scroll-animate] gsap.to'.
	 * @param {Error}  error
	 */
	function recordInitError(source, error) {
	  window.__cbInitErrors = window.__cbInitErrors || [];
	  window.__cbInitErrors.push({
	    source,
	    message: error?.message,
	    stack: error?.stack
	  });
	  console.error(source, error);
	}

	/**
	 * Footer logo reveal — ported from cb-identity2025/footer.php's inline
	 * script. Self-guarding: no-ops without #footer-logo-clip in the DOM, safe
	 * to always run regardless of which brand's footer is active. Uses GSAP
	 * (js/vendor/gsap.min.js) when present, a plain CSS-transition fallback
	 * otherwise — same dual path as the real source.
	 */
	function initFooterLogoAnimate() {
	  const clip = document.getElementById('footer-logo-clip');
	  const inner = document.getElementById('footer-logo-inner');
	  const svg = document.getElementById('footer-logo-svg');
	  if (!clip || !inner || !svg) return;

	  // Arabic footer logo (see .footer__logo-inner--ar): rests on the bars at
	  // the far end and slides the other way, the mirror of the English reveal.
	  const reverse = inner.dataset.reveal === 'reverse';
	  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  let triggered = false;
	  function prepareAndAnimate() {
	    // Resting state (clip 100%, inner 200%, untransformed) and height
	    // (aspect-ratio) are CSS defaults — see .footer__logo-clip and
	    // .footer__logo-inner in src/css/site/identity.css — correct from
	    // the very first paint, before this function ever runs. Setting
	    // them here too, on a delay gated behind IntersectionObserver, was
	    // the cause of a visible 100%->200% snap; this function now only
	    // ever changes `transform`.
	    if (prefersReduced) {
	      inner.style.transform = reverse ? 'translateX(0)' : 'translateX(-50%)';
	      return;
	    }
	    const animDuration = 1.6;
	    const gsapEase = 'power3.out';
	    const cssFallback = () => {
	      inner.style.transition = `transform ${animDuration}s cubic-bezier(.22,.9,.32,1)`;
	      requestAnimationFrame(() => {
	        inner.style.transform = reverse ? 'translateX(0)' : 'translateX(-50%)';
	      });
	    };
	    if (window.gsap && typeof window.gsap.to === 'function') {
	      try {
	        if (reverse) {
	          // The CSS rest state is translateX(-50%); start GSAP from the
	          // same place explicitly so it doesn't add to it.
	          window.gsap.fromTo(inner, {
	            x: 0,
	            xPercent: -50
	          }, {
	            x: 0,
	            xPercent: 0,
	            duration: animDuration,
	            ease: gsapEase
	          });
	        } else {
	          window.gsap.to(inner, {
	            xPercent: -50,
	            duration: animDuration,
	            ease: gsapEase
	          });
	        }
	      } catch (error) {
	        // Same GSAP-internal-throw failure mode as the other animation
	        // scripts here — fall back to the plain CSS-transition path
	        // this function already has, rather than leaving inner stuck
	        // untransformed (showing the wrong half of the wordmark).
	        recordInitError('[footer-logo-animate] gsap.to failed', error);
	        cssFallback();
	      }
	    } else {
	      cssFallback();
	    }
	  }
	  function triggerIfVisible(el) {
	    const rect = el.getBoundingClientRect();
	    const vh = window.innerHeight || document.documentElement.clientHeight;
	    return rect.top < vh && rect.bottom > 0;
	  }
	  const triggerEl = document.querySelector('.footer__colophon') || document.querySelector('.footer__logo') || clip;
	  if (triggerEl) {
	    const observer = new IntersectionObserver((entries, obs) => {
	      entries.forEach(entry => {
	        if (triggered) return;
	        if (entry.isIntersecting && entry.intersectionRatio > 0) {
	          triggered = true;
	          prepareAndAnimate();
	          obs.disconnect();
	        }
	      });
	    }, {
	      rootMargin: '0px 0px -10px 0px',
	      threshold: [0.1]
	    });
	    observer.observe(triggerEl);
	    if (triggerIfVisible(triggerEl)) {
	      triggered = true;
	      prepareAndAnimate();
	      observer.disconnect();
	    }
	  }
	}

	/**
	 * Toggles .scrolled on #masthead past 50px scroll — ported from
	 * cb-identity2025/cb-identitygroup2026's inline script
	 * ("Add background to navbar on scroll"). CSS half in
	 * src/css/site/identity.css (solid at rest, translucent once scrolled).
	 * Self-guarding: no-ops without #masthead in the DOM.
	 */
	function initNavScrollBackground() {
	  const navbar = document.getElementById('masthead');
	  if (!navbar) return;
	  function addNavbarBackground() {
	    navbar.classList.toggle('scrolled', window.scrollY > 50);
	  }
	  window.addEventListener('scroll', addNavbarBackground);
	  addNavbarBackground();
	}

	/**
	 * Count-up for the Stat Block's column layout. Port of cb-identitygroup2026's
	 * own stat-hero counter (src/js/custom-javascript.js): each
	 * .stat-block__stat-value carrying a data-stat-target animates from 0 to
	 * that target over ~1.2s (ease-out cubic) the first time its block scrolls
	 * into view. Values without the attribute (non-numeric by the time
	 * render.php ran, e.g. legacy "40+" typed into a single field) are left
	 * exactly as rendered — never zeroed out.
	 */
	function initStatCountUp() {
	  const blocks = document.querySelectorAll('.stat-block');
	  if (!blocks.length) return;
	  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  const animateValue = element => {
	    const target = Number(element.dataset.statTarget || 0);
	    if (!Number.isFinite(target)) return;
	    if (prefersReducedMotion || target === 0) {
	      element.textContent = String(target);
	      return;
	    }
	    const duration = 1200;
	    const startTime = performance.now();
	    const tick = now => {
	      // Clamped both ends: a rAF timestamp can predate startTime by up
	      // to a frame (vsync-aligned, and the observer can fire
	      // immediately on a rapid refresh), and without the floor the
	      // ease-out below goes negative — a "-1"/"-2" flash on frame one.
	      const progress = Math.min(Math.max((now - startTime) / duration, 0), 1);
	      const eased = 1 - Math.pow(1 - progress, 3);
	      element.textContent = String(Math.round(target * eased));
	      if (progress < 1) window.requestAnimationFrame(tick);
	    };
	    window.requestAnimationFrame(tick);
	  };

	  // No IntersectionObserver (e.g. a very old browser at this project's
	  // evergreen baseline shouldn't happen, but costs nothing to guard) —
	  // set final values immediately rather than leaving every stat at "0".
	  if (!('IntersectionObserver' in window)) {
	    blocks.forEach(block => {
	      block.querySelectorAll('.stat-block__stat-value[data-stat-target]').forEach(animateValue);
	    });
	    return;
	  }
	  const observer = new IntersectionObserver((entries, obs) => {
	    entries.forEach(entry => {
	      if (!entry.isIntersecting) return;
	      entry.target.querySelectorAll('.stat-block__stat-value[data-stat-target]').forEach(animateValue);
	      obs.unobserve(entry.target);
	    });
	  }, {
	    threshold: 0.35
	  });
	  blocks.forEach(block => observer.observe(block));
	}

	/**
	 * Staggered "bar reveal" title animation — the three-line
	 * bar-slides-in-then-text-fades-in treatment shared by Home Intro and Page
	 * Header's animated title. Originally duplicated per-block in both real
	 * sources (cb-brand-title-text.php and cb-region-page-header.php each had
	 * their own copy of this exact GSAP timeline) — built once here instead,
	 * per identity-global-block-spec.md's Page Header note. Self-guarding:
	 * no-ops without a matching title container, or without gsap/ScrollTrigger.
	 *
	 * @param {string} titleSelector   Container holding up to 3 `.line` rows,
	 *                                 each with a `.barN`/`.textN` pair.
	 * @param {string} triggerSelector ScrollTrigger's own trigger element —
	 *                                 usually the title's parent section, not
	 *                                 the title itself, matching both real
	 *                                 sources' own trigger choice.
	 */
	function initTitleBarRevealAnimate(titleSelector, triggerSelector) {
	  const title = document.querySelector(titleSelector);
	  if (!title || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;

	  // .bar/.text both start at opacity: 0 in CSS (page-header.css) — this
	  // timeline is the only thing that ever brings them to opacity: 1. If
	  // GSAP/ScrollTrigger throws anywhere below (seen live: a mismatched
	  // gsap.min.js/ScrollTrigger.min.js pair served mid-deploy), the whole
	  // title stays invisible forever instead of just unanimated — reveal it
	  // plainly instead.
	  const revealPlainly = () => {
	    title.querySelectorAll('.bar, .text').forEach(el => {
	      el.style.opacity = '1';
	      el.style.transform = 'none';
	    });
	  };
	  try {
	    window.gsap.registerPlugin(window.ScrollTrigger);
	    const tl = window.gsap.timeline({
	      defaults: {
	        ease: 'power3.out'
	      },
	      scrollTrigger: {
	        trigger: triggerSelector,
	        start: 'top center',
	        toggleActions: 'play none none none',
	        once: true
	      }
	    });
	    tl.fromTo(`${titleSelector} .bar1`, {
	      x: '-150%',
	      opacity: 0
	    }, {
	      x: 0,
	      opacity: 1,
	      duration: 0.8
	    }, 0).fromTo(`${titleSelector} .bar2`, {
	      x: '150%',
	      opacity: 0
	    }, {
	      x: 0,
	      opacity: 1,
	      duration: 0.8
	    }, 0.3).fromTo(`${titleSelector} .bar3`, {
	      x: '-150%',
	      opacity: 0
	    }, {
	      x: 0,
	      opacity: 1,
	      duration: 0.8
	    }, 0.6).to(`${titleSelector} .bar1`, {
	      rotate: -3,
	      duration: 0.4
	    }, '+=0.1').to(`${titleSelector} .bar2`, {
	      rotate: 5,
	      duration: 0.4
	    }, '-=0.3').to(`${titleSelector} .bar3`, {
	      rotate: -6,
	      duration: 0.4
	    }, '-=0.3').to(`${titleSelector} .text`, {
	      opacity: 1,
	      duration: 0.6,
	      stagger: 0.2
	    }, '+=0.3');
	    tl.timeScale(2);
	  } catch (error) {
	    recordInitError('[title-bar-reveal-animate] GSAP/ScrollTrigger failed', error);
	    revealPlainly();
	  }
	}

	/**
	 * Home Intro's title reveal now lives in the shared
	 * title-bar-reveal-animate.js (see its own header comment) — Page Header's
	 * animated title needed the exact same GSAP timeline, and
	 * identity-global-block-spec.md's Page Header entry is explicit that it
	 * must be "build it once as a shared component, not copied per block".
	 * This file is kept only so nothing importing the old name breaks.
	 */
	function initHomeIntroAnimate() {
	  initTitleBarRevealAnimate('.home-intro__title', '.home-intro');
	}

	/**
	 * Generic scroll-triggered "fade up" entrance reveal, GSAP-based — the
	 * shared replacement for the old theme's AOS.js `data-aos="fade-up"`
	 * attribute. AOS itself was never adopted here; this project already
	 * loads GSAP + ScrollTrigger for Home Intro's own animation (see
	 * inc/enqueue.php), so this reuses those instead of a second library.
	 *
	 * Usage: add `data-animate="fade-up"` to any element (or `data-animate="fade"`
	 * for a plain opacity fade with no vertical movement — About Hero's content
	 * band uses it, since a translating band exposes the background behind it), optionally
	 * `data-animate-delay="100"` (milliseconds — matches the old theme's own
	 * per-row `$c += 100` delay convention, e.g. About Detail/Service Detail's
	 * rows) for a staggered reveal across a list. Self-guarding: no-ops
	 * without gsap/ScrollTrigger, or without any [data-animate="fade-up"]
	 * element in the DOM.
	 */
	function initScrollAnimate() {
	  const elements = document.querySelectorAll('[data-animate="fade-up"], [data-animate="fade"]');
	  if (!elements.length) return;

	  // base.css hides these elements (opacity: 0) under .js by default, so
	  // GSAP only ever animates them back into view rather than visibly
	  // hiding an already-painted element itself (see base.css's own comment
	  // for the flash this replaced). If gsap/ScrollTrigger failed to load
	  // for any reason, that CSS-hidden state would otherwise never get
	  // undone — reveal everything plainly instead of leaving it invisible.
	  // Same immediate-reveal fallback for prefers-reduced-motion: CSS still
	  // hides these elements under .js regardless of this preference (it has
	  // no way to know it), so it's this script's job to undo that hidden
	  // state for a reduced-motion visitor rather than skip straight to
	  // "just don't animate" and leave base.css's opacity: 0 in place.
	  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  if (prefersReducedMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
	    elements.forEach(el => {
	      el.style.opacity = '1';
	      el.style.transform = 'none';
	    });
	    return;
	  }
	  try {
	    window.gsap.registerPlugin(window.ScrollTrigger);
	  } catch (error) {
	    // registerPlugin/ScrollTrigger itself can throw when a mismatched
	    // gsap.min.js/ScrollTrigger.min.js pair gets served mid-deploy,
	    // before both files' cache-busted URLs settle to the same build.
	    // When it does, nothing below can safely run, so reveal everything
	    // immediately rather than leave it CSS-hidden forever.
	    recordInitError('[scroll-animate] ScrollTrigger.registerPlugin failed', error);
	    elements.forEach(el => {
	      el.style.opacity = '1';
	      el.style.transform = 'none';
	    });
	    return;
	  }

	  // Trigger positions computed at DOMContentLoaded can be stale by the
	  // time images/fonts below finish loading and shift the page taller —
	  // confirmed live: without this, rows already inside the viewport at
	  // full-page-load time never fire their reveal at all, since
	  // ScrollTrigger only dispatches toggleActions on an observed crossing,
	  // not retroactively once a later refresh() repositions an already-passed
	  // trigger.
	  window.addEventListener('load', () => {
	    try {
	      window.ScrollTrigger.refresh();
	    } catch (error) {
	      recordInitError('[scroll-animate] ScrollTrigger.refresh failed', error);
	    }
	  });
	  elements.forEach(el => {
	    const delay = Number(el.dataset.animateDelay || 0) / 1000;
	    try {
	      // .to(), not .fromTo() — the "from" state (opacity: 0, translated) is
	      // already set by base.css before first paint; setting it again here
	      // would apply it a second time via JS, after the element has already
	      // painted at its normal (visible) styles, which is the exact flash
	      // this whole CSS-first approach exists to avoid.
	      window.gsap.to(el, {
	        ...('fade' === el.dataset.animate ? {} : {
	          y: 0
	        }),
	        opacity: 1,
	        duration: 0.6,
	        delay,
	        ease: 'power2.out',
	        scrollTrigger: {
	          trigger: el,
	          start: 'top 85%',
	          toggleActions: 'play none none none',
	          once: true
	        }
	      });
	    } catch (error) {
	      // Same failure mode as the registerPlugin guard above, scoped to
	      // one element's own ScrollTrigger — one bad trigger shouldn't
	      // leave that element (or halt the rest of this loop) invisible.
	      recordInitError('[scroll-animate] gsap.to/ScrollTrigger failed for element', error);
	      el.style.opacity = '1';
	      el.style.transform = 'none';
	    }
	  });
	}

	/**
	 * Smooth scroll — ported verbatim from identityglobal.com's own real inline
	 * init script (confirmed live, 2026-09-22): plain Lenis defaults (smooth:
	 * true, lerp: 0.1), driven by its own raw requestAnimationFrame loop, with
	 * no explicit GSAP ScrollTrigger sync call — that's the real site's actual
	 * setup, not a simplification. Self-guarding: no-ops if the Lenis global
	 * isn't present.
	 */
	function initLenis() {
	  if (typeof window.Lenis === 'undefined') return;
	  const lenis = new window.Lenis({
	    smooth: true,
	    lerp: 0.1
	  });
	  function raf(time) {
	    lenis.raf(time);
	    requestAnimationFrame(raf);
	  }
	  requestAnimationFrame(raf);
	}

	/**
	 * Feature Overlay's background-image parallax — the real source
	 * (cb-image-feature-overlay.php, both cb-identity2025 and
	 * cb-identitygroup2026) drives this with its own bespoke inline <script>
	 * and a manual requestAnimationFrame loop per block instance. Reimplemented
	 * here with GSAP's ScrollTrigger `scrub`, already loaded for Home Intro's
	 * own animation (see inc/enqueue.php), instead of a second hand-rolled
	 * scroll listener doing the same job. Self-guarding: no-ops without
	 * gsap/ScrollTrigger, or without any .feature-overlay--has-background-image
	 * element in the DOM — the image is simply static in that case, matching
	 * this project's established fallback philosophy (see scroll-animate.js).
	 */
	function initFeatureOverlayParallax() {
	  const elements = document.querySelectorAll('.feature-overlay--has-background-image');
	  if (!elements.length) return;
	  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  if (prefersReducedMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
	  window.gsap.registerPlugin(window.ScrollTrigger);
	  elements.forEach(el => {
	    // Real source's own range: translateY swings ±120px (240px total)
	    // across the block's full scroll traversal — matched here via
	    // ScrollTrigger's scrub instead of the real source's manual
	    // getBoundingClientRect()/rAF percentage math.
	    window.gsap.fromTo(el, {
	      '--cb-image-feature-overlay-parallax-y': '-120px'
	    }, {
	      '--cb-image-feature-overlay-parallax-y': '120px',
	      ease: 'none',
	      scrollTrigger: {
	        trigger: el,
	        start: 'top bottom',
	        end: 'bottom top',
	        scrub: true
	      }
	    });
	  });
	}

	/**
	 * Background-image parallax for hero blocks — any element with
	 * `data-hero-parallax` (About Hero, Page Header's Plain variant) gets
	 * `--hero-parallax-y` swung from -120px to +120px across its scroll
	 * traversal, the same 240px range as the legacy per-instance inline scripts
	 * (cb-about-hero / cb-plain-hero) this replaces. Same ScrollTrigger-scrub
	 * approach as feature-overlay-parallax.js. Self-guarding: no-ops without
	 * gsap/ScrollTrigger or without any matching element, and the image is simply
	 * static under reduced motion.
	 */
	function initHeroParallax() {
	  const elements = document.querySelectorAll('[data-hero-parallax]');
	  if (!elements.length) return;

	  // The background image stays hidden (src/blocks/hero-parallax.css) until this
	  // has put it at its real parallax offset — otherwise it paints at 0 first and
	  // visibly jumps once GSAP applies the offset. A CSS failsafe reveals it anyway
	  // if this never runs.
	  const reveal = () => requestAnimationFrame(() => {
	    elements.forEach(el => el.setAttribute('data-hero-ready', ''));
	  });
	  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  if (prefersReducedMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
	    reveal();
	    return;
	  }
	  window.gsap.registerPlugin(window.ScrollTrigger);
	  elements.forEach(el => {
	    window.gsap.fromTo(el, {
	      '--hero-parallax-y': '-120px'
	    }, {
	      '--hero-parallax-y': '120px',
	      ease: 'none',
	      scrollTrigger: {
	        trigger: el,
	        start: 'top bottom',
	        end: 'bottom top',
	        scrub: true
	      }
	    });
	  });
	  reveal();
	}

	/**
	 * Content Builder's background-image parallax — same GSAP ScrollTrigger
	 * `scrub` reimplementation already used for Feature Overlay's own parallax
	 * (see feature-overlay-parallax.js), in place of the real source's bespoke
	 * inline <script>/requestAnimationFrame loop. Self-guarding: no-ops without
	 * gsap/ScrollTrigger, or without any .content-builder--has-background-image
	 * element in the DOM.
	 */
	function initContentBuilderParallax() {
	  const elements = document.querySelectorAll('.content-builder--has-background-image');
	  if (!elements.length) return;
	  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  if (prefersReducedMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
	  window.gsap.registerPlugin(window.ScrollTrigger);
	  elements.forEach(el => {
	    window.gsap.fromTo(el, {
	      '--content-builder-parallax-y': '-120px'
	    }, {
	      '--content-builder-parallax-y': '120px',
	      ease: 'none',
	      scrollTrigger: {
	        trigger: el,
	        start: 'top bottom',
	        end: 'bottom top',
	        scrub: true
	      }
	    });
	  });
	}

	/**
	 * Matches the rendered height of every `.content-builder__image-wrap`
	 * within a row to the tallest one, for any row with 2+ image modules —
	 * pure runtime measurement in the real source (not derivable from any ACF
	 * field or static CSS), ported here near-verbatim since it's DOM
	 * measurement, not an animation GSAP would help with. Re-runs on load and
	 * on a debounced resize, matching the real source's own timing.
	 */
	function initContentBuilderImageHeights() {
	  const rows = document.querySelectorAll('.content-builder__row');
	  if (!rows.length) return;
	  function matchImageHeights() {
	    rows.forEach(row => {
	      const wraps = row.querySelectorAll('.content-builder__module--image .content-builder__image-wrap');
	      if (wraps.length < 2) return;
	      wraps.forEach(wrap => {
	        wrap.style.height = '';
	      });
	      const tallest = Math.max(...Array.from(wraps).map(wrap => wrap.getBoundingClientRect().height));
	      wraps.forEach(wrap => {
	        wrap.style.height = `${tallest}px`;
	      });
	    });
	  }
	  let resizeTimer;
	  window.addEventListener('resize', () => {
	    clearTimeout(resizeTimer);
	    resizeTimer = setTimeout(matchImageHeights, 100);
	  });
	  matchImageHeights();

	  // This runs at DOMContentLoaded, well before images finish downloading —
	  // any <img> that hasn't loaded yet measures 0 height, so the "tallest"
	  // wrap in a row can be 0 (collapsing every wrap in it to invisible) or
	  // based on whichever one image happened to already be cached, and
	  // nothing here re-measures once the rest actually load in (only resize
	  // did). Re-run once every image in a 2+-image row has loaded or errored.
	  const images = Array.from(rows).flatMap(row => Array.from(row.querySelectorAll('.content-builder__module--image .content-builder__image-wrap img')));
	  let pending = images.filter(img => !img.complete).length;
	  if (pending > 0) {
	    images.forEach(img => {
	      if (img.complete) return;
	      const onLoadOrError = () => {
	        pending -= 1;
	        if (pending === 0) matchImageHeights();
	      };
	      img.addEventListener('load', onLoadOrError, {
	        once: true
	      });
	      img.addEventListener('error', onLoadOrError, {
	        once: true
	      });
	    });
	  }
	}

	/**
	 * Parallax for image modules set to the Parallax scroll effect: the image
	 * (20% taller than its frame) drifts ±8% of its own height as the frame
	 * crosses the viewport. Self-guarding like the background parallax above;
	 * static under reduced motion.
	 */
	function initContentBuilderImageParallax() {
	  const frames = document.querySelectorAll('[data-image-parallax]');
	  if (!frames.length) return;
	  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  if (prefersReducedMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
	  window.gsap.registerPlugin(window.ScrollTrigger);
	  frames.forEach(frame => {
	    window.gsap.fromTo(frame, {
	      '--cb-image-y': '-8%'
	    }, {
	      '--cb-image-y': '8%',
	      ease: 'none',
	      scrollTrigger: {
	        trigger: frame,
	        start: 'top bottom',
	        end: 'bottom top',
	        scrub: true
	      }
	    });
	  });
	}

	/**
	 * "Fixed" image modules: pin the image vertically to the whole viewport and let
	 * the frame act as a window onto it. The image layer is as wide as the frame
	 * (so the picture is centred in it) and viewport-tall, translated by minus the
	 * frame's own viewport top on every scroll/
	 * resize (rAF-throttled, only while the frame is on screen). Done in JS
	 * because CSS background-attachment: fixed does nothing under a transformed
	 * ancestor, and the scroll-in animations transform every module.
	 */
	function initContentBuilderImageFixed() {
	  const frames = Array.from(document.querySelectorAll('.content-builder__image-wrap--fixed'));
	  if (!frames.length) return;
	  const visible = new Set();
	  let queued = false;
	  const update = () => {
	    queued = false;
	    const vh = window.innerHeight;
	    visible.forEach(frame => {
	      const rect = frame.getBoundingClientRect();
	      frame.style.setProperty('--cb-fh', `${vh}px`);
	      frame.style.setProperty('--cb-fy', `${-rect.top}px`);
	    });
	  };
	  const queue = () => {
	    if (!queued) {
	      queued = true;
	      requestAnimationFrame(update);
	    }
	  };
	  const observer = new IntersectionObserver(entries => {
	    entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
	    queue();
	  });
	  frames.forEach(frame => {
	    frame.setAttribute('data-fixed-ready', '');
	    observer.observe(frame);
	  });
	  window.addEventListener('scroll', queue, {
	    passive: true
	  });
	  window.addEventListener('resize', queue);
	}

	/**
	 * "To edge" bleed on Fixed/Parallax image modules: carry the image all the way
	 * to the viewport edge, not just to the section's padding (which stops short
	 * wherever the page is wider than the 1920px container). The distances are
	 * measured from the frame to the viewport and written to the same custom
	 * properties the CSS fallback sets — stacked (below md) it reaches both
	 * edges, otherwise only the end edge. Re-measured on resize.
	 */
	function initContentBuilderImageBleed() {
	  const frames = Array.from(document.querySelectorAll('.content-builder__image-wrap--bleed.content-builder__image-wrap--fixed, .content-builder__image-wrap--bleed.content-builder__image-wrap--parallax'));
	  if (!frames.length) return;
	  const measure = () => {
	    const vw = document.documentElement.clientWidth;
	    const stacked = window.matchMedia('(max-width: 767.98px)').matches;
	    frames.forEach(frame => {
	      const rect = frame.getBoundingClientRect();
	      const rtl = getComputedStyle(frame).direction === 'rtl';
	      const toLeft = Math.max(0, rect.left);
	      const toRight = Math.max(0, vw - rect.right);
	      const toStart = rtl ? toRight : toLeft;
	      const toEnd = rtl ? toLeft : toRight;
	      frame.style.setProperty('--cb-bleed-start', `${stacked ? toStart : 0}px`);
	      frame.style.setProperty('--cb-bleed-end', `${toEnd}px`);
	    });
	  };
	  let queued = false;
	  const queue = () => {
	    if (queued) return;
	    queued = true;
	    requestAnimationFrame(() => {
	      queued = false;
	      measure();
	    });
	  };
	  measure();
	  window.addEventListener('resize', queue);
	  window.addEventListener('load', queue);
	}

	/**
	 * Work Index behaviour, scoped per block instance so several can share a
	 * page: the Service filter dropdown (client-side show/hide of cards by
	 * their data-service-terms) and the hover-preview Vimeo iframe (mounted only
	 * while a card is hovered/focused, so idle cards never hold a live player).
	 * Ported from the inline <script> that used to live in
	 * blocks/work-index/render.php. Self-guarding: no-ops without .work-index
	 * in the DOM.
	 */
	function initWorkIndex() {
	  document.querySelectorAll('.work-index').forEach(block => {
	    const select = block.querySelector('.work-index__filter-select');
	    const reset = block.querySelector('.work-index__filter-reset');
	    if (select) {
	      const applyFilter = () => {
	        const value = select.value;
	        block.querySelectorAll('.work-index__card').forEach(card => {
	          const terms = (card.getAttribute('data-service-terms') || '').split(' ');
	          card.style.display = value === 'all' || terms.includes(value) ? '' : 'none';
	        });
	      };
	      select.addEventListener('change', applyFilter);
	      if (reset) {
	        reset.addEventListener('click', () => {
	          select.value = 'all';
	          applyFilter();
	        });
	      }
	    }
	    block.querySelectorAll('[data-video-src]').forEach(container => {
	      const card = container.closest('a');
	      if (!card) return;
	      const src = container.getAttribute('data-video-src');
	      const mountVideo = () => {
	        if (container.querySelector('iframe')) return;
	        const iframe = document.createElement('iframe');
	        iframe.src = src;
	        iframe.frameBorder = '0';
	        iframe.allow = 'autoplay; fullscreen';
	        iframe.allowFullscreen = true;
	        container.appendChild(iframe);
	      };
	      const unmountVideo = () => {
	        const iframe = container.querySelector('iframe');
	        if (iframe) iframe.remove();
	      };
	      card.addEventListener('mouseenter', mountVideo);
	      card.addEventListener('mouseleave', unmountVideo);
	      card.addEventListener('focusin', mountVideo);
	      card.addEventListener('focusout', unmountVideo);
	    });
	  });
	}

	/**
	 * Logo Grid: stagger each row's reveal left to right. The column count changes
	 * with the viewport (6 / 4 / 2), so the delay is worked out from the grid's
	 * actual columns when the page loads — it must run before initScrollAnimate(),
	 * which reads `data-animate-delay` when it builds each trigger. Self-guarding:
	 * a no-op without the markup.
	 */
	function initLogoGrid() {
	  document.querySelectorAll('.logo-grid__grid').forEach(grid => {
	    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
	    grid.querySelectorAll('.logo-grid__item').forEach((item, index) => {
	      item.dataset.animateDelay = String(index % columns * 100);
	    });
	  });
	}

	/**
	 * 3 Col Nav Cards: swap the left-hand placeholder for the hovered/focused
	 * card's title + description, restoring the default when the pointer/focus leaves
	 * the card list. Self-guarding: no-op without the markup.
	 */
	function initNavCards() {
	  // Below md (768px) the panel text stays at its default: no hover on touch.
	  const hoverable = window.matchMedia('(min-width: 768px)');
	  document.querySelectorAll('.nav-cards').forEach(root => {
	    const text = root.querySelector('[data-nav-cards-text]');
	    const heading = root.querySelector('[data-nav-cards-title]');
	    const list = root.querySelector('.nav-cards__cards');
	    const cards = root.querySelectorAll('[data-nav-cards-card]');
	    if (!text || !list || !cards.length) {
	      return;
	    }
	    const panel = text.parentElement;
	    const defaultHtml = text.innerHTML; // keeps the placeholder's line breaks
	    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
	    let timer = 0;
	    let current = null;

	    // Crossfade: fade the panel out, swap the copy, fade back in. Rapid
	    // card-to-card movement just retargets the pending swap.
	    const show = (apply, key) => {
	      if (key === current) {
	        return;
	      }
	      current = key;
	      const swap = () => {
	        apply();
	        panel.classList.remove('is-swapping');
	      };
	      clearTimeout(timer);
	      if (reduced.matches) {
	        swap();
	        return;
	      }
	      panel.classList.add('is-swapping');
	      timer = setTimeout(swap, 160);
	    };
	    const showDefault = () => {
	      text.innerHTML = defaultHtml;
	      if (heading) {
	        heading.textContent = '';
	        heading.hidden = true;
	      }
	    };
	    const reset = () => {
	      cards.forEach(c => c.classList.remove('is-active'));
	      list.classList.remove('has-active');
	      show(showDefault, null);
	    };
	    cards.forEach(card => {
	      const activate = () => {
	        if (!hoverable.matches) {
	          return;
	        }
	        cards.forEach(c => c.classList.remove('is-active'));
	        card.classList.add('is-active');
	        list.classList.add('has-active');
	        show(() => {
	          if (card.dataset.description) {
	            text.textContent = card.dataset.description;
	          } else {
	            text.innerHTML = defaultHtml;
	          }
	          if (heading) {
	            heading.textContent = card.dataset.title || '';
	            heading.hidden = !card.dataset.title;
	          }
	        }, card);
	      };
	      card.addEventListener('mouseenter', activate);
	      card.addEventListener('focus', activate);
	    });
	    list.addEventListener('mouseleave', reset);
	    list.addEventListener('focusout', e => {
	      if (!list.contains(e.relatedTarget)) {
	        reset();
	      }
	    });
	  });
	}

	/**
	 * Radial Infographic: draw the lines when the figure scrolls into view. Adds
	 * `.is-drawn` to the figure once, and the CSS (src/blocks/radial-infographic.css)
	 * runs the centre pop-in, the spokes growing outward and the ring drawing
	 * clockwise. Without IntersectionObserver the figure is just shown drawn.
	 * Self-guarding: a no-op without the markup.
	 */
	function initRadialInfographic() {
	  const figures = document.querySelectorAll('.radial-infographic__figure');
	  if (!figures.length) return;
	  if (typeof IntersectionObserver === 'undefined') {
	    figures.forEach(figure => figure.classList.add('is-drawn'));
	    return;
	  }
	  const observer = new IntersectionObserver(entries => {
	    entries.forEach(entry => {
	      if (entry.isIntersecting) {
	        entry.target.classList.add('is-drawn');
	        observer.unobserve(entry.target);
	      }
	    });
	  }, {
	    threshold: 0.35
	  });
	  figures.forEach(figure => observer.observe(figure));
	}

	/**
	 * Accordion: open the item holding the URL's hash target (an anchor on the
	 * block, or an id inside an item) on load and on hashchange. Items otherwise
	 * start closed and are plain <details>, so nothing else needs script.
	 */
	function initAccordion() {
	  if (!document.querySelector('.cb-accordion')) return;
	  const openForHash = () => {
	    const id = decodeURIComponent(window.location.hash.slice(1));
	    if (!id) return;
	    const target = document.getElementById(id);
	    const item = target && target.closest('.cb-accordion__item');
	    if (item && !item.open) {
	      item.open = true;
	      target.scrollIntoView();
	    }
	  };
	  openForHash();
	  window.addEventListener('hashchange', openForHash);
	}

	/**
	 * Gantt: flag a chart as scrollable when it overflows its frame (shows the
	 * arrow hint), and drop the hint for good after the first real scroll.
	 */
	function initGantt() {
	  // Draw-on-load: reveal each chart once as it scrolls into view.
	  const charts = document.querySelectorAll('.gantt');
	  if ('IntersectionObserver' in window) {
	    const io = new IntersectionObserver(entries => entries.forEach(entry => {
	      if (entry.isIntersecting) {
	        entry.target.classList.add('is-drawn');
	        io.unobserve(entry.target);
	      }
	    }), {
	      threshold: 0.25
	    });
	    charts.forEach(chart => io.observe(chart));
	  } else {
	    charts.forEach(chart => chart.classList.add('is-drawn'));
	  }
	  document.querySelectorAll('.gantt__frame').forEach(frame => {
	    const scroller = frame.querySelector('.gantt__scroll');
	    if (!scroller) return;
	    const update = () => {
	      frame.classList.toggle('is-scrollable', scroller.scrollWidth > scroller.clientWidth + 1);
	    };
	    scroller.addEventListener('scroll', () => {
	      if (Math.abs(scroller.scrollLeft) > 8) frame.classList.add('has-scrolled');
	    }, {
	      passive: true
	    });
	    if (typeof ResizeObserver !== 'undefined') {
	      new ResizeObserver(update).observe(scroller);
	    } else {
	      window.addEventListener('resize', update);
	    }
	    update();
	  });
	}

	/**
	 * Mute/Unmute toggle for Vimeo iframes (Media Panel hero mode, Case Study
	 * Hero) — ported from Media Panel's former inline script. Each
	 * .video-unmute[data-video-id] button controls the iframe with that id via
	 * the Vimeo Player API (player.js, enqueued by the PHP helper).
	 *
	 * player.js can itself be delayed by CDN/script-delay layers, so retry
	 * briefly rather than giving up on the first check. Self-guarding: no-ops
	 * without a .video-unmute button in the DOM.
	 */
	function wireUnmute(button, attemptsLeft) {
	  const iframe = document.getElementById(button.dataset.videoId);
	  if (!iframe) return;
	  if (typeof window.Vimeo === 'undefined') {
	    if (attemptsLeft > 0) {
	      setTimeout(() => wireUnmute(button, attemptsLeft - 1), 200);
	    }
	    return;
	  }
	  const player = new window.Vimeo.Player(iframe);
	  button.addEventListener('click', () => {
	    player.getMuted().then(isMuted => {
	      player.setMuted(!isMuted);
	      button.textContent = isMuted ? button.dataset.labelUnmuted : button.dataset.labelMuted;
	      button.classList.toggle('video-unmute--playing', isMuted);
	      button.blur();
	    });
	  });
	}
	function initVideoUnmute() {
	  document.querySelectorAll('.video-unmute[data-video-id]').forEach(button => wireUnmute(button, 25));
	}

	// Each init ran unguarded in one synchronous block — a single throw (e.g. a
	// third-party GSAP/ScrollTrigger internal error) killed every init after it
	// in this list too, not just the one that failed. Isolating each call keeps
	// one broken feature from taking the rest of the page's interactivity down
	// with it.
	function safeInit(fn, ...args) {
	  try {
	    fn(...args);
	  } catch (error) {
	    recordInitError(`[theme.js] ${fn.name || 'init'} failed`, error);
	  }
	}
	document.addEventListener('DOMContentLoaded', () => {
	  safeInit(initLenis);
	  safeInit(initNavToggle);
	  safeInit(initNavDropdowns);
	  safeInit(initDialogs);
	  safeInit(initLogoClipAnimate);
	  safeInit(initFooterLogoAnimate);
	  safeInit(initNavScrollBackground);
	  safeInit(initHomeIntroAnimate);
	  safeInit(initTitleBarRevealAnimate, '.page-header__animated-title', '.page-header');
	  safeInit(initLogoGrid); // before scroll-animate: it sets each item's stagger delay
	  safeInit(initScrollAnimate);
	  safeInit(initRadialInfographic);
	  safeInit(initAccordion);
	  safeInit(initGantt);
	  safeInit(initFeatureOverlayParallax);
	  safeInit(initHeroParallax);
	  safeInit(initStatCountUp);
	  safeInit(initContentBuilderParallax);
	  safeInit(initContentBuilderImageHeights);
	  safeInit(initContentBuilderImageParallax);
	  safeInit(initContentBuilderImageBleed);
	  safeInit(initContentBuilderImageFixed);
	  safeInit(initWorkIndex);
	  safeInit(initNavCards);
	  safeInit(initVideoUnmute);
	});

})();
//# sourceMappingURL=theme.js.map
