<?php
/**
 * Block template for Gantt.
 *
 * Events (start/end quarter, colour, title, detail) as bars on a quarter grid,
 * milestones above it, year columns derived from whatever is used, and a key
 * built from the colours in use (a colour with no key title/description shows
 * no chip). The chart scrolls sideways when it doesn't fit.
 *
 * @package cb-identityjs2026
 */

defined( 'ABSPATH' ) || exit;

// A year + quarter as one running index (year * 4 + quarter - 1); null if unusable.
$gantt_q = static function ( $year, $quarter ) {
	$year    = (int) $year;
	$quarter = (int) $quarter;
	if ( $year < 1900 || $year > 2200 || $quarter < 1 || $quarter > 4 ) {
		return null;
	}
	return $year * 4 + $quarter - 1;
};
$gantt_slug = static function ( $value ) {
	$value = trim( (string) $value );
	return preg_match( '/^[a-z0-9-]+$/', $value ) ? $value : '';
};

$events = array();
foreach ( (array) ( $attributes['events'] ?? array() ) as $event ) {
	if ( ! is_array( $event ) ) {
		continue;
	}
	$start = $gantt_q( $event['startYear'] ?? 0, $event['startQuarter'] ?? 0 );
	$end   = $gantt_q( $event['endYear'] ?? 0, $event['endQuarter'] ?? 0 );
	if ( null === $start || null === $end || '' === trim( (string) ( $event['title'] ?? '' ) ) ) {
		continue;
	}
	$events[] = array(
		'title'  => (string) $event['title'],
		'detail' => (string) ( $event['detail'] ?? '' ),
		'colour' => $gantt_slug( $event['colour'] ?? '' ),
		'start'  => min( $start, $end ),
		'end'    => max( $start, $end ),
	);
}

$milestones = array();
foreach ( (array) ( $attributes['milestones'] ?? array() ) as $milestone ) {
	if ( ! is_array( $milestone ) ) {
		continue;
	}
	$at = $gantt_q( $milestone['year'] ?? 0, $milestone['quarter'] ?? 0 );
	if ( null === $at || '' === trim( (string) ( $milestone['title'] ?? '' ) ) ) {
		continue;
	}
	$milestones[] = array(
		'title' => (string) $milestone['title'],
		'date'  => (string) ( $milestone['date'] ?? '' ),
		'at'    => $at,
	);
}

if ( ! $events && ! $milestones ) {
	return;
}

// Range: from Q1 of the earliest year to the end of the half-year holding the latest quarter.
$all   = array_merge( wp_list_pluck( $events, 'start' ), wp_list_pluck( $events, 'end' ), wp_list_pluck( $milestones, 'at' ) );
$first = (int) floor( min( $all ) / 4 ) * 4;
$last  = max( $all );
$last  = (int) floor( $last / 2 ) * 2 + 1;
$cols  = $last - $first + 1;
$years = array();
for ( $q = $first; $q <= $last; $q += 4 ) {
	$years[ (int) floor( $q / 4 ) ] = min( 4, $last - $q + 1 );
}

$year_slug  = $gantt_slug( $attributes['yearColour'] ?? '' );
$year_style = $year_slug ? 'var(--wp--preset--color--' . $year_slug . ')' : 'var(--wp--preset--color--purple-900, #2f13ba)';

$root_classes = array( 'gantt' );
if ( ! empty( $attributes['textColor'] ) ) {
	$root_classes[] = 'has-text-color';
	$root_classes[] = 'has-' . $attributes['textColor'] . '-color';
}
if ( ! empty( $attributes['backgroundColor'] ) ) {
	$root_classes[] = 'has-background';
	$root_classes[] = 'has-' . $attributes['backgroundColor'] . '-background-color';
}
$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => implode( ' ', $root_classes ),
		'style' => sprintf( '--g-cols:%d;--g-years:%d;--g-year-bg:%s;', $cols, count( $years ), $year_style ),
	)
);

$q_label = static function ( $q ) {
	return 'Q' . ( $q % 4 + 1 ) . ' ' . (int) floor( $q / 4 );
};

