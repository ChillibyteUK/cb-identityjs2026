/**
 * Real, confirmed choices — see content-builder-research.md for the source
 * audit. fs-800/fs-950 are deliberately excluded from every list below:
 * neither has a real, working `--fs-*` token in the current source
 * (cb-identitygroup2026/_tokens.scss), so offering them would just be a
 * dead select option (confirmed: fs-950 is the one real source itself
 * still offers despite it resolving to nothing). fs-300 DOES have a real
 * token in this project (tokens.css/tokens/identity.css) and is offered
 * in TEXT_FS_OPTIONS as the default text-module size.
 */

export const COLUMN_LAYOUT_OPTIONS = [
	{ label: 'Full Width', value: '12' },
	{ label: 'Two Columns (50/50)', value: '6-6' },
	{ label: 'One Third / Two Thirds', value: '4-8' },
	{ label: 'Two Thirds / One Third', value: '8-4' },
	{ label: 'Seven Twelfths / Five Twelfths', value: '7-5' },
	{ label: 'Five Twelfths / Seven Twelfths', value: '5-7' },
	{ label: 'Three Columns', value: '4-4-4' },
	{ label: 'Four Columns', value: '3-3-3-3' },
	{ label: 'One Quarter / Half / One Quarter', value: '3-6-3' },
	{ label: 'Half / One Quarter / One Quarter', value: '6-3-3' },
	{ label: 'One Quarter / One Quarter / Half', value: '3-3-6' },
];

export const MODULE_TYPE_OPTIONS = [
	{ label: 'Heading (H1)', value: 'h1' },
	{ label: 'Heading (H2)', value: 'h2' },
	{ label: 'Heading (H3)', value: 'h3' },
	{ label: 'Text', value: 'text' },
	{ label: 'List', value: 'list' },
	{ label: 'Stats', value: 'stats' },
	{ label: 'Quote', value: 'quote' },
	{ label: 'Links', value: 'links' },
	{ label: 'Logo Grid', value: 'logo_grid' },
	{ label: 'Image', value: 'image' },
	{ label: 'Video', value: 'video' },
	{ label: 'Q&A (no Schema)', value: 'qa' },
	{ label: 'FAQ', value: 'faq' },
	{ label: 'Button', value: 'button' },
	{ label: 'Code (HTML)', value: 'code' },
	{ label: 'Divider', value: 'divider' },
	{ label: 'Empty', value: 'empty' },
];

export const FW_OPTIONS = [
	{ label: 'Light', value: 'fw-light' },
	{ label: 'Regular', value: 'fw-regular' },
	{ label: 'Book', value: 'fw-book' },
	{ label: 'Semibold', value: 'fw-semibold' },
];

const fsOption = ( slug ) => ( { label: slug, value: slug } );

export const HEADING_FS_OPTIONS = [ 'fs-200', 'fs-300', 'fs-400', 'fs-500', 'fs-600', 'fs-700', 'fs-850', 'fs-875', 'fs-900' ].map( fsOption );
export const TEXT_FS_OPTIONS = [ 'fs-100', 'fs-200', 'fs-300', 'fs-400', 'fs-500', 'fs-600', 'fs-700', 'fs-850' ].map( fsOption );
export const LIST_FS_OPTIONS = [ 'fs-100', 'fs-200', 'fs-300', 'fs-400', 'fs-500' ].map( fsOption );
export const STATS_FS_OPTIONS = TEXT_FS_OPTIONS;

/**
 * Applied when a module is first switched to a heading type (see
 * ModuleEditor.js) — `showLines` / `color` are only set when present here.
 * Existing saved modules are never touched; these only seed new ones.
 */
export const HEADING_DEFAULTS = {
	h1: { fontSize: 'fs-850', fontWeight: 'fw-semibold' },
	h2: { fontSize: 'fs-850', fontWeight: 'fw-light', showLines: false },
	h3: { fontSize: 'fs-300', fontWeight: 'fw-book', color: 'white' },
};

export const IMAGE_ASPECT_RATIO_OPTIONS = [
	{ label: 'Native', value: 'native' },
	{ label: '21:9', value: '21x9' },
	{ label: '16:9', value: '16x9' },
	{ label: '3:2', value: '3x2' },
	{ label: '4:3', value: '4x3' },
	{ label: '5:4', value: '5x4' },
	{ label: '1:1', value: '1x1' },
	{ label: '2:3 (portrait)', value: '2x3' },
	{ label: '9:16 (portrait)', value: '9x16' },
];

