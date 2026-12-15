import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';

/**
 * A row of in-page jump links: each is a title plus the HTML anchor of a block
 * further down the page (set in that block's Advanced > HTML anchor). The "#"
 * is drawn for the editor and added on output, so only the anchor name is
 * stored; a pasted leading "#" and spaces are cleaned up.
 */
const clean = ( value ) => value.replace( /^#+/, '' ).replace( /\s+/g, '-' );

const LINK_FIELDS = [
	{ name: 'title', label: __( 'Title', 'cb-identityjs2026' ), type: 'text' },
	{
		name: 'anchor',
		label: __( 'Anchor', 'cb-identityjs2026' ),
		type: 'text',
		prefix: '#',
		sanitize: clean,
		help: __( 'The target block’s HTML anchor (Advanced panel), without the #.', 'cb-identityjs2026' ),
	},
];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { links } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-identityjs2026-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="CB Jump Links" textDomain="cb-identityjs2026">
			<RepeaterField
				label={ __( 'Links', 'cb-identityjs2026' ) }
				value={ links }
				onChange={ ( rows ) => setAttributes( { links: rows } ) }
				emptyRow={ { title: '', anchor: '' } }
				addLabel={ __( 'Add link', 'cb-identityjs2026' ) }
				fields={ LINK_FIELDS }
			/>
		</EditorBlockShell>
	);
}
