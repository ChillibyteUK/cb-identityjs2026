<?php
/**
 * Block template for Content Builder.
 *
 * Built from `cb-content-grid-v2` — see identity-global-block-spec.md's
 * Content Builder entry and content-builder-research.md for the full real-
 * source audit (cb-identity2025 vs cb-identitygroup2026, several genuine
 * divergences found and decided on deliberately, noted inline below where
 * they matter). Built against coda's fuller 13-module-type set.
 *
 * @package cb-identityjs2026
 */

defined( 'ABSPATH' ) || exit;

$rows                = $attributes['rows'] ?? array();
$background_image_id = absint( $attributes['backgroundImageId'] ?? 0 );
$section_classes     = array( 'content-builder' );

// Heading colour (native supports.color.text, skip-serialization — same
// manual-class pattern as Section Title's own render.php, since
// __experimentalSkipSerialization means get_block_wrapper_attributes()
// never auto-applies it). Deliberately scoped to HEADING modules only (see
// ".content-builder.has-text-color .content-builder__h1/h2/h3 { color:
// inherit; }" in content-builder.css) — per explicit instruction, this is
// a manual per-instance override for the heading specifically (e.g. Purple
// 900 for "Result" on a light purple-200 background), independent of the
// BODY text colour below, which is automatic, not manual.
$text_slug = $attributes['textColor'] ?? '';
if ( $text_slug ) {
	$section_classes[] = 'has-text-color';
	$section_classes[] = 'has-' . $text_slug . '-color';
}

// Background colour (native supports.color.background, skip-serialization —
// same reasoning/pattern as Push Panel/Section Title elsewhere in this
// theme). Its slug also drives two other things below: the real source's
// own dark-lines/light-lines divider colour logic, and (new) automatic
// body-text contrast — neither is a manual control, both are derived from
// the same digit read off the slug.
$bg_slug  = $attributes['backgroundColor'] ?? '';
$bg_digit = 0;
if ( $bg_slug ) {
	$section_classes[] = 'has-background';
	$section_classes[] = 'has-' . $bg_slug . '-background-color';

	if ( preg_match( '/(\d+)(?!.*\d)/', $bg_slug, $bg_digit_match ) ) {
		$bg_digit = (int) $bg_digit_match[1];
	}
}

// Divider-line colour — ported from cb-content-grid-v2.php
// (cb-identitygroup2026/blocks/cb-content-grid-v2.php:32-43), then corrected
// to match the SAME dark-by-default reasoning the body-text contrast rule
// below already uses (both read the same bg_digit): a digit under 600 means
// a genuinely light background, needing dark-lines; everything else — a
// digit of 600+, a named dark colour with no digit at all (e.g.
// "primary-black" — confirmed live: identityglobal.com/work/arm-everywhere/'s
// "Approach" section), OR no backgroundColor attribute at all — means a
// dark surface (this brand's own default, inheriting the page's own dark
// background), needing light-lines. The literal ported version only
// special-cased the "primary-black" branch and still defaulted "no
// backgroundColor at all" to dark-lines, so an h2 module's border-block
// went invisible (rgba(13,13,12,.25), near-black) on the Culture page's
// plain default (no backgroundColor set) — same underlying bug as the
// primary-black case, just never extended here.
$line_class = ( $bg_digit && $bg_digit < 600 ) ? 'content-builder--dark-lines' : 'content-builder--light-lines';
$section_classes[] = $line_class;

// Body-text contrast — automatic, not a manual control (per explicit
// instruction: "text color is light on dark backgrounds and dark on light
// backgrounds"). This project's own colour slugs follow a Tailwind-style
// ramp (low digit = light shade, e.g. purple-100 #f1f0ff; high digit =
// dark shade, e.g. purple-900 #2f13ba — confirmed in tokens/identity.css),
// so a digit under 600 means a LIGHT background needing dark text; 600+ or
// no digit at all (a named dark colour like "primary-black", or no
// background set at all, which on this dark-by-default brand still means
// a dark background) all mean a DARK background needing light text — the
// existing default. Only the "light background, low digit" case needs an
// override.
$section_classes[] = ( $bg_digit && $bg_digit < 600 ) ? 'content-builder--text-dark' : 'content-builder--text-light';

