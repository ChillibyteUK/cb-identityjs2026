import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, TextareaControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';
import { FsFwRow } from '../../_shared/TypographyFields';
import { HEADING_FS_OPTIONS, FW_OPTIONS } from '../../content-builder/src/constants';

/**
 * Ported in spirit from cb-identitygroup2026's cb-solutions-nav (which built
 * its cards from child pages); here the cards are a plain repeater so any
 * page can use it. Text/background colour come from the block's own Color
 * settings (supports.color, serialization skipped — see render.php); the
 * default is the brand's --col-bg / --col-text (black/white on Identity).
 */
const CARD_FIELDS = [
	{ name: 'link', label: __( 'Link', 'cb-identityjs2026' ), type: 'link', linkTarget: true, help: __( 'Link Title is the title printed on the card.', 'cb-identityjs2026' ) },
	{ name: 'image', label: __( 'Image', 'cb-identityjs2026' ), type: 'image' },
	{ name: 'cardTitle', label: __( 'Panel Title', 'cb-identityjs2026' ), type: 'text', help: __( 'Heads the description in the left panel on hover.', 'cb-identityjs2026' ) },
	{ name: 'description', label: __( 'Panel Description', 'cb-identityjs2026' ), type: 'textarea', help: __( 'Shown in the left column while the card is hovered.', 'cb-identityjs2026' ) },
];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, titleFontSize, titleFontWeight, placeholder, cards } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-identityjs2026-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="CB 3 Col Nav Cards" textDomain="cb-identityjs2026">
			<TextControl
				label={ __( 'Title', 'cb-identityjs2026' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<div className="cb-identityjs2026-editor-field">
				<FsFwRow
					fsValue={ titleFontSize }
					fwValue={ titleFontWeight }
					fsOptions={ [ { label: 'Default', value: '' }, ...HEADING_FS_OPTIONS ] }
					fwOptions={ [ { label: 'Default', value: '' }, ...FW_OPTIONS ] }
					onFsChange={ ( value ) => setAttributes( { titleFontSize: value } ) }
					onFwChange={ ( value ) => setAttributes( { titleFontWeight: value } ) }
				/>
			</div>
			<TextareaControl
				label={ __( 'Default Placeholder Text', 'cb-identityjs2026' ) }
				value={ placeholder }
				help={ __( 'Shown in the left column until a card is hovered or focused. Background and text colour: Color, in the block’s Settings sidebar.', 'cb-identityjs2026' ) }
				onChange={ ( value ) => setAttributes( { placeholder: value } ) }
			/>
			<RepeaterField
				label={ __( 'Cards', 'cb-identityjs2026' ) }
				value={ cards }
				onChange={ ( rows ) => setAttributes( { cards: rows } ) }
				emptyRow={ { link: '', linkText: '', linkTarget: false, image: 0, cardTitle: '', description: '' } }
				layout="column"
				addLabel={ __( 'Add card', 'cb-identityjs2026' ) }
				fields={ CARD_FIELDS }
			/>
		</EditorBlockShell>
	);
}
