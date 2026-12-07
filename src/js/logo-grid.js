/**
 * Logo Grid: stagger each row's reveal left to right. The column count changes
 * with the viewport (6 / 4 / 2), so the delay is worked out from the grid's
 * actual columns when the page loads — it must run before initScrollAnimate(),
 * which reads `data-animate-delay` when it builds each trigger. Self-guarding:
 * a no-op without the markup.
 */
export function initLogoGrid() {
	document.querySelectorAll('.logo-grid__grid').forEach((grid) => {
		const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
		grid.querySelectorAll('.logo-grid__item').forEach((item, index) => {
			item.dataset.animateDelay = String((index % columns) * 100);
		});
	});
}
