import { __ } from '@wordpress/i18n';
import { useBlockProps, MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button, RadioControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import EditorBlockShell from '../../_shared/EditorBlockShell';

/**
 * A static grid of logos (6 / 4 / 2 columns) from this block's own gallery.
 * Gallery picking follows Logo Marquee's Specific source — no addToGallery
 * (see that block's edit.js for why).
 */
export default function Edit( { attributes, setAttributes, clientId } ) {
	const { logos, logoColour } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-identityjs2026-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="CB Logo Grid" textDomain="cb-identityjs2026">
			<div className="cb-identityjs2026-editor-field">
				<label className="cb-identityjs2026-editor-field__label">{ __( 'Logos', 'cb-identityjs2026' ) }</label>
				<MediaUploadCheck>
					<MediaUpload
						multiple
						gallery
						onSelect={ ( media ) => setAttributes( { logos: media.map( ( item ) => item.id ) } ) }
						allowedTypes={ [ 'image' ] }
						value={ logos }
						render={ ( { open } ) => (
							<div className="cb-identityjs2026-editor-field__control">
								{ logos.length > 0 && (
									<ul style={ { display: 'flex', flexWrap: 'wrap', gap: '8px', padding: 0, margin: '0 0 8px', listStyle: 'none' } }>
										{ logos.map( ( id ) => (
											<li key={ id } style={ { position: 'relative' } }>
												<LogoThumb id={ id } />
												<Button
													icon="no-alt"
													label={ __( 'Remove', 'cb-identityjs2026' ) }
													onClick={ () => setAttributes( { logos: logos.filter( ( existing ) => existing !== id ) } ) }
													style={ { position: 'absolute', top: 0, right: 0, minWidth: '20px', height: '20px', padding: 0, background: 'rgba(0,0,0,0.7)', color: '#fff' } }
												/>
											</li>
										) ) }
									</ul>
								) }
								<Button variant="secondary" onClick={ open }>
									{ logos.length > 0 ? __( 'Edit Logos', 'cb-identityjs2026' ) : __( 'Select Logos', 'cb-identityjs2026' ) }
								</Button>
							</div>
						) }
					/>
				</MediaUploadCheck>
				<p className="cb-identityjs2026-editor-field__help">
					{ __( 'SVG or PNG. Shown 6 across on desktop, 4 on tablet, 2 on mobile, centred in each cell, in the order selected.', 'cb-identityjs2026' ) }
				</p>
			</div>
			<div className="cb-identityjs2026-editor-field">
				<div className="cb-identityjs2026-radio-inline">
					<RadioControl
						label={ __( 'Logo Colour', 'cb-identityjs2026' ) }
						selected={ logoColour || 'white' }
						options={ [
							{ label: __( 'White', 'cb-identityjs2026' ), value: 'white' },
							{ label: __( 'Black', 'cb-identityjs2026' ), value: 'black' },
							{ label: __( 'Original', 'cb-identityjs2026' ), value: 'original' },
						] }
						onChange={ ( value ) => setAttributes( { logoColour: value } ) }
						help={ __( 'White or Black turns every logo into a solid silhouette, so black and white logos match. Use Original for coloured logos. Logos with a solid background box will turn into a plain block.', 'cb-identityjs2026' ) }
					/>
				</div>
			</div>
		</EditorBlockShell>
	);
}

function LogoThumb( { id } ) {
	const src = useSelect(
		( select ) => {
			const media = select( coreStore ).getMedia( id );
			return media?.media_details?.sizes?.thumbnail?.source_url || media?.source_url || '';
		},
		[ id ]
	);
	return (
		<div style={ { width: '64px', height: '64px', background: '#fff', border: '1px solid #ccc' } }>
			{ src && <img src={ src } alt="" style={ { width: '100%', height: '100%', objectFit: 'contain' } } /> }
		</div>
	);
}
