<?php
/**
 * Block template for 3 Col Nav Cards.
 *
 * Title full width, then a 40:60 row: placeholder text on the left, three
 * columns of image cards on the right. Hovering/focusing a card swaps the
 * placeholder for that card's panel title + description (src/js/nav-cards.js). Colours
 * come from supports.color (serialization skipped, so classes are built by
 * hand as in Section Title); unset = brand --col-bg / --col-text.
 *
 * @package cb-identityjs2026
 */

defined( 'ABSPATH' ) || exit;

$title       = trim( (string) ( $attributes['title'] ?? '' ) );
// Main title size / weight: fs-N / fw-name classes (same values as Content Builder); blank = the h2 default.
$title_classes = trim(
	( preg_match( '/^fs-\d+$/', (string) ( $attributes['titleFontSize'] ?? '' ) ) ? $attributes['titleFontSize'] : '' ) . ' ' .
	( preg_match( '/^fw-[a-z]+$/', (string) ( $attributes['titleFontWeight'] ?? '' ) ) ? $attributes['titleFontWeight'] : '' )
);
$placeholder = trim( (string) ( $attributes['placeholder'] ?? '' ) );
$cards       = array_values(
	array_filter(
		is_array( $attributes['cards'] ?? null ) ? $attributes['cards'] : array(),
		static function ( $card ) {
			return ! empty( $card['linkText'] ) || ! empty( $card['cardTitle'] ) || ! empty( $card['image'] );
		}
	)
);

if ( ! $cards ) {
	return;
}

$root_classes = array( 'nav-cards' );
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
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="id-container nav-cards__inner">
		<?php if ( $title ) : ?>
			<h2 class="nav-cards__heading <?php echo esc_attr( $title_classes ); ?>"><?php echo esc_html( $title ); ?></h2>
		<?php endif; ?>
		<div class="nav-cards__row">
			<div class="nav-cards__intro">
				<h3 class="nav-cards__intro-title" data-nav-cards-title hidden></h3>
				<div class="nav-cards__intro-text" data-nav-cards-text data-default="<?php echo esc_attr( $placeholder ); ?>"><?php echo nl2br( esc_html( $placeholder ) ); ?></div>
			</div>
			<div class="nav-cards__cards">
				<?php
				foreach ( $cards as $card_index => $card ) :
					$url         = trim( (string) ( $card['link'] ?? '' ) );
					// The link's title is the title printed on the card; the separate
					// "Panel Title" heads the description in the left panel on hover.
					$card_title  = trim( (string) ( $card['linkText'] ?? '' ) );
					$panel_title = trim( (string) ( $card['cardTitle'] ?? '' ) );
					if ( '' === $card_title ) {
						$card_title = $panel_title;
					}
					if ( '' === $panel_title ) {
						$panel_title = $card_title;
					}
					$description = trim( (string) ( $card['description'] ?? '' ) );
					$image_id    = absint( $card['image'] ?? 0 );
					$tag         = $url ? 'a' : 'div';
					$new_tab     = $url && ! empty( $card['linkTarget'] );
					?>
					<<?php echo $tag; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- fixed 'a'/'div'. ?>
						class="nav-cards__card"
						data-nav-cards-card
						data-animate="fade-up"
						data-animate-delay="<?php echo esc_attr( ( $card_index % 3 ) * 100 ); ?>"
						data-title="<?php echo esc_attr( $panel_title ); ?>"
						data-description="<?php echo esc_attr( $description ); ?>"
						<?php if ( $url ) : ?>
							href="<?php echo esc_url( $url ); ?>"
							<?php echo $new_tab ? 'target="_blank" rel="noopener"' : ''; ?>
						<?php else : ?>
							tabindex="0"
						<?php endif; ?>
					>
						<span class="nav-cards__card-media">
							<?php
							if ( $image_id ) {
								echo wp_get_attachment_image( $image_id, 'large', false, array( 'class' => 'nav-cards__card-image' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
							}
							?>
						</span>
						<span class="nav-cards__card-title">
							<span class="nav-cards__card-title-text"><?php echo esc_html( $card_title ); ?></span>
							<span class="nav-cards__card-arrow"><?php echo get_icon( 'arrow-n600' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- trusted local theme file. ?></span>
						</span>
					</<?php echo $tag; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
				<?php endforeach; ?>
			</div>
		</div>
	</div>
</section>
