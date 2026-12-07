<?php
/**
 * Block template for Standalone CTA.
 *
 * A self-contained call to action: its own background image, title, content
 * and button (the theme's .id-button). Unlike CB CTA it reads nothing from
 * Site-Wide Settings and has no clipped foreground image. `textColour`
 * ('dark' = black text, 'light' = white) is a plain choice so it works over a
 * light or dark photo. Title/content sizing reuses CB CTA's tokens.
 *
 * @package cb-identityjs2026
 */

defined( 'ABSPATH' ) || exit;

$cta_title   = trim( (string) ( $attributes['title'] ?? '' ) );
$content     = trim( (string) ( $attributes['content'] ?? '' ) );
$link_url    = trim( (string) ( $attributes['linkUrl'] ?? '' ) );
$link_text   = trim( (string) ( $attributes['linkText'] ?? '' ) );
$link_target = ! empty( $attributes['linkTarget'] );
$tone        = 'light' === ( $attributes['textColour'] ?? 'dark' ) ? 'light' : 'dark';
$bg_id       = absint( $attributes['backgroundId'] ?? 0 );

if ( '' === $cta_title && '' === $content && ! ( $link_url && $link_text ) ) {
	return;
}

$background_url = $bg_id ? wp_get_attachment_image_url( $bg_id, 'full' ) : '';

$wrapper_args = array( 'class' => 'standalone-cta standalone-cta--' . $tone );
if ( $background_url ) {
	$wrapper_args['class'] .= ' standalone-cta--has-image';
	$wrapper_args['style']  = '--standalone-cta-bg: url(\'' . esc_url( $background_url ) . '\');';
}
list( $instance_id, $wrapper_attributes ) = cb_identityjs2026_block_wrapper( $attributes, 'standalone-cta-', $wrapper_args );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="id-container standalone-cta__inner">
		<div class="standalone-cta__body">
			<?php if ( $cta_title ) : ?>
				<h2 class="standalone-cta__title"><?php echo wp_kses_post( nl2br( esc_html( $cta_title ) ) ); ?></h2>
			<?php endif; ?>
			<?php if ( $content ) : ?>
				<div class="standalone-cta__content"><?php echo wp_kses_post( nl2br( esc_html( $content ) ) ); ?></div>
			<?php endif; ?>
			<?php if ( $link_url && $link_text ) : ?>
				<div class="standalone-cta__button">
					<a href="<?php echo esc_url( $link_url ); ?>" class="id-button"<?php echo $link_target ? ' target="_blank" rel="noopener"' : ''; ?>>
						<?php echo esc_html( $link_text ); ?>
					</a>
				</div>
			<?php endif; ?>
		</div>
	</div>
</section>
