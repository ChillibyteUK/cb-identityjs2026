import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, SelectControl, RadioControl, Button } from '@wordpress/components';
import { useState } from '@wordpress/element';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import { FsFwRow, HeadingColorDropdown } from '../../_shared/TypographyFields';
import RowEditor from '../../content-builder/src/RowEditor';
import {
	FW_OPTIONS,
	HEADING_FS_OPTIONS,
	TEXT_FS_OPTIONS,
	emptyColumn,
	emptyModule,
	generateId,
} from '../../content-builder/src/constants';

/**
 * Collapsible items, each a header (number, title, subtitle) over a Content
 * Builder row: the same column layouts and modules as Content Builder, so an
 * item can hold an image next to text, a list, stats and so on. Video is
 * excluded and the image module's scroll effects hidden (a collapsed, scrolling
 * frame can't host them). Type, colour and spacing are block-wide.
 */
const RESTRICT = { hidePadding: true, excludeModuleTypes: [ 'video' ], plainImages: true };

const withDefault = ( options ) => [ { label: 'Default', value: '' }, ...options ];
const radioOptions = ( values ) => values.map( ( value ) => ( { label: String( value ), value: String( value ) } ) );

/** A fresh item: numbered from its position, image column beside a text column. */
function newItem( index ) {
	return {
		id: generateId(),
		prefix: String( index + 1 ).padStart( 2, '0' ),
		title: '',
		subtitle: '',
		row: {
			id: generateId(),
			columnLayout: '7-5',
			columns: [
				{ ...emptyColumn(), modules: [ { ...emptyModule(), moduleType: 'image' } ] },
				{ ...emptyColumn(), modules: [ { ...emptyModule(), moduleType: 'text' } ] },
			],
		},
	};
}

