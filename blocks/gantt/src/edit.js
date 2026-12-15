import { __ } from '@wordpress/i18n';
import { useBlockProps, store as blockEditorStore } from '@wordpress/block-editor';
import { TextControl, TextareaControl, SelectControl, Button } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import { HeadingColorDropdown } from '../../_shared/TypographyFields';
import { generateId } from '../../content-builder/src/constants';

/**
 * Events (bars) and milestones, each dated by year + quarter. The key's
 * entries are derived from the colours the events use: fill in a title or
 * description to show that colour's chip on the front end.
 */
const QUARTERS = [ 1, 2, 3, 4 ].map( ( q ) => ( { label: `Q${ q }`, value: String( q ) } ) );
const thisYear = new Date().getFullYear();

function QuarterPicker( { label, year, quarter, onYear, onQuarter } ) {
	return (
		<div className="cb-identityjs2026-gantt-date">
			<span className="cb-identityjs2026-editor-field__label">{ label }</span>
			<div style={ { display: 'flex', gap: '8px' } }>
				<div style={ { flex: 2, minWidth: 0 } }>
					<TextControl type="number" label={ __( 'Year', 'cb-identityjs2026' ) } value={ year } onChange={ onYear } />
				</div>
				<div style={ { flex: 1, minWidth: 0 } }>
					<SelectControl label={ __( 'Quarter', 'cb-identityjs2026' ) } value={ String( quarter ) } options={ QUARTERS } onChange={ onQuarter } />
				</div>
			</div>
		</div>
	);
}

function Controls( { index, count, move, remove } ) {
	return (
		<div className="cb-identityjs2026-repeater-field__row-actions">
			<Button size="small" label={ __( 'Move up', 'cb-identityjs2026' ) } onClick={ () => move( -1 ) } disabled={ 0 === index }>
				&#9650;
			</Button>
			<Button size="small" label={ __( 'Move down', 'cb-identityjs2026' ) } onClick={ () => move( 1 ) } disabled={ index === count - 1 }>
				&#9660;
			</Button>
			<Button size="small" isDestructive label={ __( 'Remove', 'cb-identityjs2026' ) } onClick={ remove }>
				&times;
			</Button>
		</div>
	);
}