export const IMAGE_SIZE_OPTIONS = [
	{ label: 'Cover', value: 'cover' },
	{ label: 'Contain', value: 'contain' },
];

/**
 * @return {string} A short id, unique enough among sibling rows/modules —
 * same shape as RepeaterField's own generateRowId(), duplicated here since
 * it isn't exported and this block manages its own nested row arrays
 * (rows, and modules within each row) rather than using RepeaterField for
 * them directly.
 */
export function generateId() {
	return `id-${ Date.now().toString( 36 ) }-${ Math.random().toString( 36 ).slice( 2, 8 ) }`;
}

export function emptyModule() {
	return {
		id: generateId(),
		moduleType: 'text',
		headingText: '',
		headingFontSize: '',
		headingFontWeight: '',
		headingColor: '',
		headingShowLines: false,
		textContent: '',
		textFontSize: 'fs-200',
		textFontWeight: 'fw-regular',
		listContent: '',
		listFontSize: 'fs-200',
		listFontWeight: 'fw-regular',
		statsRows: [],
		quoteText: '',
		quoteLinkText: '',
		quoteLinkUrl: '',
		quoteLinkTarget: false,
		linksRows: [],
		logoGridRows: [],
		imageId: 0,
		imageAspectRatio: 'native',
		imageSize: 'cover',
		imageMotion: 'normal',
		videoUrl: '',
		qaRows: [],
		qaLeadFirst: false,
		qaLargeLeft: false,
		faqRows: [],
		buttonLinkText: '',
		buttonLinkUrl: '',
		buttonLinkTarget: false,
		ctaText: '',
		codeContent: '',
		emptyHeight: 0,
	};
}

export function emptyColumn() {
	return {
		id: generateId(),
		modules: [ emptyModule() ],
	};
}

/**
 * Row top/bottom padding choices, in rem. 1.5 and 3 are the old on/off
 * toggles' own values (--space-4 / --space-5), so rows saved with the legacy
 * hasPaddingTop/hasPaddingBottom booleans map straight onto them.
 */
export const IMAGE_BLEED_OPTIONS = [
	{ label: 'None', value: 'none' },
	{ label: 'Top & bottom', value: 'vertical' },
	{ label: 'To edge', value: 'edge' },
];

export const IMAGE_MOTION_OPTIONS = [
	{ label: 'Normal', value: 'normal' },
	{ label: 'Fixed', value: 'fixed' },
	{ label: 'Parallax', value: 'parallax' },
];

export const ROW_PADDING_OPTIONS = [ 0, 1.5, 3, 5 ].map( ( value ) => ( { label: String( value ), value: String( value ) } ) );

/**
 * A row's current padding in rem: the explicit paddingTop/paddingBottom if
 * set, otherwise derived from the legacy boolean (true = 1.5 top / 3 bottom).
 *
 * @param {Object} row
 * @param {'Top'|'Bottom'} side
 * @return {number}
 */
export function getRowPadding( row, side ) {
	const explicit = row[ `padding${ side }` ];
	if ( explicit !== undefined && explicit !== null && explicit !== '' ) {
		return Number( explicit );
	}
	return row[ `hasPadding${ side }` ] ? ( 'Top' === side ? 1.5 : 3 ) : 0;
}

export function emptyRow() {
	return {
		id: generateId(),
		columnLayout: '12',
		paddingTop: 1.5,
		paddingBottom: 1.5,
		columns: [ emptyColumn() ],
	};
}

/**
 * A row's columns — each a list of stacked modules (see RowEditor.js's own
 * header comment for why that grouping exists). Falls back to one empty
 * column only for a genuinely new row with nothing saved yet; there's no
 * legacy flat-`modules`-shape reader here — this theme has no real
 * published content, so every row already saved on this install was
 * migrated to `columns` directly (one-off wp-cli script) rather than this
 * theme carrying a dual-shape reader indefinitely.
 *
 * @param {Object} row
 * @return {Object[]} Array of `{ id, modules }` columns.
 */
export function normalizeRowColumns( row ) {
	return Array.isArray( row.columns ) && row.columns.length ? row.columns : [ emptyColumn() ];
}
