<?php
/**
 * Block template for Stat Block.
 *
 * Built from Case Study Key Stats (cb-case-study-key-stats.php, confirmed
 * against cb-identitygroup2026's own _cb_case_study_key_stats.scss) +
 * cb-stats — see identity-global-block-spec.md's Stat Block entry.
 *
 * `layout` replaces the first version's single merged field set — confirmed
 * live against a real case-study usage that the extra intro/prefix/suffix
 * fields were dead weight for the common case (a plain stat/descriptor
 * list, not a counter):
 * - stack: Case Study Key Stats' real shape — full-width rows.
 * - column: CB Stat Hero's shape (cb-identitygroup2026's cb-stat-hero.php +
 *   _cb_stat_hero.scss, confirmed against idtravel-test's /test-4/) — CTA
 *   as the first grid cell (button above message), then one cell per stat
 *   with intro above a prefix/value/suffix stat line. The stat value
 *   animates via data-stat-target count-up (see src/js/stat-count-up.js),
 *   same as the real source. `descriptor` has no equivalent over there and
 *   is no longer offered in the column editor (confirmed live the only
 *   column usage anywhere had it empty on every row) — a descriptor stored
 *   from stack mode is deliberately suppressed in column output (switching
 *   back to stack restores it, the data is never stripped).
 *   `descriptor` remains a real stack field.
 *
 * `pre_title`'s hardcoded "Key Stats" fallback (real source) is dropped —
 * left blank by default, same as every other block that had one (Work
 * Index, Post Grid) — but kept as a real optional field here (not fully
 * migrated to a separate Section Title block) since it's confirmed live to
 * still visually read as part of this block, not a standalone section.
 *
 * The `::before` background gets its own dark scrim layer, not just the
 * bare photo — confirmed live that cb-stats/Key Stats' own translucent
 * rgba(255,255,255,.1) panel alone doesn't hold up against a busy/colourful
 * background image; text needs guaranteed contrast regardless of whatever
 * image gets picked.
 *
 * @package cb-identityjs2026
 */

defined( 'ABSPATH' ) || exit;

$layout_attr          = $attributes['layout'] ?? 'stack';
$layout               = in_array( $layout_attr, array( 'column', 'columns-below' ), true ) ? $layout_attr : 'stack';
// Both counter-card layouts share fields/markup; `columns-below` only moves the intro under the stat (CSS/DOM order).
$is_column            = 'stack' !== $layout;
$intro_below          = 'columns-below' === $layout;
// Trimmed: a stray space or newline left in the field must not render an empty (but padded, bordered) bar.
$pre_title            = trim( wp_strip_all_tags( (string) ( $attributes['preTitle'] ?? '' ) ) );
$background_image_id  = absint( $attributes['backgroundImageId'] ?? 0 );
$stats                = is_array( $attributes['stats'] ?? null ) ? $attributes['stats'] : array();
$cta_message          = $attributes['ctaMessage'] ?? '';
$cta_link_url         = $attributes['ctaLinkUrl'] ?? '';
$cta_link_text        = $attributes['ctaLinkText'] ?? '';
$cta_link_target      = ! empty( $attributes['ctaLinkTarget'] );

$stats = array_values(
	array_filter(
		$stats,
		static function ( $stat ) use ( $is_column ) {
			if ( $is_column ) {
				return ! empty( $stat['value'] ) || ! empty( $stat['intro'] ) || ! empty( $stat['prefix'] ) || ! empty( $stat['suffix'] );
			}
			return ! empty( $stat['value'] ) || ! empty( $stat['descriptor'] );
		}
	)
);

if ( ! $stats ) {
	return;
}

$root_classes = array( 'stat-block', 'stat-block--' . $layout );

// Background behaviour: fixed (default, the original), normal (scrolls with
// the page) or parallax (src/js/hero-parallax.js moves it at its own pace).
$background_mode = in_array( $attributes['backgroundMode'] ?? 'fixed', array( 'normal', 'parallax' ), true ) ? $attributes['backgroundMode'] : 'fixed';
$root_classes[]  = 'stat-block--bg-' . $background_mode;

