import { __ } from '@wordpress/i18n';
import { RichText, MediaUpload, MediaUploadCheck, ColorPalette, store as blockEditorStore } from '@wordpress/block-editor';
import { TextControl, TextareaControl, SelectControl, ToggleControl, RadioControl, Button, Dropdown, ColorIndicator } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import RepeaterField from '../../_shared/RepeaterField';
import {
	MODULE_TYPE_OPTIONS,
	IMAGE_MOTION_OPTIONS,
	IMAGE_BLEED_OPTIONS,
	FW_OPTIONS,
	HEADING_FS_OPTIONS,
	TEXT_FS_OPTIONS,
	LIST_FS_OPTIONS,
	STATS_FS_OPTIONS,
	HEADING_DEFAULTS,
	IMAGE_ASPECT_RATIO_OPTIONS,
	IMAGE_SIZE_OPTIONS,
	generateId,
} from './constants';

/**
 * One module's field set — dispatches on `module.moduleType`. Real field
 * shapes/choices confirmed against both cb-identity2025 and
 * cb-identitygroup2026's cb-content-grid-v2 (see content-builder-research.md;
 * this project builds against coda's fuller 13-type set — h1/stats are
 * coda-only additions, and has_padding likewise, per that research).
 *
 * @param {Object}   props
 * @param {Object}   props.module
 * @param {Function} props.updateModule ( patch ) => void
 */
export default function ModuleEditor( { module: mod, updateModule } ) {
	return (
		<div className="cb-identityjs2026-content-builder-module">
			<SelectControl
				label={ __( 'Module Type', 'cb-identityjs2026' ) }
				value={ mod.moduleType }
				options={ MODULE_TYPE_OPTIONS }
				onChange={ ( value ) => {
					const patch = { moduleType: value };
					if ( [ 'h1', 'h2', 'h3' ].includes( value ) && ! mod.headingFontSize ) {
						patch.headingFontSize = HEADING_DEFAULTS[ value ].fontSize;
						patch.headingFontWeight = HEADING_DEFAULTS[ value ].fontWeight;
						if ( undefined !== HEADING_DEFAULTS[ value ].showLines ) {
							patch.headingShowLines = HEADING_DEFAULTS[ value ].showLines;
						}
						if ( HEADING_DEFAULTS[ value ].color && ! mod.headingColor ) {
							patch.headingColor = HEADING_DEFAULTS[ value ].color;
						}
					}
					updateModule( patch );
				} }
			/>

			{ [ 'h1', 'h2', 'h3' ].includes( mod.moduleType ) && (
				<HeadingFields module={ mod } updateModule={ updateModule } />
			) }
			{ 'text' === mod.moduleType && <TextFields module={ mod } updateModule={ updateModule } /> }
			{ 'list' === mod.moduleType && <ListFields module={ mod } updateModule={ updateModule } /> }
			{ 'stats' === mod.moduleType && <StatsFields module={ mod } updateModule={ updateModule } /> }
			{ 'quote' === mod.moduleType && <QuoteFields module={ mod } updateModule={ updateModule } /> }
			{ 'links' === mod.moduleType && <LinksFields module={ mod } updateModule={ updateModule } /> }
			{ 'logo_grid' === mod.moduleType && <LogoGridFields module={ mod } updateModule={ updateModule } /> }
			{ 'image' === mod.moduleType && <ImageFields module={ mod } updateModule={ updateModule } /> }
			{ 'video' === mod.moduleType && <VideoFields module={ mod } updateModule={ updateModule } /> }
			{ 'qa' === mod.moduleType && <QaFields module={ mod } updateModule={ updateModule } /> }
			{ 'faq' === mod.moduleType && <FaqFields module={ mod } updateModule={ updateModule } /> }
			{ 'button' === mod.moduleType && <ButtonFields module={ mod } updateModule={ updateModule } /> }
			{ 'code' === mod.moduleType && <CodeFields module={ mod } updateModule={ updateModule } /> }
			{ 'divider' === mod.moduleType && (
				<p className="cb-identityjs2026-editor-field__help">
					{ __( 'A full-width horizontal line across the column, in the same colour as the section\'s other divider lines — no fields needed.', 'cb-identityjs2026' ) }
				</p>
			) }
			{ 'empty' === mod.moduleType && (
				<TextControl
					type="number"
					min="0"
					step="0.25"
					label={ __( 'Height (rem)', 'cb-identityjs2026' ) }
					value={ mod.emptyHeight ?? 0 }
					onChange={ ( value ) => updateModule( { emptyHeight: value } ) }
					help={ __( 'A decimal rem value, e.g. 1.5. 0 renders a blank column with no height of its own.', 'cb-identityjs2026' ) }
				/>
			) }
		</div>
	);
}

