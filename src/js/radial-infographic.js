/**
 * Radial Infographic: draw the lines when the figure scrolls into view. Adds
 * `.is-drawn` to the figure once, and the CSS (src/blocks/radial-infographic.css)
 * runs the centre pop-in, the spokes growing outward and the ring drawing
 * clockwise. Without IntersectionObserver the figure is just shown drawn.
 * Self-guarding: a no-op without the markup.
 */
export function initRadialInfographic() {
	const figures = document.querySelectorAll('.radial-infographic__figure');
	if (!figures.length) return;

	if (typeof IntersectionObserver === 'undefined') {
		figures.forEach((figure) => figure.classList.add('is-drawn'));
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-drawn');
					observer.unobserve(entry.target);
				}
			});
		},
		{ threshold: 0.35 }
	);

	figures.forEach((figure) => observer.observe(figure));
}
