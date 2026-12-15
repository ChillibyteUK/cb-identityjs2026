<?php
/**
 * Block template for Accordion.
 *
 * Collapsible items on native <details>/<summary> (no JavaScript): several can
 * be open at once and all start closed. Each item is a header (number, title,
 * subtitle, chevron) over a Content Builder row, rendered by the shared
 * cb_identityjs2026_content_builder_render_row() so it has the same column
 * layouts and modules. Closed content stays in the DOM, so it is crawlable.
 *
 * @package cb-identityjs2026
 */

defined( 'ABSPATH' ) || exit;

$items = array();
foreach ( (array) ( $attributes['items'] ?? array() ) as $item ) {
	if ( is_array( $item ) && ( '' !== trim( (string) ( $item['title'] ?? '' ) ) ) ) {
		$items[] = $item;
	}
}

if ( ! $items ) {
	return;
}

// Size / weight / colour arrive as the same fs-N / fw-name / palette-slug values
// Content Builder uses; anything else is dropped. Blank = the block's CSS default.
$pick = static function ( $value, $pattern ) {
	$value = trim( (string) $value );
	return preg_match( $pattern, $value ) ? $value : '';
};

$number_classes   = trim( $pick( $attributes['numberFontSize'] ?? '', '/^fs-\d+$/' ) . ' ' . $pick( $attributes['numberFontWeight'] ?? '', '/^fw-[a-z]+$/' ) );
$title_classes    = trim( $pick( $attributes['titleFontSize'] ?? '', '/^fs-\d+$/' ) . ' ' . $pick( $attributes['titleFontWeight'] ?? '', '/^fw-[a-z]+$/' ) );
$subtitle_classes = trim( $pick( $attributes['subtitleFontSize'] ?? '', '/^fs-\d+$/' ) . ' ' . $pick( $attributes['subtitleFontWeight'] ?? '', '/^fw-[a-z]+$/' ) );
$accent_slug      = $pick( $attributes['accentColour'] ?? '', '/^[a-z0-9-]+$/' );
$accent_class     = $accent_slug ? 'has-' . $accent_slug . '-color' : '';

$allowed = static function ( $value, array $choices, $fallback ) {
	$value = (float) $value;
	return in_array( $value, $choices, true ) ? $value : $fallback;
};
$header_pad = $allowed( $attributes['headerPadding'] ?? 0.75, array( 0.5, 0.75, 1.0, 1.5 ), 0.75 );
$body_top   = $allowed( $attributes['bodyPaddingTop'] ?? 1.5, array( 0.0, 0.5, 1.0, 1.5, 2.0 ), 1.5 );
$body_bot   = $allowed( $attributes['bodyPaddingBottom'] ?? 3, array( 1.0, 1.5, 2.0, 3.0, 4.0 ), 3.0 );

// Colours: same handling as Content Builder — a palette background with a
// digit under 600 is a light surface (dark lines + dark text); anything else,
// including no background at all, is this brand's dark default.
$root_classes = array( 'cb-accordion' );
if ( ! empty( $attributes['textColor'] ) ) {
	$root_classes[] = 'has-text-color';
	$root_classes[] = 'has-' . $attributes['textColor'] . '-color';
}
$bg_digit = 0;
if ( ! empty( $attributes['backgroundColor'] ) ) {
	$root_classes[] = 'has-background';
	$root_classes[] = 'has-' . $attributes['backgroundColor'] . '-background-color';
	if ( preg_match( '/(\d+)(?!.*\d)/', $attributes['backgroundColor'], $bg_digit_match ) ) {
		$bg_digit = (int) $bg_digit_match[1];
	}
}
$is_light_surface = $bg_digit && $bg_digit < 600;
$root_classes[]   = $is_light_surface ? 'content-builder--dark-lines' : 'content-builder--light-lines';
$body_classes     = 'cb-accordion__body-inner content-builder ' . ( $is_light_surface ? 'content-builder--dark-lines content-builder--text-dark' : 'content-builder--light-lines content-builder--text-light' );

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => implode( ' ', $root_classes ),
		'style' => sprintf( '--acc-header-pad: %srem; --acc-body-pt: %srem; --acc-body-pb: %srem;', $header_pad, $body_top, $body_bot ),
	)
);
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="id-container cb-accordion__inner">
		<?php foreach ( $items as $item ) : ?>
			<?php
			$prefix   = trim( (string) ( $item['prefix'] ?? '' ) );
			$subtitle = trim( (string) ( $item['subtitle'] ?? '' ) );
			$row      = is_array( $item['row'] ?? null ) ? $item['row'] : array();
			?>
			<details class="cb-accordion__item">
				<summary class="cb-accordion__header">
					<span class="cb-accordion__number <?php echo esc_attr( trim( $number_classes . ' ' . $accent_class ) ); ?>"><?php echo esc_html( $prefix ); ?></span>
					<span class="cb-accordion__heading">
						<span class="cb-accordion__title <?php echo esc_attr( $title_classes ); ?>"><?php echo esc_html( $item['title'] ); ?></span>
						<?php if ( '' !== $subtitle ) : ?>
							<span class="cb-accordion__subtitle <?php echo esc_attr( $subtitle_classes ); ?>"><?php echo esc_html( $subtitle ); ?></span>
						<?php endif; ?>
					</span>
					<span class="cb-accordion__chevron <?php echo esc_attr( $accent_class ); ?>" aria-hidden="true"><?php echo get_icon( 'chevron-down' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- trusted local theme file. ?></span>
				</summary>
				<div class="cb-accordion__body">
					<div class="<?php echo esc_attr( $body_classes ); ?>">
						<?php cb_identityjs2026_content_builder_render_row( $row, false ); ?>
					</div>
				</div>
			</details>
		<?php endforeach; ?>
	</div>
</section>