$style_declarations = array();

// Driven via a dedicated custom property rather than the "has-text-color
// has-{slug}-color" class pair cascading down to headings by inheritance —
// that approach broke once body text (below) needed to win the SAME
// property on the SAME root element at equal specificity: whichever of
// the two rules loaded last would leak into the other. A custom property
// read directly by the heading rule (content-builder.css) sidesteps the
// whole race. --wp--preset--color--{slug} is WP core's own global custom
// property for a palette colour, always defined at :root regardless of
// which element carries the has-*-color class.
if ( $text_slug ) {
	$style_declarations[] = sprintf( '--content-builder-heading-color: var(--wp--preset--color--%s);', esc_attr( $text_slug ) );
}

// Background video: a Vimeo ID (a pasted vimeo.com URL, or "id/hash" for unlisted videos, is
// also understood). Plays muted, looping, autoplaying behind the rows, covering the section.
$background_vimeo      = '';
$background_vimeo_hash = '';
if ( preg_match( '/(\d{5,})(?:\/([a-f0-9]{6,}))?/i', (string) ( $attributes['backgroundVimeoId'] ?? '' ), $vimeo_match ) ) {
	$background_vimeo      = $vimeo_match[1];
	$background_vimeo_hash = $vimeo_match[2] ?? '';
	// The Privacy Hash field wins over a hash pasted into the ID field.
	$hash_field = trim( (string) ( $attributes['backgroundVimeoHash'] ?? '' ) );
	if ( preg_match( '/^[a-f0-9]{6,}$/i', $hash_field ) ) {
		$background_vimeo_hash = $hash_field;
	}
	$section_classes[]     = 'content-builder--has-background-video';
}

$background_url = $background_image_id ? wp_get_attachment_image_url( $background_image_id, 'full' ) : '';
if ( $background_url ) {
	$style_declarations[] = sprintf( '--_bg-url: url(%s);', esc_url_raw( $background_url ) );
	$section_classes[]    = 'content-builder--has-background-image';
}

$section_style = implode( ' ', $style_declarations );

// Real ACF-block source reads $block['anchor']/$block['id'] (both real,
// documented ACF Blocks conventions — coda's own 2026-08-28 fix prefers
// 'anchor' over 'id' specifically to avoid a collision across a duplicated
// block instance, see content-builder-research.md §3). This is a native
// Gutenberg block, not an ACF Block: $block here is a WP_Block OBJECT, not
// an array, and this project's other blocks don't read it at all — plain
// wp_unique_id() is what Feature Overlay etc. already use, matching that
// same established pattern instead of porting the ACF-specific mechanism.
list( $instance_id, $wrapper_attributes ) = cb_identityjs2026_block_wrapper( $attributes, 'content-builder-', array( 'class' => implode( ' ', $section_classes ) ) );

?>
<section
	<?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>
	<?php echo $section_style ? 'style="' . esc_attr( $section_style ) . '"' : ''; ?>
>
	<?php if ( $background_vimeo ) : ?>
		<div class="content-builder__bg-video" aria-hidden="true">
			<iframe class="content-builder__bg-video-frame" src="<?php echo esc_url( cb_identityjs2026_vimeo_src( $background_vimeo, $background_vimeo_hash, 'background' ) ); ?>" title="" tabindex="-1" loading="lazy" frameborder="0" allow="autoplay; fullscreen"></iframe>
			<?php if ( ! empty( $attributes['backgroundOverlay'] ) ) : ?>
				<div class="content-builder__bg-overlay"></div>
			<?php endif; ?>
		</div>
	<?php endif; ?>
	<div class="id-container">
		<?php foreach ( $rows as $row ) { cb_identityjs2026_content_builder_render_row( $row ); } ?>
	</div>
</section>