$background_url = $background_image_id ? wp_get_attachment_image_url( $background_image_id, 'full' ) : '';
// Anchor-aware id + the background photo as an inline custom property (no <style> keyed to a generated id).
$wrapper_args = array( 'class' => implode( ' ', $root_classes ) );
if ( $background_url && 'parallax' === $background_mode ) {
	$wrapper_args['data-hero-parallax'] = '';
}
$style_parts  = array();
if ( $background_url ) {
	$style_parts[] = '--stat-block-bg-url: url(\'' . esc_url( $background_url ) . '\');';
}
// Optional padding choice (rem: 0 / 1.5 / 3 / 5, as Content Builder rows). Unset
// keeps each layout's own default (stack 0 top / 3 bottom, columns 3 / 3).
foreach ( array( 'paddingTop' => '--stat-block-pt', 'paddingBottom' => '--stat-block-pb' ) as $key => $prop ) {
	if ( isset( $attributes[ $key ] ) && is_numeric( $attributes[ $key ] ) ) {
		$pad = (float) $attributes[ $key ];
		if ( in_array( $pad, array( 0.0, 1.5, 3.0, 5.0 ), true ) ) {
			$style_parts[] = $prop . ': ' . $pad . 'rem;';
		}
	}
}
if ( $style_parts ) {
	$wrapper_args['style'] = implode( ' ', $style_parts );
}
list( $instance_id, $wrapper_attributes ) = cb_identityjs2026_block_wrapper( $attributes, 'stat-block-', $wrapper_args );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<?php if ( '' !== $pre_title ) : ?>
		<div class="stat-block__pre-title">
			<div class="id-container"><?php echo esc_html( $pre_title ); ?></div>
		</div>
	<?php endif; ?>

	<div class="stat-block__grid">
		<?php if ( $is_column && ( $cta_message || ( $cta_link_url && $cta_link_text ) ) ) : ?>
			<div class="stat-block__cta-cell">
				<?php if ( $cta_link_url && $cta_link_text ) : ?>
					<a
						href="<?php echo esc_url( $cta_link_url ); ?>"
						class="id-button stat-block__cta"
						<?php echo $cta_link_target ? ' target="_blank" rel="noopener"' : ''; ?>
					>
						<?php echo esc_html( $cta_link_text ); ?>
					</a>
				<?php endif; ?>
				<?php if ( $cta_message ) : ?>
					<div class="stat-block__cta-message"><?php echo esc_html( $cta_message ); ?></div>
				<?php endif; ?>
			</div>
		<?php endif; ?>
		<?php foreach ( $stats as $stat ) : ?>
			<?php
			$intro      = $is_column ? ( $stat['intro'] ?? '' ) : '';
			$prefix     = $is_column ? ( $stat['prefix'] ?? '' ) : '';
			$value      = $stat['value'] ?? '';
			$suffix     = $is_column ? ( $stat['suffix'] ?? '' ) : '';
			// Stack-only: a descriptor typed in stack mode stays stored on the
			// row (switching back restores it) but never outputs in column
			// mode — the hero has no such line.
			$descriptor = $is_column ? '' : ( $stat['descriptor'] ?? '' );
			// Hero parity: a purely numeric value animates via data-stat-target
			// (see stat-count-up.js). Anything else (e.g. legacy rows with the
			// suffix typed into the value itself, "40+") renders statically so
			// existing content never collapses to "0".
			$numeric_value = str_replace( array( ',', ' ' ), '', trim( (string) $value ) );
			$is_numeric    = '' !== $numeric_value && is_numeric( $numeric_value );
			?>
			<div class="stat-block__item">
				<?php if ( $intro && ! $intro_below ) : ?>
					<div class="stat-block__intro"><?php echo esc_html( $intro ); ?></div>
				<?php endif; ?>
				<?php if ( $is_column ) : ?>
					<div class="stat-block__stat">
						<?php if ( '' !== (string) $prefix ) : ?>
							<span class="stat-block__stat-prefix"><?php echo esc_html( $prefix ); ?></span>
						<?php endif; ?>
						<?php if ( $is_numeric ) : ?>
							<span class="stat-block__stat-value" data-stat-target="<?php echo esc_attr( $numeric_value ); ?>">0</span>
						<?php else : ?>
							<span class="stat-block__stat-value"><?php echo esc_html( $value ); ?></span>
						<?php endif; ?>
						<?php if ( '' !== (string) $suffix ) : ?>
							<span class="stat-block__stat-suffix"><?php echo esc_html( $suffix ); ?></span>
						<?php endif; ?>
					</div>
				<?php else : ?>
					<div class="stat-block__value"><?php echo esc_html( $value ); ?></div>
				<?php endif; ?>
				<?php if ( $intro && $intro_below ) : ?>
					<div class="stat-block__intro"><?php echo esc_html( $intro ); ?></div>
				<?php endif; ?>
				<?php if ( $descriptor ) : ?>
					<div class="stat-block__descriptor"><?php echo esc_html( $descriptor ); ?></div>
				<?php endif; ?>
			</div>
		<?php endforeach; ?>
	</div>

	<?php if ( ! $is_column && ( $cta_message || ( $cta_link_url && $cta_link_text ) ) ) : ?>
		<div class="stat-block__cta-row">
			<div class="id-container stat-block__cta-row-inner">
				<?php if ( $cta_message ) : ?>
					<div class="stat-block__cta-message"><?php echo esc_html( $cta_message ); ?></div>
				<?php endif; ?>
				<?php if ( $cta_link_url && $cta_link_text ) : ?>
					<a
						href="<?php echo esc_url( $cta_link_url ); ?>"
						class="id-button stat-block__cta"
						<?php echo $cta_link_target ? ' target="_blank" rel="noopener"' : ''; ?>
					>
						<?php echo esc_html( $cta_link_text ); ?>
					</a>
				<?php endif; ?>
			</div>
		</div>
	<?php endif; ?>
</section>
