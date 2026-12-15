/**
 * Accordion: open the item holding the URL's hash target (an anchor on the
 * block, or an id inside an item) on load and on hashchange. Items otherwise
 * start closed and are plain <details>, so nothing else needs script.
 */
export function initAccordion() {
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
