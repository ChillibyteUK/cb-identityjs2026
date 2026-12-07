import { __ } from '@wordpress/i18n';
import { useBlockProps, MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { TextControl, TextareaControl, ToggleControl, RadioControl, Button } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import EditorBlockShell from '../../_shared/EditorBlockShell';

/**
 * A self-contained call to action: its own background image, title, content
 * and button, with no Site-Wide Settings lookup (unlike CB CTA) and no
 * clipped foreground image. Text colour is a plain white/black choice so it
 * can sit on either a dark or a light photo.
 */
export default function Edit( { attributes, setAttributes, clientId } ) {
	const { backgroundId, title, content, linkUrl, linkText, linkTarget, textColour } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-identityjs2026-editor-block' } );
	const backgroundUrl = useSelect(
		( select ) => ( backgroundId ? select( coreStore ).getMedia( backgroundId )?.source_url || '' : '' ),
		[ backgroundId ]
	);

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="CB Standalone CTA" textDomain="cb-identityjs2026">
			<div className="cb-identityjs2026-editor-field">
				<label className="cb-identityjs2026-editor-field__label">{ __( 'Background', 'cb-identityjs2026' ) }</label>
				<MediaUploadCheck>
					<MediaUpload
						onSelect={ ( media ) => setAttributes( { backgroundId: media.id } ) }
						allowedTypes={ [ 'image' ] }
						value={ backgroundId }
						render={ ( { open } ) => (
							<div className="cb-identityjs2026-editor-field__control">
								{ backgroundUrl && <img src={ backgroundUrl } alt="" style={ { maxWidth: '200px', display: 'block', marginBottom: '8px' } } /> }
								<Button variant="secondary" onClick={ open }>
									{ backgroundUrl ? __( 'Replace Background', 'cb-identityjs2026' ) : __( 'Select Background', 'cb-identityjs2026' ) }
								</Button>
								{ backgroundUrl && (
									<Button variant="tertiary" isDestructive onClick={ () => setAttributes( { backgroundId: 0 } ) }>
										{ __( 'Remove', 'cb-identityjs2026' ) }
									</Button>
								) }
							</div>
						) }
					/>
				</MediaUploadCheck>
			</div>

			<div className="cb-identityjs2026-editor-field">
				<div className="cb-identityjs2026-radio-inline">
					<RadioControl
						label={ __( 'Text Colour', 'cb-identityjs2026' ) }
						selected={ textColour || 'dark' }
						options={ [
							{ label: __( 'Black text (light background)', 'cb-identityjs2026' ), value: 'dark' },
							{ label: __( 'White text (dark background)', 'cb-identityjs2026' ), value: 'light' },
						] }
						onChange={ ( value ) => setAttributes( { textColour: value } ) }
					/>
				</div>
			</div>

			<TextControl label={ __( 'Title', 'cb-identityjs2026' ) } value={ title } onChange={ ( value ) => setAttributes( { title: value } ) } />
			<TextareaControl label={ __( 'Content', 'cb-identityjs2026' ) } value={ content } onChange={ ( value ) => setAttributes( { content: value } ) } />

			<div style={ { display: 'flex', flexWrap: 'wrap', gap: '12px' } }>
				<div style={ { flex: '50 1 0%' } }>
					<TextControl label={ __( 'Button Text', 'cb-identityjs2026' ) } value={ linkText } onChange={ ( value ) => setAttributes( { linkText: value } ) } />
				</div>
				<div style={ { flex: '50 1 0%' } }>
					<TextControl type="url" label={ __( 'Button URL', 'cb-identityjs2026' ) } value={ linkUrl } onChange={ ( value ) => setAttributes( { linkUrl: value } ) } />
				</div>
			</div>
			<ToggleControl label={ __( 'Open Button in a New Tab', 'cb-identityjs2026' ) } checked={ linkTarget } onChange={ ( value ) => setAttributes( { linkTarget: value } ) } />
		</EditorBlockShell>
	);
}
