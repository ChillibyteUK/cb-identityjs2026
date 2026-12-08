/**
 * 3 Col Nav Cards: swap the left-hand placeholder for the hovered/focused
 * card's title + description, restoring the default when the pointer/focus leaves
 * the card list. Self-guarding: no-op without the markup.
 */
export function initNavCards() {
	// Below md (768px) the panel text stays at its default: no hover on touch.
	const hoverable = window.matchMedia( '(min-width: 768px)' );

	document.querySelectorAll( '.nav-cards' ).forEach( ( root ) => {
		const text = root.querySelector( '[data-nav-cards-text]' );
		const heading = root.querySelector( '[data-nav-cards-title]' );
		const list = root.querySelector( '.nav-cards__cards' );
		const cards = root.querySelectorAll( '[data-nav-cards-card]' );
		if ( ! text || ! list || ! cards.length ) {
			return;
		}

		const panel = text.parentElement;
		const defaultHtml = text.innerHTML; // keeps the placeholder's line breaks
		const reduced = window.matchMedia( '(prefers-reduced-motion: reduce)' );
		let timer = 0;
		let current = null;

		// Crossfade: fade the panel out, swap the copy, fade back in. Rapid
		// card-to-card movement just retargets the pending swap.
		const show = ( apply, key ) => {
			if ( key === current ) {
				return;
			}
			current = key;
			const swap = () => {
				apply();
				panel.classList.remove( 'is-swapping' );
			};
			clearTimeout( timer );
			if ( reduced.matches ) {
				swap();
				return;
			}
			panel.classList.add( 'is-swapping' );
			timer = setTimeout( swap, 160 );
		};
		const showDefault = () => {
			text.innerHTML = defaultHtml;
			if ( heading ) {
				heading.textContent = '';
				heading.hidden = true;
			}
		};
		const reset = () => {
			cards.forEach( ( c ) => c.classList.remove( 'is-active' ) );
			list.classList.remove( 'has-active' );
			show( showDefault, null );
		};

		cards.forEach( ( card ) => {
			const activate = () => {
				if ( ! hoverable.matches ) {
					return;
				}
				cards.forEach( ( c ) => c.classList.remove( 'is-active' ) );
				card.classList.add( 'is-active' );
				list.classList.add( 'has-active' );
				show( () => {
					if ( card.dataset.description ) {
						text.textContent = card.dataset.description;
					} else {
						text.innerHTML = defaultHtml;
					}
					if ( heading ) {
						heading.textContent = card.dataset.title || '';
						heading.hidden = ! card.dataset.title;
					}
				}, card );
			};
			card.addEventListener( 'mouseenter', activate );
			card.addEventListener( 'focus', activate );
		} );

		list.addEventListener( 'mouseleave', reset );
		list.addEventListener( 'focusout', ( e ) => {
			if ( ! list.contains( e.relatedTarget ) ) {
				reset();
			}
		} );
	} );
}