function FsFwRow( { fsValue, fwValue, fsOptions, onFsChange, onFwChange, children } ) {
	return (
		<div style={ { display: 'flex', gap: '12px' } }>
			<div style={ { flex: 1, minWidth: 0 } }>
				<SelectControl label={ __( 'Font Size', 'cb-identityjs2026' ) } value={ fsValue } options={ fsOptions } onChange={ onFsChange } />
			</div>
			<div style={ { flex: 1, minWidth: 0 } }>
				<SelectControl label={ __( 'Font Weight', 'cb-identityjs2026' ) } value={ fwValue } options={ FW_OPTIONS } onChange={ onFwChange } />
			</div>
			{ children && (
				<div style={ { flex: 1, minWidth: 0 } } className="cb-identityjs2026-editor-field__color">
					{ children }
				</div>
			) }
		</div>
	);
}

/**
 * Per-heading colour picker — the block editor's own ColorPalette fed by
 * the live theme palette (block-editor settings `colors`, i.e. theme.json,
 * so it follows whatever brand is active with no per-brand list to
 * maintain), tucked inside a swatch-toggle popover so 58 swatches don't
 * take over the module form. The popover deliberately stays open while
 * picking (core's own colour-dropdown behaviour), closing on outside
 * click/Escape via Dropdown itself. Stores the palette SLUG (not the hex),
 * so render.php can use core's own `has-{slug}-color` utility — same
 * mechanism the section-level heading colour already uses, just scoped to
 * one module instead of the whole section (core's utility is !important,
 * so a module colour beats the section colour where both are set, and an
 * empty value inherits as before).
 *
 * @param {Object}   props
 * @param {string}   props.value    Palette slug, or '' for default.
 * @param {Function} props.onChange ( slug ) => void
 */
