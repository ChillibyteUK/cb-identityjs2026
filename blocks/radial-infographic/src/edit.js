import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';
import { TextControl, RadioControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';
import { FsFwRow, HeadingColorDropdown } from '../../_shared/TypographyFields';
import { FW_OPTIONS, HEADING_FS_OPTIONS, TEXT_FS_OPTIONS } from '../../content-builder/src/constants';

const MAX_ITEMS = 12;

const ITEM_FIELDS = [ { name: 'item', label: __( 'Item', 'cb-identityjs2026' ), type: 'text' } ];

// Content Builder's own size/weight lists, with a blank "Default" first where
// an existing value of '' must keep rendering at the block's own CSS size.
const withDefault = ( options ) => [ { label: 'Default', value: '' }, ...options ];

/**
 * Left side: a title (an <h2>) and rich content, each with the same Font Size /
 * Font Weight controls Content Builder's heading and text modules have (and the
 * title the same Colour picker). Right side: the words in the centre circle and
 * up to 12 items spread evenly around it (positioned in render.php / CSS).
 */
export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		title,
		titleFontSize,
		titleFontWeight,
		titleColour,
		leftContent,
		leftContentFontSize,
		leftContentFontWeight,
		leftAlign,
		centreText,
		items,
	} = attributes;
	const blockProps = useBlockProps( { className: 'container cb-identityjs2026-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="CB Radial Infographic" textDomain="cb-identityjs2026">
			<h4 className="cb-identityjs2026-editor-subhead">{ __( 'Left side', 'cb-identityjs2026' ) }</h4>

			<TextControl
				label={ __( 'Title', 'cb-identityjs2026' ) }
				value={ title }
				help={ __( 'Renders as an <h2>.', 'cb-identityjs2026' ) }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<FsFwRow
				fsValue={ titleFontSize }
				fwValue={ titleFontWeight }
				fsOptions={ HEADING_FS_OPTIONS }
				fwOptions={ withDefault( FW_OPTIONS ) }
				onFsChange={ ( value ) => setAttributes( { titleFontSize: value } ) }
				onFwChange={ ( value ) => setAttributes( { titleFontWeight: value } ) }
			>
				<HeadingColorDropdown value={ titleColour } onChange={ ( value ) => setAttributes( { titleColour: value } ) } />
			</FsFwRow>

			<div className="cb-identityjs2026-editor-field">
				<label className="cb-identityjs2026-editor-field__label">{ __( 'Content', 'cb-identityjs2026' ) }</label>
				<RichText
					identifier="leftContent"
					tagName="div"
					multiline="p"
					className="cb-identityjs2026-editor-field__control"
					aria-label={ __( 'Content', 'cb-identityjs2026' ) }
					placeholder={ __( 'Content', 'cb-identityjs2026' ) }
					value={ leftContent }
					onChange={ ( value ) => setAttributes( { leftContent: value } ) }
				/>
			</div>
			<FsFwRow
				fsValue={ leftContentFontSize }
				fwValue={ leftContentFontWeight }
				fsOptions={ withDefault( TEXT_FS_OPTIONS ) }
				fwOptions={ withDefault( FW_OPTIONS ) }
				onFsChange={ ( value ) => setAttributes( { leftContentFontSize: value } ) }
				onFwChange={ ( value ) => setAttributes( { leftContentFontWeight: value } ) }
			/>

			<div className="cb-identityjs2026-radio-inline">
				<RadioControl
					label={ __( 'Vertical Position', 'cb-identityjs2026' ) }
					selected={ leftAlign || 'middle' }
					options={ [
						{ label: __( 'Top', 'cb-identityjs2026' ), value: 'top' },
						{ label: __( 'Middle', 'cb-identityjs2026' ), value: 'middle' },
					] }
					onChange={ ( value ) => setAttributes( { leftAlign: value } ) }
				/>
			</div>

			<h4 className="cb-identityjs2026-editor-subhead">{ __( 'Right side', 'cb-identityjs2026' ) }</h4>

			<TextControl
				label={ __( 'Centre Words', 'cb-identityjs2026' ) }
				value={ centreText }
				help={ __( 'Written in the middle circle.', 'cb-identityjs2026' ) }
				onChange={ ( value ) => setAttributes( { centreText: value } ) }
			/>
			<RepeaterField
				label={ __( 'Items (max 12)', 'cb-identityjs2026' ) }
				value={ items }
				onChange={ ( rows ) => setAttributes( { items: rows.slice( 0, MAX_ITEMS ) } ) }
				emptyRow={ { item: '' } }
				addLabel={ __( 'Add item', 'cb-identityjs2026' ) }
				maxRows={ MAX_ITEMS }
				fields={ ITEM_FIELDS }
			/>
		</EditorBlockShell>
	);
}
