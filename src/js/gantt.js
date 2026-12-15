/**
 * Gantt: flag a chart as scrollable when it overflows its frame (shows the
 * arrow hint), and drop the hint for good after the first real scroll.
 */
export function initGantt() {
	// Draw-on-load: reveal each chart once as it scrolls into view.
	const charts = document.querySelectorAll('.gantt');
	if ('IntersectionObserver' in window) {
		const io = new IntersectionObserver(
			(entries) =>
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						entry.target.classList.add('is-drawn');
						io.unobserve(entry.target);
					}
				}),
			{ threshold: 0.25 }
		);
		charts.forEach((chart) => io.observe(chart));
	} else {
		charts.forEach((chart) => chart.classList.add('is-drawn'));
	}

	document.querySelectorAll('.gantt__frame').forEach((frame) => {
		const scroller = frame.querySelector('.gantt__scroll');
		if (!scroller) return;

		const update = () => {
			frame.classList.toggle('is-scrollable', scroller.scrollWidth > scroller.clientWidth + 1);
		};
		scroller.addEventListener(
			'scroll',
			() => {
				if (Math.abs(scroller.scrollLeft) > 8) frame.classList.add('has-scrolled');
			},
			{ passive: true }
		);
		if (typeof ResizeObserver !== 'undefined') {
			new ResizeObserver(update).observe(scroller);
		} else {
			window.addEventListener('resize', update);
		}
		update();
	});
}