function ItemEditor( { item, index, count, update, move, remove } ) {
	const [ open, setOpen ] = useState( 0 === index );

	return (
		<div className="cb-identityjs2026-content-builder-row-wrap cb-identityjs2026-content-builder-row-wrap--flush">
			<div className="cb-identityjs2026-content-builder-row-wrap__header">
				<span>
					{ __( 'Item', 'cb-identityjs2026' ) } { index + 1 }
					{ item.title ? ` — ${ item.title }` : '' }
				</span>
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
			</div>

			<div className="cb-identityjs2026-row-settings" style={ { gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 3fr) minmax(0, 3fr)' } }>
				<div>
					<TextControl label={ __( 'Number', 'cb-identityjs2026' ) } value={ item.prefix } onChange={ ( value ) => update( { prefix: value } ) } />
				</div>
				<div>
					<TextControl label={ __( 'Title', 'cb-identityjs2026' ) } value={ item.title } onChange={ ( value ) => update( { title: value } ) } />
				</div>
				<div>
					<TextControl label={ __( 'Subtitle', 'cb-identityjs2026' ) } value={ item.subtitle } onChange={ ( value ) => update( { subtitle: value } ) } />
				</div>
			</div>

			<div className="cb-identityjs2026-editor-field">
				<Button variant="secondary" onClick={ () => setOpen( ! open ) } aria-expanded={ open }>
					{ open ? __( 'Hide content', 'cb-identityjs2026' ) : __( 'Edit content', 'cb-identityjs2026' ) }
				</Button>
			</div>
			{ open && <RowEditor row={ item.row } restrict={ RESTRICT } updateRow={ ( patch ) => update( { row: { ...item.row, ...patch } } ) } /> }
		</div>
	);
}

export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		items,
		numberFontSize,
		numberFontWeight,
		titleFontSize,
		titleFontWeight,
		subtitleFontSize,
		subtitleFontWeight,
		accentColour,
		headerPadding,
		bodyPaddingTop,
		bodyPaddingBottom,
	} = attributes;
	const blockProps = useBlockProps( { className: 'container cb-identityjs2026-editor-block' } );

	const setItems = ( next ) => setAttributes( { items: next } );
	const updateItem = ( index, patch ) => setItems( items.map( ( item, i ) => ( i === index ? { ...item, ...patch } : item ) ) );
	const moveItem = ( index, direction ) => {
		const target = index + direction;
		if ( target < 0 || target >= items.length ) {
			return;
		}
		const next = items.slice();
		[ next[ index ], next[ target ] ] = [ next[ target ], next[ index ] ];
		setItems( next );
	};
	const removeItem = ( index ) => {
		// eslint-disable-next-line no-alert -- matches RepeaterField's own confirm() convention.
		if ( window.confirm( __( 'Remove this item?', 'cb-identityjs2026' ) ) ) {
			setItems( items.filter( ( _item, i ) => i !== index ) );
		}
	};

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="CB Accordion" textDomain="cb-identityjs2026">
			<h4 className="cb-identityjs2026-editor-subhead">{ __( 'Items', 'cb-identityjs2026' ) }</h4>

			<div className="cb-identityjs2026-row-settings" style={ { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' } }>
				<div>
					<SelectControl label={ __( 'Title size', 'cb-identityjs2026' ) } value={ titleFontSize } options={ HEADING_FS_OPTIONS } onChange={ ( value ) => setAttributes( { titleFontSize: value } ) } />
				</div>
				<div>
					<SelectControl label={ __( 'Title weight', 'cb-identityjs2026' ) } value={ titleFontWeight } options={ withDefault( FW_OPTIONS ) } onChange={ ( value ) => setAttributes( { titleFontWeight: value } ) } />
				</div>
				<div>
					<SelectControl label={ __( 'Subtitle size', 'cb-identityjs2026' ) } value={ subtitleFontSize } options={ [ { label: 'fs-50', value: 'fs-50' }, ...TEXT_FS_OPTIONS ] } onChange={ ( value ) => setAttributes( { subtitleFontSize: value } ) } />
				</div>
				<div>
					<SelectControl label={ __( 'Subtitle weight', 'cb-identityjs2026' ) } value={ subtitleFontWeight } options={ withDefault( FW_OPTIONS ) } onChange={ ( value ) => setAttributes( { subtitleFontWeight: value } ) } />
				</div>
			</div>
			<p className="cb-identityjs2026-editor-field__help">{ __( 'Title and subtitle type applies to every item.', 'cb-identityjs2026' ) }</p>

			{ items.map( ( item, index ) => (
				<ItemEditor
					key={ item.id }
					item={ item }
					index={ index }
					count={ items.length }
					update={ ( patch ) => updateItem( index, patch ) }
					move={ ( direction ) => moveItem( index, direction ) }
					remove={ () => removeItem( index ) }
				/>
			) ) }
			<div className="cb-identityjs2026-editor-field">
				<Button variant="primary" onClick={ () => setItems( [ ...items, newItem( items.length ) ] ) }>
					{ __( 'Add item', 'cb-identityjs2026' ) }
				</Button>
			</div>

			<h4 className="cb-identityjs2026-editor-subhead">{ __( 'Style (all items)', 'cb-identityjs2026' ) }</h4>

			<div className="cb-identityjs2026-editor-field__label">{ __( 'Number', 'cb-identityjs2026' ) }</div>
			<FsFwRow
				fsValue={ numberFontSize }
				fwValue={ numberFontWeight }
				fsOptions={ TEXT_FS_OPTIONS }
				fwOptions={ withDefault( FW_OPTIONS ) }
				onFsChange={ ( value ) => setAttributes( { numberFontSize: value } ) }
				onFwChange={ ( value ) => setAttributes( { numberFontWeight: value } ) }
			>
				<HeadingColorDropdown value={ accentColour } onChange={ ( value ) => setAttributes( { accentColour: value } ) } />
			</FsFwRow>

			<div className="cb-identityjs2026-row-settings" style={ { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' } }>
				<div className="cb-identityjs2026-radio-inline">
					<RadioControl
						label={ __( 'Header Padding (rem)', 'cb-identityjs2026' ) }
						selected={ String( headerPadding ) }
						options={ radioOptions( [ 0.5, 0.75, 1, 1.5 ] ) }
						onChange={ ( value ) => setAttributes( { headerPadding: Number( value ) } ) }
					/>
				</div>
				<div className="cb-identityjs2026-radio-inline">
					<RadioControl
						label={ __( 'Content Padding Top (rem)', 'cb-identityjs2026' ) }
						selected={ String( bodyPaddingTop ) }
						options={ radioOptions( [ 0, 0.5, 1, 1.5, 2 ] ) }
						onChange={ ( value ) => setAttributes( { bodyPaddingTop: Number( value ) } ) }
					/>
				</div>
				<div className="cb-identityjs2026-radio-inline">
					<RadioControl
						label={ __( 'Content Padding Bottom (rem)', 'cb-identityjs2026' ) }
						selected={ String( bodyPaddingBottom ) }
						options={ radioOptions( [ 1, 1.5, 2, 3, 4 ] ) }
						onChange={ ( value ) => setAttributes( { bodyPaddingBottom: Number( value ) } ) }
					/>
				</div>
			</div>
		</EditorBlockShell>
	);
}
