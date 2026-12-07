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

		const show = ( value, title = '' ) => {
			text.textContent = value;
			if ( heading ) {
				heading.textContent = title;
				heading.hidden = ! title;
			}
		};
		const reset = () => {
			cards.forEach( ( c ) => c.classList.remove( 'is-active' ) );
			show( text.dataset.default || '' );
		};

		cards.forEach( ( card ) => {
			const activate = () => {
				if ( ! hoverable.matches ) {
					return;
				}
				cards.forEach( ( c ) => c.classList.remove( 'is-active' ) );
				card.classList.add( 'is-active' );
				show( card.dataset.description || text.dataset.default || '', card.dataset.title || '' );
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