function useList( items, setItems ) {
	return {
		update: ( i, patch ) => setItems( items.map( ( item, n ) => ( n === i ? { ...item, ...patch } : item ) ) ),
		move: ( i, d ) => {
			const t = i + d;
			if ( t < 0 || t >= items.length ) {
				return;
			}
			const next = items.slice();
			[ next[ i ], next[ t ] ] = [ next[ t ], next[ i ] ];
			setItems( next );
		},
		remove: ( i ) => {
			// eslint-disable-next-line no-alert -- matches RepeaterField's own confirm() convention.
			if ( window.confirm( __( 'Remove this item?', 'cb-identityjs2026' ) ) ) {
				setItems( items.filter( ( _x, n ) => n !== i ) );
			}
		},
	};
}

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { events, milestones, keys, yearColour, footnote } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-identityjs2026-editor-block' } );
	const palette = useSelect( ( select ) => select( blockEditorStore ).getSettings().colors || [], [] );
	const swatch = ( slug ) => palette.find( ( c ) => c.slug === slug )?.color || '#b8ff52';
	const swatchName = ( slug ) => palette.find( ( c ) => c.slug === slug )?.name || __( 'Default', 'cb-identityjs2026' );

	const ev = useList( events, ( next ) => setAttributes( { events: next } ) );
	const ms = useList( milestones, ( next ) => setAttributes( { milestones: next } ) );

	const usedColours = [ ...new Set( events.map( ( e ) => e.colour || '' ) ) ];
	const keyFor = ( colour ) => keys.find( ( k ) => ( k.colour || '' ) === colour ) || { colour, title: '', description: '' };
	const setKey = ( colour, patch ) => {
		const rest = keys.filter( ( k ) => ( k.colour || '' ) !== colour );
		setAttributes( { keys: [ ...rest, { ...keyFor( colour ), ...patch } ] } );
	};

	const newEvent = () => ( {
		id: generateId(),
		title: '',
		detail: '',
		colour: '',
		startYear: String( thisYear ),
		startQuarter: '1',
		endYear: String( thisYear ),
		endQuarter: '2',
	} );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="CB Gantt" textDomain="cb-identityjs2026">
			<h4 className="cb-identityjs2026-editor-subhead">{ __( 'Milestones (above the timeline)', 'cb-identityjs2026' ) }</h4>
			{ milestones.map( ( m, i ) => (
				<div className="cb-identityjs2026-content-builder-row-wrap cb-identityjs2026-content-builder-row-wrap--flush" key={ m.id }>
					<div className="cb-identityjs2026-content-builder-row-wrap__header">
						<span>
							{ __( 'Milestone', 'cb-identityjs2026' ) } { i + 1 }
							{ m.title ? ` — ${ m.title }` : '' }
						</span>
						<Controls index={ i } count={ milestones.length } move={ ( d ) => ms.move( i, d ) } remove={ () => ms.remove( i ) } />
					</div>
					<TextControl label={ __( 'Title', 'cb-identityjs2026' ) } value={ m.title } onChange={ ( v ) => ms.update( i, { title: v } ) } />
					<TextControl
						label={ __( 'Date text', 'cb-identityjs2026' ) }
						help={ __( 'Shown under the title, e.g. “Q3 2028” or “1 October 2030”. Blank shows the quarter.', 'cb-identityjs2026' ) }
						value={ m.date }
						onChange={ ( v ) => ms.update( i, { date: v } ) }
					/>
					<QuarterPicker
						label={ __( 'Placed at', 'cb-identityjs2026' ) }
						year={ m.year }
						quarter={ m.quarter }
						onYear={ ( v ) => ms.update( i, { year: v } ) }
						onQuarter={ ( v ) => ms.update( i, { quarter: v } ) }
					/>
				</div>
			) ) }
			<div className="cb-identityjs2026-editor-field">
				<Button
					variant="secondary"
					onClick={ () => setAttributes( { milestones: [ ...milestones, { id: generateId(), title: '', date: '', year: String( thisYear ), quarter: '1' } ] } ) }
				>
					{ __( 'Add milestone', 'cb-identityjs2026' ) }
				</Button>
			</div>

			<h4 className="cb-identityjs2026-editor-subhead">{ __( 'Events (bars)', 'cb-identityjs2026' ) }</h4>
			{ events.map( ( e, i ) => (
				<div className="cb-identityjs2026-content-builder-row-wrap cb-identityjs2026-content-builder-row-wrap--flush" key={ e.id }>
					<div className="cb-identityjs2026-content-builder-row-wrap__header">
						<span>
							{ __( 'Event', 'cb-identityjs2026' ) } { i + 1 }
							{ e.title ? ` — ${ e.title }` : '' }
						</span>
						<Controls index={ i } count={ events.length } move={ ( d ) => ev.move( i, d ) } remove={ () => ev.remove( i ) } />
					</div>
					<TextControl label={ __( 'Title', 'cb-identityjs2026' ) } value={ e.title } onChange={ ( v ) => ev.update( i, { title: v } ) } />
					<TextControl label={ __( 'Detail', 'cb-identityjs2026' ) } value={ e.detail } onChange={ ( v ) => ev.update( i, { detail: v } ) } />
					<div className="cb-identityjs2026-row-settings cb-identityjs2026-row-settings--halves">
						<QuarterPicker
							label={ __( 'Starts', 'cb-identityjs2026' ) }
							year={ e.startYear }
							quarter={ e.startQuarter }
							onYear={ ( v ) => ev.update( i, { startYear: v } ) }
							onQuarter={ ( v ) => ev.update( i, { startQuarter: v } ) }
						/>
						<QuarterPicker
							label={ __( 'Ends (inclusive)', 'cb-identityjs2026' ) }
							year={ e.endYear }
							quarter={ e.endQuarter }
							onYear={ ( v ) => ev.update( i, { endYear: v } ) }
							onQuarter={ ( v ) => ev.update( i, { endQuarter: v } ) }
						/>
					</div>
					<div className="cb-identityjs2026-editor-field__color">
						<HeadingColorDropdown value={ e.colour } onChange={ ( v ) => ev.update( i, { colour: v } ) } />
					</div>
				</div>
			) ) }
			<div className="cb-identityjs2026-editor-field">
				<Button variant="primary" onClick={ () => setAttributes( { events: [ ...events, newEvent() ] } ) }>
					{ __( 'Add event', 'cb-identityjs2026' ) }
				</Button>
			</div>

			<h4 className="cb-identityjs2026-editor-subhead">{ __( 'Key (colours in use)', 'cb-identityjs2026' ) }</h4>
			{ usedColours.length ? (
				usedColours.map( ( colour ) => {
					const k = keyFor( colour );
					return (
						<div className="cb-identityjs2026-content-builder-row-wrap cb-identityjs2026-content-builder-row-wrap--flush" key={ colour || 'default' }>
							<div className="cb-identityjs2026-content-builder-row-wrap__header">
								<span style={ { display: 'inline-flex', alignItems: 'center', gap: '8px' } }>
									<span style={ { width: 14, height: 14, background: swatch( colour ), border: '1px solid #8c8f94' } } />
									{ swatchName( colour ) }
								</span>
							</div>
							<TextControl label={ __( 'Key title', 'cb-identityjs2026' ) } value={ k.title } onChange={ ( v ) => setKey( colour, { title: v } ) } />
							<TextControl label={ __( 'Key description', 'cb-identityjs2026' ) } value={ k.description } onChange={ ( v ) => setKey( colour, { description: v } ) } />
						</div>
					);
				} )
			) : (
				<p className="cb-identityjs2026-editor-field__help">{ __( 'Add events to build the key. A colour with no title or description is left out.', 'cb-identityjs2026' ) }</p>
			) }

			<h4 className="cb-identityjs2026-editor-subhead">{ __( 'Appearance', 'cb-identityjs2026' ) }</h4>
			<div className="cb-identityjs2026-editor-field__color">
				<HeadingColorDropdown value={ yearColour } onChange={ ( v ) => setAttributes( { yearColour: v } ) } />
				<p className="cb-identityjs2026-editor-field__help">{ __( 'Colour of the year columns.', 'cb-identityjs2026' ) }</p>
			</div>
			<TextareaControl label={ __( 'Footnote', 'cb-identityjs2026' ) } value={ footnote } onChange={ ( v ) => setAttributes( { footnote: v } ) } />
		</EditorBlockShell>
	);
}