// Key: one entry per colour used, only when it has a title or description.
$key_text = array();
foreach ( (array) ( $attributes['keys'] ?? array() ) as $key ) {
	if ( is_array( $key ) ) {
		$key_text[ $gantt_slug( $key['colour'] ?? '' ) ] = array(
			trim( (string) ( $key['title'] ?? '' ) ),
			trim( (string) ( $key['description'] ?? '' ) ),
		);
	}
}
$key_items = array();
foreach ( array_unique( wp_list_pluck( $events, 'colour' ) ) as $colour ) {
	$text = $key_text[ $colour ] ?? array( '', '' );
	if ( '' !== $text[0] || '' !== $text[1] ) {
		$key_items[] = array( $colour, $text[0], $text[1] );
	}
}
$colour_css = static function ( $slug ) {
	return $slug ? 'var(--wp--preset--color--' . $slug . ')' : 'var(--col-accent)';
};
$footnote = trim( (string) ( $attributes['footnote'] ?? '' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="id-container gantt__inner">
		<div class="gantt__frame">
			<div class="gantt__scroll" tabindex="0" role="region" aria-label="<?php echo esc_attr( cb_identityjs2026_pll_string( 'Timeline' ) ); ?>">
				<div class="gantt__chart">
					<?php if ( $milestones ) : ?>
						<ol class="gantt__milestones">
							<?php foreach ( $milestones as $m ) : ?>
								<?php
								$col   = $m['at'] - $first + 1;
								$late  = $col + 3 > $cols + 1;
								$style = $late ? sprintf( 'grid-column:%d / %d', max( 1, $cols - 2 ), $cols + 1 ) : sprintf( 'grid-column:%d / span 3', $col );
								?>
								<li class="gantt__milestone<?php echo $late ? ' is-end' : ''; ?>" style="<?php echo esc_attr( $style ); ?>">
									<span class="gantt__milestone-title"><?php echo esc_html( $m['title'] ); ?></span>
									<span class="gantt__milestone-date"><?php echo esc_html( '' !== trim( $m['date'] ) ? $m['date'] : $q_label( $m['at'] ) ); ?></span>
								</li>
							<?php endforeach; ?>
						</ol>
					<?php endif; ?>

					<div class="gantt__years" aria-hidden="true">
						<?php $y_n = 0; foreach ( $years as $year => $span ) : ?>
							<span class="gantt__year" style="grid-column: span <?php echo (int) $span; ?>;--g-n:<?php echo $y_n++; ?>"><?php echo (int) $year; ?></span>
						<?php endforeach; ?>
					</div>

					<?php foreach ( $events as $e_index => $e ) : ?>
						<?php
						$s     = $e['start'] - $first + 1;
						$t     = $e['end'] - $first + 2;
						$right = ( $s - 1 ) / $cols > 0.85;
						?>
						<div class="gantt__row" style="--g-i:<?php echo (int) $e_index; ?>">
							<span class="gantt__bar" aria-hidden="true" style="grid-column:<?php echo (int) $s; ?> / <?php echo (int) $t; ?>;background-color:<?php echo esc_attr( $colour_css( $e['colour'] ) ); ?>"></span>
							<div class="gantt__label<?php echo $right ? ' is-end' : ''; ?>" style="grid-column:<?php echo $right ? '1 / ' . (int) $t : (int) $s . ' / -1'; ?>">
								<span class="gantt__event-title"><?php echo esc_html( $e['title'] ); ?></span>
								<?php if ( '' !== trim( $e['detail'] ) ) : ?>
									<span class="gantt__event-detail"><?php echo esc_html( $e['detail'] ); ?></span>
								<?php endif; ?>
								<span class="screen-reader-text"><?php echo esc_html( $q_label( $e['start'] ) . ' – ' . $q_label( $e['end'] ) ); ?></span>
							</div>
						</div>
					<?php endforeach; ?>
				</div>
			</div>
			<span class="gantt__hint" aria-hidden="true"><?php echo get_icon( 'arrow-n600' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- trusted local theme file. ?></span>
		</div>

		<?php if ( $key_items ) : ?>
			<ul class="gantt__key">
				<?php foreach ( $key_items as $item ) : ?>
					<li class="gantt__key-item">
						<span class="gantt__chip" aria-hidden="true" style="background-color:<?php echo esc_attr( $colour_css( $item[0] ) ); ?>"></span>
						<span>
							<?php if ( '' !== $item[1] ) : ?>
								<strong><?php echo esc_html( $item[1] ); ?></strong>
							<?php endif; ?>
							<?php echo esc_html( $item[2] ); ?>
						</span>
					</li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>

		<?php if ( '' !== $footnote ) : ?>
			<p class="gantt__footnote"><?php echo esc_html( $footnote ); ?></p>
		<?php endif; ?>
	</div>
</section>
