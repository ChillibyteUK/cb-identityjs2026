<?php
/**
 * Block template for Radial Infographic.
 *
 * Left: title (h2) + rich content. Right: a centre circle with up to 12 items
 * spread evenly around an outer circle, joined by radial lines. Item 1 is at
 * 12 o'clock and the rest run clockwise. Labels sit just outside their dot:
 * left of centre they are right-aligned, right of centre left-aligned, and
 * the top/bottom ones centred. All geometry is computed here and handed to the
 * CSS as container-width units (cqw), so the whole figure scales with its box.
 *
 * @package cb-identityjs2026
 */

defined( 'ABSPATH' ) || exit;

$title        = trim( (string) ( $attributes['title'] ?? '' ) );
$left_content = trim( (string) ( $attributes['leftContent'] ?? '' ) );
// Size / weight arrive as the same fs-N / fw-name utility classes Content
// Builder uses (blank = the block's own CSS default); anything else is dropped.
$cb_class = static function ( $value, $pattern ) {
	$value = trim( (string) $value );
	return preg_match( $pattern, $value ) ? $value : '';
};

$title_classes   = trim( implode( ' ', array_filter( array(
	$cb_class( $attributes['titleFontSize'] ?? '', '/^fs-\d+$/' ),
	$cb_class( $attributes['titleFontWeight'] ?? '', '/^fw-[a-z]+$/' ),
	preg_match( '/^[a-z0-9-]+$/', (string) ( $attributes['titleColour'] ?? '' ) ) && '' !== $attributes['titleColour'] ? 'has-' . $attributes['titleColour'] . '-color' : '',
) ) ) );
$content_classes = trim( implode( ' ', array_filter( array(
	$cb_class( $attributes['leftContentFontSize'] ?? '', '/^fs-\d+$/' ),
	$cb_class( $attributes['leftContentFontWeight'] ?? '', '/^fw-[a-z]+$/' ),
) ) ) );
$centre_text  = trim( (string) ( $attributes['centreText'] ?? '' ) );
$left_align   = 'top' === ( $attributes['leftAlign'] ?? 'middle' ) ? 'top' : 'middle';

$items = array();
foreach ( (array) ( $attributes['items'] ?? array() ) as $row ) {
	$text = trim( (string) ( $row['item'] ?? '' ) );
	if ( '' !== $text ) {
		$items[] = $text;
	}
}
$items = array_slice( $items, 0, 12 );

if ( ! $title && ! $left_content && ! $items && ! $centre_text ) {
	return;
}

$root_classes = array( 'radial-infographic', 'radial-infographic--align-' . $left_align );
if ( ! empty( $attributes['textColor'] ) ) {
	$root_classes[] = 'has-text-color';
	$root_classes[] = 'has-' . $attributes['textColor'] . '-color';
}
if ( ! empty( $attributes['backgroundColor'] ) ) {
	$root_classes[] = 'has-background';
	$root_classes[] = 'has-' . $attributes['backgroundColor'] . '-background-color';
}

// Outer-circle radius, in cqw (percent of the figure's width). The gap is how
// far a label's anchor sits outside the dot.
$radius = 24;
$gap    = 1.6;
$count  = count( $items );

// Radius and gap also go to the CSS as plain numbers (--ri-radius / --ri-gap) so
// "Top" alignment can line the text up with the top label.
if ( $items ) {
	$root_classes[] = 'radial-infographic--has-items';
}

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => implode( ' ', $root_classes ),
		'style' => '--ri-radius: ' . $radius . '; --ri-gap: ' . $gap,
	)
);

?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="id-container radial-infographic__inner">
		<div class="radial-infographic__text">
			<?php if ( $title ) : ?>
				<h2 class="radial-infographic__title <?php echo esc_attr( $title_classes ); ?>"><?php echo esc_html( $title ); ?></h2>
			<?php endif; ?>
			<?php if ( $left_content ) : ?>
				<div class="radial-infographic__content <?php echo esc_attr( $content_classes ); ?>"><?php echo do_shortcode( wp_kses_post( $left_content ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_kses_post() sanitizes first; do_shortcode() only expands already-registered, trusted shortcodes. ?></div>
			<?php endif; ?>
		</div>

		<?php if ( $items || $centre_text ) : ?>
			<div class="radial-infographic__figure-wrap">
				<div class="radial-infographic__figure" style="--ri-r: <?php echo esc_attr( $radius ); ?>cqw">
					<span class="radial-infographic__ring" aria-hidden="true"></span>
					<?php foreach ( $items as $index => $text ) : ?>
						<span class="radial-infographic__spoke" aria-hidden="true" style="--ri-i: <?php echo esc_attr( $index ); ?>; --ri-a: <?php echo esc_attr( round( rad2deg( -M_PI_2 + ( 2 * M_PI * $index / $count ) ), 3 ) ); ?>deg"></span>
					<?php endforeach; ?>
					<?php if ( $centre_text ) : ?>
						<div class="radial-infographic__centre"><span><?php echo esc_html( $centre_text ); ?></span></div>
					<?php endif; ?>
					<ul class="radial-infographic__items"<?php echo $centre_text ? ' aria-label="' . esc_attr( $centre_text ) . '"' : ''; ?>>
						<?php
						foreach ( $items as $index => $text ) :
							$angle = -M_PI_2 + ( 2 * M_PI * $index / $count );
							$cos   = cos( $angle );
							$sin   = sin( $angle );
							// Side decides alignment: |cos| < 0.2 is top/bottom (centred).
							if ( abs( $cos ) < 0.2 ) {
								$side = $sin < 0 ? 'top' : 'bottom';
							} else {
								$side = $cos > 0 ? 'right' : 'left';
							}
							$style = sprintf(
								'--ri-x: %scqw; --ri-y: %scqw; --ri-lx: %scqw; --ri-ly: %scqw',
								round( $radius * $cos, 3 ),
								round( $radius * $sin, 3 ),
								round( ( $radius + $gap ) * $cos, 3 ),
								round( ( $radius + $gap ) * $sin, 3 )
							);
							?>
							<li class="radial-infographic__item radial-infographic__item--<?php echo esc_attr( $side ); ?>" style="<?php echo esc_attr( $style ); ?>" data-animate="fade-up" data-animate-delay="<?php echo esc_attr( 300 + $index * 80 ); ?>">
								<span class="radial-infographic__dot" aria-hidden="true"></span>
								<span class="radial-infographic__label"><?php echo esc_html( $text ); ?></span>
							</li>
						<?php endforeach; ?>
					</ul>
				</div>
			</div>
		<?php endif; ?>
	</div>
</section>
