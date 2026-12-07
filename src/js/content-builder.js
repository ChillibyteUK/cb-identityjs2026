/**
 * Content Builder's background-image parallax — same GSAP ScrollTrigger
 * `scrub` reimplementation already used for Feature Overlay's own parallax
 * (see feature-overlay-parallax.js), in place of the real source's bespoke
 * inline <script>/requestAnimationFrame loop. Self-guarding: no-ops without
 * gsap/ScrollTrigger, or without any .content-builder--has-background-image
 * element in the DOM.
 */
export function initContentBuilderParallax() {
	const elements = document.querySelectorAll('.content-builder--has-background-image');
	if (!elements.length) return;

	const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (prefersReducedMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;

	window.gsap.registerPlugin(window.ScrollTrigger);

	elements.forEach((el) => {
		window.gsap.fromTo(
			el,
			{ '--content-builder-parallax-y': '-120px' },
			{
				'--content-builder-parallax-y': '120px',
				ease: 'none',
				scrollTrigger: {
					trigger: el,
					start: 'top bottom',
					end: 'bottom top',
					scrub: true,
				},
			}
		);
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
export function initContentBuilderImageHeights() {
	const rows = document.querySelectorAll('.content-builder__row');
	if (!rows.length) return;

	function matchImageHeights() {
		rows.forEach((row) => {
			const wraps = row.querySelectorAll('.content-builder__module--image .content-builder__image-wrap');
			if (wraps.length < 2) return;

			wraps.forEach((wrap) => {
				wrap.style.height = '';
			});

			const tallest = Math.max(...Array.from(wraps).map((wrap) => wrap.getBoundingClientRect().height));
			wraps.forEach((wrap) => {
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
	const images = Array.from(rows).flatMap((row) =>
		Array.from(row.querySelectorAll('.content-builder__module--image .content-builder__image-wrap img'))
	);
	let pending = images.filter((img) => !img.complete).length;
	if (pending > 0) {
		images.forEach((img) => {
			if (img.complete) return;
			const onLoadOrError = () => {
				pending -= 1;
				if (pending === 0) matchImageHeights();
			};
			img.addEventListener('load', onLoadOrError, { once: true });
			img.addEventListener('error', onLoadOrError, { once: true });
		});
	}
}

/**
 * Parallax for image modules set to the Parallax scroll effect: the image
 * (20% taller than its frame) drifts ±8% of its own height as the frame
 * crosses the viewport. Self-guarding like the background parallax above;
 * static under reduced motion.
 */
export function initContentBuilderImageParallax() {
	const frames = document.querySelectorAll('[data-image-parallax]');
	if (!frames.length) return;

	const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (prefersReducedMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;

	window.gsap.registerPlugin(window.ScrollTrigger);

	frames.forEach((frame) => {
		window.gsap.fromTo(
			frame,
			{ '--cb-image-y': '-8%' },
			{
				'--cb-image-y': '8%',
				ease: 'none',
				scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
			}
		);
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
export function initContentBuilderImageFixed() {
	const frames = Array.from(document.querySelectorAll('.content-builder__image-wrap--fixed'));
	if (!frames.length) return;

	const visible = new Set();
	let queued = false;

	const update = () => {
		queued = false;
		const vh = window.innerHeight;
		visible.forEach((frame) => {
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

	const observer = new IntersectionObserver((entries) => {
		entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
		queue();
	});
	frames.forEach((frame) => {
		frame.setAttribute('data-fixed-ready', '');
		observer.observe(frame);
	});

	window.addEventListener('scroll', queue, { passive: true });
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
export function initContentBuilderImageBleed() {
	const frames = Array.from(
		document.querySelectorAll(
			'.content-builder__image-wrap--bleed.content-builder__image-wrap--fixed, .content-builder__image-wrap--bleed.content-builder__image-wrap--parallax'
		)
	);
	if (!frames.length) return;

	const measure = () => {
		const vw = document.documentElement.clientWidth;
		const stacked = window.matchMedia('(max-width: 767.98px)').matches;
		frames.forEach((frame) => {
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