function HeadingColorDropdown( { value, onChange } ) {
	const palette = useSelect(
		( select ) => select( blockEditorStore ).getSettings().colors || [],
		[]
	);
	const match = palette.find( ( entry ) => entry.slug === value );
	const color = match ? match.color : undefined;

	return (
		<>
			<span className="cb-identityjs2026-editor-field__label">{ __( 'Colour', 'cb-identityjs2026' ) }</span>
			<Dropdown
				popoverProps={ { placement: 'bottom-start' } }
				renderToggle={ ( { isOpen, onToggle } ) => (
					<Button
						variant="secondary"
						onClick={ onToggle }
						aria-expanded={ isOpen }
						aria-label={ __( 'Choose heading colour', 'cb-identityjs2026' ) }
						style={ { width: '100%', justifyContent: 'flex-start', minHeight: '40px', maxWidth: '100%' } }
					>
						<ColorIndicator colorValue={ color } />
						<span style={ { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }>
							{ match ? match.name || match.slug : __( 'Default', 'cb-identityjs2026' ) }
						</span>
					</Button>
				) }
				renderContent={ () => (
					<div style={ { padding: '16px' } }>
						<ColorPalette
							colors={ palette }
							value={ color }
							onChange={ ( next ) => {
								const nextMatch = palette.find( ( entry ) => entry.color === next );
								onChange( nextMatch ? nextMatch.slug : '' );
							} }
							disableCustomColors
							clearable
						/>
					</div>
				) }
			/>
		</>
	);
}

function HeadingFields( { module: mod, updateModule } ) {
	return (
		<>
			<TextControl
				label={ __( 'Heading Text', 'cb-identityjs2026' ) }
				value={ mod.headingText }
				onChange={ ( value ) => updateModule( { headingText: value } ) }
			/>
			<FsFwRow
				fsValue={ mod.headingFontSize || HEADING_DEFAULTS[ mod.moduleType ].fontSize }
				fwValue={ mod.headingFontWeight || HEADING_DEFAULTS[ mod.moduleType ].fontWeight }
				fsOptions={ HEADING_FS_OPTIONS }
				onFsChange={ ( value ) => updateModule( { headingFontSize: value } ) }
				onFwChange={ ( value ) => updateModule( { headingFontWeight: value } ) }
			>
				<HeadingColorDropdown
					value={ mod.headingColor || '' }
					onChange={ ( value ) => updateModule( { headingColor: value } ) }
				/>
			</FsFwRow>
			{ /* H2 only — it's the only heading type with an always-on border
			    above/below in the real source (confirmed live, matches the
			    styling real "main page title" sections use). Not a real
			    source toggle — added per direct client request: H2 is also
			    the only remaining way to get a real semantic heading tag out
			    of a Text module since that one lost its own H-tag option, so
			    editors need a plain H2 without inheriting that page-title
			    styling. Defaults to on, matching existing content's current
			    real-matched look exactly. */ }
			{ 'h2' === mod.moduleType && (
				<ToggleControl
					label={ __( 'Divider Lines', 'cb-identityjs2026' ) }
					checked={ mod.headingShowLines ?? true }
					help={ __(
						'Off for a plain H2 with no rule above/below — useful when you just need correct heading markup without the page-title styling.',
						'cb-identityjs2026'
					) }
					onChange={ ( value ) => updateModule( { headingShowLines: value } ) }
				/>
			) }
		</>
	);
}

function TextFields( { module: mod, updateModule } ) {
	return (
		<>
			<div className="cb-identityjs2026-editor-field">
				<label className="cb-identityjs2026-editor-field__label">{ __( 'Text', 'cb-identityjs2026' ) }</label>
				{ /* identifier={mod.id}: confirmed live as a real bug without
				   this — a block-attribute RichText auto-derives its identity
				   from clientId+attribute name, but this one lives inside a
				   nested rows→columns→modules structure with no attribute
				   name of its own, so multiple "text" modules on the same
				   block shared no identity at all. Gutenberg's own selection/
				   focus tracking keys off that identifier, so without one,
				   clicking into a second Text module's RichText reverted
				   focus/the toolbar to whichever instance registered first —
				   same root cause already fixed once this session for
				   RepeaterField.js's own RichText fields. */ }
				<RichText
					identifier={ mod.id }
					tagName="div"
					multiline="p"
					className="cb-identityjs2026-editor-field__control"
					aria-label={ __( 'Text', 'cb-identityjs2026' ) }
					placeholder={ __( 'Text', 'cb-identityjs2026' ) }
					value={ mod.textContent }
					onChange={ ( value ) => updateModule( { textContent: value } ) }
				/>
			</div>
			<FsFwRow
				fsValue={ mod.textFontSize }
				fwValue={ mod.textFontWeight }
				fsOptions={ TEXT_FS_OPTIONS }
				onFsChange={ ( value ) => updateModule( { textFontSize: value } ) }
				onFwChange={ ( value ) => updateModule( { textFontWeight: value } ) }
			/>
		</>
	);
}

function ListFields( { module: mod, updateModule } ) {
	return (
		<>
			<TextareaControl
				label={ __( 'List Items', 'cb-identityjs2026' ) }
				value={ mod.listContent }
				onChange={ ( value ) => updateModule( { listContent: value } ) }
				help={ __( 'One item per line.', 'cb-identityjs2026' ) }
			/>
			<FsFwRow
				fsValue={ mod.listFontSize }
				fwValue={ mod.listFontWeight }
				fsOptions={ LIST_FS_OPTIONS }
				onFsChange={ ( value ) => updateModule( { listFontSize: value } ) }
				onFwChange={ ( value ) => updateModule( { listFontWeight: value } ) }
			/>
		</>
	);
}

function StatsFields( { module: mod, updateModule } ) {
	return (
		<RepeaterField
			label={ __( 'Stats', 'cb-identityjs2026' ) }
			layout="column"
			value={ mod.statsRows }
			onChange={ ( value ) => updateModule( { statsRows: value } ) }
			fields={ [
				{ name: 'statText', label: __( 'Stat', 'cb-identityjs2026' ) },
				{ name: 'detailText', label: __( 'Detail', 'cb-identityjs2026' ) },
				{ name: 'statFontSize', label: __( 'Stat Font Size', 'cb-identityjs2026' ), type: 'radio', options: STATS_FS_OPTIONS },
				{ name: 'statFontWeight', label: __( 'Stat Font Weight', 'cb-identityjs2026' ), type: 'radio', options: FW_OPTIONS },
				{ name: 'detailFontSize', label: __( 'Detail Font Size', 'cb-identityjs2026' ), type: 'radio', options: STATS_FS_OPTIONS },
				{ name: 'detailFontWeight', label: __( 'Detail Font Weight', 'cb-identityjs2026' ), type: 'radio', options: FW_OPTIONS },
			] }
			emptyRow={ { statText: '', detailText: '', statFontSize: 'fs-600', statFontWeight: 'fw-semibold', detailFontSize: 'fs-400', detailFontWeight: 'fw-light' } }
		/>
	);
}

function QuoteFields( { module: mod, updateModule } ) {
	return (
		<>
			<TextareaControl
				label={ __( 'Quote', 'cb-identityjs2026' ) }
				value={ mod.quoteText }
				onChange={ ( value ) => updateModule( { quoteText: value } ) }
			/>
			<TextControl
				label={ __( 'Link Text', 'cb-identityjs2026' ) }
				value={ mod.quoteLinkText }
				onChange={ ( value ) => updateModule( { quoteLinkText: value } ) }
			/>
			<TextControl
				type="url"
				label={ __( 'Link URL', 'cb-identityjs2026' ) }
				value={ mod.quoteLinkUrl }
				onChange={ ( value ) => updateModule( { quoteLinkUrl: value } ) }
			/>
			<ToggleControl
				label={ __( 'Open link in a new tab', 'cb-identityjs2026' ) }
				checked={ mod.quoteLinkTarget }
				onChange={ ( value ) => updateModule( { quoteLinkTarget: value } ) }
			/>
			<p className="cb-identityjs2026-editor-field__help">
				{ __( 'Nothing renders unless the Quote itself has text — a link with no quote text is not shown.', 'cb-identityjs2026' ) }
			</p>
		</>
	);
}

function LinksFields( { module: mod, updateModule } ) {
	return (
		<RepeaterField
			label={ __( 'Links', 'cb-identityjs2026' ) }
			layout="column"
			value={ mod.linksRows }
			onChange={ ( value ) => updateModule( { linksRows: value } ) }
			fields={ [
				{ name: 'title', label: __( 'Title', 'cb-identityjs2026' ) },
				{ name: 'file', label: __( 'File', 'cb-identityjs2026' ), type: 'file', mimeTypes: [ 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ] },
			] }
			emptyRow={ { title: '', file: 0, fileName: '' } }
		/>
	);
}

function LogoGridFields( { module: mod, updateModule } ) {
	const rows = mod.logoGridRows || [];

	function updateRows( next ) {
		updateModule( { logoGridRows: next } );
	}

	function updateRow( index, patch ) {
		const next = rows.slice();
		next[ index ] = { ...next[ index ], ...patch };
		updateRows( next );
	}

	function addRow() {
		updateRows( [ ...rows, { id: generateId(), title: '', logoIds: [] } ] );
	}

	function removeRow( index ) {
		// eslint-disable-next-line no-alert -- matches RepeaterField's own confirm() convention.
		if ( ! window.confirm( __( 'Remove this row?', 'cb-identityjs2026' ) ) ) {
			return;
		}
		updateRows( rows.filter( ( _row, i ) => i !== index ) );
	}

	return (
		<div className="cb-identityjs2026-repeater-field cb-identityjs2026-repeater-field--column">
			<label className="cb-identityjs2026-editor-field__label">{ __( 'Logo Grid Rows', 'cb-identityjs2026' ) }</label>
			<div className="cb-identityjs2026-repeater-field__rows">
				{ rows.map( ( row, index ) => (
					<div className="cb-identityjs2026-repeater-field__row" key={ row.id }>
						<TextControl
							label={ __( 'Title', 'cb-identityjs2026' ) }
							value={ row.title }
							onChange={ ( value ) => updateRow( index, { title: value } ) }
						/>
						<LogoGridLogos ids={ row.logoIds } onChange={ ( ids ) => updateRow( index, { logoIds: ids } ) } />
						<div className="cb-identityjs2026-repeater-field__row-actions">
							<Button size="small" isDestructive label={ __( 'Remove', 'cb-identityjs2026' ) } onClick={ () => removeRow( index ) }>
								&times;
							</Button>
						</div>
					</div>
				) ) }
			</div>
			<Button variant="primary" onClick={ addRow }>
				{ __( 'Add row', 'cb-identityjs2026' ) }
			</Button>
		</div>
	);
}

function LogoGridLogos( { ids, onChange } ) {
	const urls = useSelect(
		( select ) => {
			const media = select( coreStore );
			return ( ids || [] ).map( ( id ) => media.getMedia( id )?.source_url ).filter( Boolean );
		},
		[ ids ]
	);

	return (
		<MediaUploadCheck>
			<MediaUpload
				multiple
				gallery
				onSelect={ ( selected ) => onChange( selected.map( ( item ) => item.id ) ) }
				allowedTypes={ [ 'image' ] }
				value={ ids }
				render={ ( { open } ) => (
					<div className="cb-identityjs2026-repeater-field__image">
						{ urls.map( ( url ) => (
							<img key={ url } src={ url } alt="" style={ { maxWidth: '80px', maxHeight: '60px', marginRight: '4px', display: 'inline-block' } } />
						) ) }
						<Button variant="secondary" size="small" onClick={ open }>
							{ ids && ids.length ? __( 'Replace Logos', 'cb-identityjs2026' ) : __( 'Select Logos', 'cb-identityjs2026' ) }
						</Button>
						{ ids && ids.length > 0 && (
							<Button
								variant="tertiary"
								size="small"
								isDestructive
								onClick={ () => onChange( [] ) }
							>
								{ __( 'Remove All', 'cb-identityjs2026' ) }
							</Button>
						) }
					</div>
				) }
			/>
		</MediaUploadCheck>
	);
}

function ImageFields( { module: mod, updateModule } ) {
	const url = useSelect(
		( select ) => {
			if ( ! mod.imageId ) {
				return '';
			}
			return select( coreStore ).getMedia( mod.imageId )?.source_url || '';
		},
		[ mod.imageId ]
	);

	return (
		<>
			<div className="cb-identityjs2026-editor-field-row cb-identityjs2026-editor-field-row--3col">
				<div className="cb-identityjs2026-editor-field">
					<label className="cb-identityjs2026-editor-field__label">{ __( 'Image', 'cb-identityjs2026' ) }</label>
					<MediaUploadCheck>
						<MediaUpload
							onSelect={ ( media ) => updateModule( { imageId: media.id } ) }
							allowedTypes={ [ 'image' ] }
							value={ mod.imageId }
							render={ ( { open } ) => (
								<div className="cb-identityjs2026-editor-field__control">
									{ url && <img src={ url } alt="" style={ { maxWidth: '200px', display: 'block', marginBottom: '8px' } } /> }
									<Button variant="secondary" onClick={ open }>
										{ url ? __( 'Replace Image', 'cb-identityjs2026' ) : __( 'Select Image', 'cb-identityjs2026' ) }
									</Button>
									{ url && (
										<Button
											variant="tertiary"
											isDestructive
											onClick={ () => updateModule( { imageId: 0 } ) }
										>
											{ __( 'Remove', 'cb-identityjs2026' ) }
										</Button>
									) }
								</div>
							) }
						/>
					</MediaUploadCheck>
				</div>
				<SelectControl
					label={ __( 'Aspect Ratio', 'cb-identityjs2026' ) }
					value={ mod.imageAspectRatio }
					options={ IMAGE_ASPECT_RATIO_OPTIONS }
					onChange={ ( value ) => updateModule( { imageAspectRatio: value } ) }
				/>
				<SelectControl
					label={ __( 'Size', 'cb-identityjs2026' ) }
					value={ mod.imageSize }
					options={ IMAGE_SIZE_OPTIONS }
					onChange={ ( value ) => updateModule( { imageSize: value } ) }
					help={ __( '"Native" + "Contain" caps the image to its own real pixel width so it never upscales.', 'cb-identityjs2026' ) }
				/>
			</div>
			<div className="cb-identityjs2026-row-settings cb-identityjs2026-row-settings--halves">
				<div className="cb-identityjs2026-radio-inline">
					<RadioControl
						label={ __( 'Scroll Effect', 'cb-identityjs2026' ) }
						selected={ mod.imageMotion || 'normal' }
						options={ IMAGE_MOTION_OPTIONS }
						onChange={ ( value ) => updateModule( { imageMotion: value } ) }
						help={ __( 'Fixed and Parallax crop the image, so they are ignored when Size is Contain.', 'cb-identityjs2026' ) }
					/>
				</div>
				<div className="cb-identityjs2026-radio-inline">
					<RadioControl
						label={ __( 'Bleed', 'cb-identityjs2026' ) }
						selected={ mod.imageBleed || ( mod.imageBleedEdge ? 'edge' : 'none' ) }
						options={ IMAGE_BLEED_OPTIONS }
						onChange={ ( value ) => updateModule( { imageBleed: value } ) }
						help={ __( 'Top & bottom stays within its column; To edge also reaches the section’s end edge. Best with Fixed or Parallax.', 'cb-identityjs2026' ) }
					/>
				</div>
			</div>
		</>
	);
}

function VideoFields( { module: mod, updateModule } ) {
	return (
		<TextControl
			type="url"
			label={ __( 'Vimeo URL', 'cb-identityjs2026' ) }
			value={ mod.videoUrl }
			onChange={ ( value ) => updateModule( { videoUrl: value } ) }
			help={ __( 'A Vimeo player URL, e.g. https://player.vimeo.com/video/123456789. Always embeds at a fixed 16:9 — there is no per-instance aspect ratio option.', 'cb-identityjs2026' ) }
		/>
	);
}

function QaFields( { module: mod, updateModule } ) {
	return (
		<>
			<RepeaterField
				label={ __( 'Questions & Answers', 'cb-identityjs2026' ) }
				layout="column"
				value={ mod.qaRows }
				onChange={ ( value ) => updateModule( { qaRows: value } ) }
				fields={ [
					{ name: 'question', label: __( 'Question', 'cb-identityjs2026' ) },
					{ name: 'answer', label: __( 'Answer', 'cb-identityjs2026' ), type: 'textarea' },
				] }
				emptyRow={ { question: '', answer: '' } }
			/>
			<ToggleControl
				label={ __( 'Lead First (style the first row larger)', 'cb-identityjs2026' ) }
				checked={ mod.qaLeadFirst }
				onChange={ ( value ) => updateModule( { qaLeadFirst: value } ) }
			/>
			<ToggleControl
				label={ __( 'Large Left (style every question larger)', 'cb-identityjs2026' ) }
				checked={ mod.qaLargeLeft }
				onChange={ ( value ) => updateModule( { qaLargeLeft: value } ) }
			/>
		</>
	);
}

function FaqFields( { module: mod, updateModule } ) {
	return (
		<RepeaterField
			label={ __( 'FAQs', 'cb-identityjs2026' ) }
			layout="column"
			value={ mod.faqRows }
			onChange={ ( value ) => updateModule( { faqRows: value } ) }
			fields={ [
				{ name: 'question', label: __( 'Question', 'cb-identityjs2026' ) },
				{ name: 'answer', label: __( 'Answer', 'cb-identityjs2026' ), type: 'richtext', multiline: true },
			] }
			emptyRow={ { question: '', answer: '' } }
		/>
	);
}

function ButtonFields( { module: mod, updateModule } ) {
	return (
		<>
			<TextControl
				label={ __( 'Button Text', 'cb-identityjs2026' ) }
				value={ mod.buttonLinkText }
				onChange={ ( value ) => updateModule( { buttonLinkText: value } ) }
			/>
			<TextControl
				type="url"
				label={ __( 'Button URL', 'cb-identityjs2026' ) }
				value={ mod.buttonLinkUrl }
				onChange={ ( value ) => updateModule( { buttonLinkUrl: value } ) }
			/>
			<ToggleControl
				label={ __( 'Open in a new tab', 'cb-identityjs2026' ) }
				checked={ mod.buttonLinkTarget }
				onChange={ ( value ) => updateModule( { buttonLinkTarget: value } ) }
			/>
			<TextControl
				label={ __( 'CTA Caption', 'cb-identityjs2026' ) }
				value={ mod.ctaText }
				onChange={ ( value ) => updateModule( { ctaText: value } ) }
				help={ __( 'Optional — shown alongside the button, not instead of it.', 'cb-identityjs2026' ) }
			/>
		</>
	);
}

function CodeFields( { module: mod, updateModule } ) {
	return (
		<div className="cb-identityjs2026-editor-field">
			<label className="cb-identityjs2026-editor-field__label" htmlFor={ `cb-code-${ mod.id }` }>
				{ __( 'HTML', 'cb-identityjs2026' ) }
			</label>
			{ /* Raw <textarea>, not TextareaControl: the passthrough needs
			    monospace rendering with spellcheck off (same treatment as
			    the Site-Wide Settings script slots in inc/options.php),
			    and TextareaControl doesn't guarantee style forwarding to
			    its inner element. */ }
			<textarea
				id={ `cb-code-${ mod.id }` }
				className="cb-identityjs2026-editor-field__control"
				rows={ 10 }
				spellCheck="false"
				autoCapitalize="off"
				autoComplete="off"
				autoCorrect="off"
				style={ {
					width: '100%',
					fontFamily: 'Consolas, Monaco, monospace',
					fontSize: '12px',
					whiteSpace: 'pre',
					overflowWrap: 'normal',
					overflowX: 'auto',
				} }
				value={ mod.codeContent || '' }
				onChange={ ( event ) => updateModule( { codeContent: event.target.value } ) }
				placeholder={ __( '<div>…</div>', 'cb-identityjs2026' ) }
			/>
			<p className="cb-identityjs2026-editor-field__help">
				{ __( 'Printed on the page exactly as entered — embeds, iframes, third-party widgets. No filtering, no shortcode expansion.', 'cb-identityjs2026' ) }
			</p>
		</div>
	);
}
