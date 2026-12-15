<?php
/**
 * Block template for Jump Links.
 *
 * A ruled strip of in-page links (4 columns on desktop). Each is a title and an
 * HTML anchor ("#name") to a block further down the page; the arrow turns to
 * point down on hover. Targets land clear of the fixed header via the
 * root scroll-padding-top (src/css/site/identity.css), so no per-block marker is needed.
 *
 * @package cb-identityjs2026
 */

defined( 'ABSPATH' ) || exit;

$links = array();

foreach ( (array) ( $attributes['links'] ?? array() ) as $row ) {
	$title  = trim( (string) ( $row['title'] ?? '' ) );
	$anchor = ltrim( trim( (string) ( $row['anchor'] ?? '' ) ), '#' );

	if ( '' === $title || '' === $anchor ) {
		continue;
	}

	$links[] = array(
		'title'  => $title,
		'anchor' => preg_replace( '/[^A-Za-z0-9_\-:.]/', '-', $anchor ),
	);
}

if ( ! $links ) {
	return;
}

$root_classes = array( 'jump-links' );
if ( ! empty( $attributes['textColor'] ) ) {
	$root_classes[] = 'has-text-color';
	$root_classes[] = 'has-' . $attributes['textColor'] . '-color';
}
if ( ! empty( $attributes['backgroundColor'] ) ) {
	$root_classes[] = 'has-background';
	$root_classes[] = 'has-' . $attributes['backgroundColor'] . '-background-color';
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => implode( ' ', $root_classes ) ) );
?>
<nav <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?> aria-label="<?php echo esc_attr( cb_identityjs2026_pll_string( 'On this page' ) ); ?>">
	<div class="id-container jump-links__inner">
		<ul class="jump-links__list">
			<?php foreach ( $links as $index => $link ) : ?>
				<li class="jump-links__item" data-animate="fade-up" data-animate-delay="<?php echo esc_attr( ( $index % 4 ) * 100 ); ?>">
					<a class="jump-links__link" href="#<?php echo esc_attr( $link['anchor'] ); ?>">
						<span class="jump-links__title"><?php echo esc_html( $link['title'] ); ?></span>
						<span class="jump-links__arrow" aria-hidden="true"><?php echo get_icon( 'arrow-n600' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- trusted local theme file. ?></span>
					</a>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
</nav>
