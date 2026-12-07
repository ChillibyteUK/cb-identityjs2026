<?php
/**
 * Block template for Logo Grid.
 *
 * A static grid of logos from the block's own gallery: 6 columns on desktop,
 * 4 on tablet, 2 on mobile, each logo centred in its cell with space around it.
 *
 * @package cb-identityjs2026
 */

defined( 'ABSPATH' ) || exit;

$logo_ids = array_values( array_filter( array_map( 'absint', $attributes['logos'] ?? array() ) ) );

if ( ! $logo_ids ) {
	return;
}

// Logo colour: white (default, for dark backgrounds) / black / original. White
// and black flatten every logo to a solid silhouette via a CSS filter, so black
// and white artwork both end up the same colour.
$logo_colour = in_array( $attributes['logoColour'] ?? 'white', array( 'black', 'original' ), true ) ? $attributes['logoColour'] : 'white';

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'logo-grid logo-grid--' . $logo_colour ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="id-container">
		<ul class="logo-grid__grid">
			<?php foreach ( $logo_ids as $logo_id ) : ?>
				<li class="logo-grid__item" data-animate="fade-up">
					<?php
					echo wp_get_attachment_image(
						$logo_id,
						'full',
						false,
						array(
							'class'   => 'logo-grid__logo',
							'alt'     => get_post_meta( $logo_id, '_wp_attachment_image_alt', true ),
							'loading' => 'lazy',
						)
					);
					?>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
