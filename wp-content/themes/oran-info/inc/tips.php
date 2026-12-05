<?php
/**
 * News-tip submissions: [oran_news_tip] shortcode → admin-post handler → pending `news_tip`.
 *
 * @package OranInfo
 */

defined( 'ABSPATH' ) || exit;

/** Max upload size in bytes (10 MB). */
define( 'ORAN_INFO_TIP_MAX_BYTES', 10 * 1024 * 1024 );

/** Max submissions per IP per hour. */
define( 'ORAN_INFO_TIP_RATE_LIMIT', 3 );

/**
 * Explicit upload allow-list. Nothing else (no PHP/HTML/SVG/executables).
 *
 * @return array<string,string>
 */
function oran_info_tip_mimes() {
	return array(
		'jpg|jpeg' => 'image/jpeg',
		'png'      => 'image/png',
		'webp'     => 'image/webp',
		'pdf'      => 'application/pdf',
		'mp4'      => 'video/mp4',
		'webm'     => 'video/webm',
	);
}

add_action( 'init', 'oran_info_register_tip_type' );
/**
 * Private post type for moderation; editors and above only (page caps).
 */
function oran_info_register_tip_type() {
	register_post_type(
		'news_tip',
		array(
			'labels'              => array(
				'name'          => __( 'News Tips', 'oran-info' ),
				'singular_name' => __( 'News Tip', 'oran-info' ),
			),
			'public'              => false,
			'publicly_queryable'  => false,
			'exclude_from_search' => true,
			'show_ui'             => true,
			'show_in_rest'        => false,
			'capability_type'     => 'page',
			'map_meta_cap'        => true,
			'capabilities'        => array( 'create_posts' => 'do_not_allow' ),
			'supports'            => array( 'title', 'editor' ),
			'menu_icon'           => 'dashicons-megaphone',
		)
	);
}

add_shortcode( 'oran_news_tip', 'oran_info_tip_shortcode' );
/**
 * Render the submission form.
 *
 * @return string
 */
function oran_info_tip_shortcode() {
	$messages = array(
		'sent'    => __( 'Thank you! Your tip was received and will be reviewed by an editor.', 'oran-info' ),
		'invalid' => __( 'Please fill in the headline and summary, then try again.', 'oran-info' ),
		'file'    => __( 'File rejected. Allowed: JPG, PNG, WEBP, PDF, MP4, WEBM up to 10 MB.', 'oran-info' ),
		'limit'   => __( 'Too many submissions. Please try again later.', 'oran-info' ),
		'error'   => __( 'Something went wrong. Please try again.', 'oran-info' ),
	);
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only, allow-listed.
	$status = isset( $_GET['tip_status'] ) && is_string( $_GET['tip_status'] ) ? sanitize_key( wp_unslash( $_GET['tip_status'] ) ) : '';

	ob_start();
	?>
	<div class="news-tip" id="news-tip">
		<?php if ( isset( $messages[ $status ] ) ) : ?>
			<p class="news-tip__notice <?php echo 'sent' === $status ? 'is-ok' : 'is-error'; ?>" role="status"><?php echo esc_html( $messages[ $status ] ); ?></p>
		<?php endif; ?>
		<?php // Action in the URL so the handler still runs if PHP drops an over-post_max_size body. ?>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php?action=oran_news_tip' ) ); ?>" enctype="multipart/form-data">
			<?php wp_nonce_field( 'oran_news_tip', 'oran_tip_nonce' ); ?>
			<div class="news-tip__hp" aria-hidden="true">
				<label>Website <input type="text" name="tip_website" value="" tabindex="-1" autocomplete="off"></label>
			</div>
			<p><label for="tip_name"><?php esc_html_e( 'Your name', 'oran-info' ); ?></label>
				<input id="tip_name" type="text" name="tip_name" maxlength="100" autocomplete="name"></p>
			<p><label for="tip_contact"><?php esc_html_e( 'Email or phone', 'oran-info' ); ?></label>
				<input id="tip_contact" type="text" name="tip_contact" maxlength="150"></p>
			<p><label for="tip_headline"><?php esc_html_e( 'Headline', 'oran-info' ); ?> *</label>
				<input id="tip_headline" type="text" name="tip_headline" maxlength="200" required></p>
			<p><label for="tip_summary"><?php esc_html_e( 'Summary', 'oran-info' ); ?> *</label>
				<textarea id="tip_summary" name="tip_summary" rows="6" maxlength="5000" required></textarea></p>
			<p><label for="tip_file"><?php esc_html_e( 'Photo, video or PDF (optional, max 10 MB)', 'oran-info' ); ?></label>
				<input id="tip_file" type="file" name="tip_file" accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4,.webm"></p>
			<p><button type="submit"><?php esc_html_e( 'Send tip', 'oran-info' ); ?></button></p>
		</form>
	</div>
	<?php
	return (string) ob_get_clean();
}

/**
 * Redirect back to the form page (same host only) with an allow-listed status, then exit.
 *
 * @param string $status Status key.
 */
function oran_info_tip_redirect( $status ) {
	$back = wp_get_referer();
	$back = $back ? remove_query_arg( 'tip_status', $back ) : home_url( '/' );
	wp_safe_redirect( add_query_arg( 'tip_status', $status, $back ) . '#news-tip', 303 );
	exit;
}

/**
 * Read a POSTed text field, sanitized and length-capped.
 *
 * @param string $key       Field name.
 * @param int    $max       Max length.
 * @param bool   $multiline Use textarea sanitization.
 * @return string
 */
function oran_info_tip_field( $key, $max, $multiline = false ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- nonce verified in oran_info_handle_tip().
	if ( ! isset( $_POST[ $key ] ) || ! is_string( $_POST[ $key ] ) ) {
		return '';
	}
	// phpcs:ignore WordPress.Security.NonceVerification.Missing
	$value = wp_unslash( $_POST[ $key ] );
	$value = $multiline ? sanitize_textarea_field( $value ) : sanitize_text_field( $value );
	return mb_substr( $value, 0, $max );
}

add_action( 'admin_post_oran_news_tip', 'oran_info_handle_tip' );
add_action( 'admin_post_nopriv_oran_news_tip', 'oran_info_handle_tip' );
/**
 * Handle a tip submission. Always stores as `pending`; never publishes.
 */
function oran_info_handle_tip() {
	// Body exceeded post_max_size: PHP discarded $_POST/$_FILES. No state change, just report.
	if ( empty( $_POST ) && ! empty( $_SERVER['CONTENT_LENGTH'] ) ) {
		oran_info_tip_redirect( 'file' );
	}

	$nonce = isset( $_POST['oran_tip_nonce'] ) && is_string( $_POST['oran_tip_nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['oran_tip_nonce'] ) ) : '';
	if ( ! wp_verify_nonce( $nonce, 'oran_news_tip' ) ) {
		oran_info_tip_redirect( 'error' );
	}

	// Honeypot: bots get a fake success and nothing is stored.
	if ( ! empty( $_POST['tip_website'] ) ) {
		oran_info_tip_redirect( 'sent' );
	}

	// Rate limit per client IP (REMOTE_ADDR only; proxy headers are spoofable).
	$ip       = isset( $_SERVER['REMOTE_ADDR'] ) ? filter_var( wp_unslash( $_SERVER['REMOTE_ADDR'] ), FILTER_VALIDATE_IP ) : false;
	$ip       = $ip ? $ip : 'unknown';
	$rate_key = 'oran_tip_rl_' . md5( $ip . wp_salt( 'nonce' ) );
	$attempts = (int) get_transient( $rate_key );
	if ( $attempts >= ORAN_INFO_TIP_RATE_LIMIT ) {
		oran_info_tip_redirect( 'limit' );
	}
	set_transient( $rate_key, $attempts + 1, HOUR_IN_SECONDS );

	$name     = oran_info_tip_field( 'tip_name', 100 );
	$contact  = oran_info_tip_field( 'tip_contact', 150 );
	$headline = oran_info_tip_field( 'tip_headline', 200 );
	$summary  = oran_info_tip_field( 'tip_summary', 5000, true );
	if ( '' === $headline || '' === $summary ) {
		oran_info_tip_redirect( 'invalid' );
	}

	$upload = null;
	if ( isset( $_FILES['tip_file'] ) && is_array( $_FILES['tip_file'] ) && isset( $_FILES['tip_file']['error'] ) && UPLOAD_ERR_NO_FILE !== (int) $_FILES['tip_file']['error'] ) {
		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- validated field-by-field in oran_info_tip_store_upload().
		$upload = oran_info_tip_store_upload( $_FILES['tip_file'] );
		if ( is_wp_error( $upload ) ) {
			oran_info_tip_redirect( 'file' );
		}
	}

	$tip_id = wp_insert_post(
		array(
			'post_type'    => 'news_tip',
			'post_status'  => 'pending',
			'post_author'  => 0,
			'post_title'   => $headline,
			'post_content' => $summary,
			// File kept off the Media Library (no attachment post): only tip moderators see it.
			// No metadata/thumbnail generation: avoids image-library processing of untrusted files.
			'meta_input'   => array(
				'_oran_tip_name'      => $name,
				'_oran_tip_contact'   => $contact,
				'_oran_tip_file'      => $upload ? wp_basename( $upload['file'] ) : '',
				'_oran_tip_file_type' => $upload ? $upload['type'] : '',
			),
		),
		true
	);
	if ( is_wp_error( $tip_id ) || ! $tip_id ) {
		if ( $upload ) {
			wp_delete_file( $upload['file'] );
		}
		oran_info_tip_redirect( 'error' );
	}

	oran_info_tip_redirect( 'sent' );
}

/**
 * Validate and store an uploaded file under a random server-chosen name.
 *
 * @param array $raw Single $_FILES entry.
 * @return array|WP_Error wp_handle_upload() result (file, url, type) or error.
 */
function oran_info_tip_store_upload( array $raw ) {
	$error = isset( $raw['error'] ) ? (int) $raw['error'] : UPLOAD_ERR_NO_FILE;
	$size  = isset( $raw['size'] ) ? (int) $raw['size'] : 0;
	$tmp   = isset( $raw['tmp_name'] ) && is_string( $raw['tmp_name'] ) ? $raw['tmp_name'] : '';
	$name  = isset( $raw['name'] ) && is_string( $raw['name'] ) ? sanitize_file_name( $raw['name'] ) : '';

	if ( UPLOAD_ERR_OK !== $error || $size <= 0 || $size > ORAN_INFO_TIP_MAX_BYTES || '' === $tmp || ! is_uploaded_file( $tmp ) ) {
		return new WP_Error( 'oran_tip_upload', 'Invalid upload.' );
	}

	require_once ABSPATH . 'wp-admin/includes/file.php';

	$mimes = oran_info_tip_mimes();
	$check = wp_check_filetype_and_ext( $tmp, $name, $mimes );
	if ( empty( $check['ext'] ) || empty( $check['type'] ) ) {
		return new WP_Error( 'oran_tip_type', 'File type not allowed.' );
	}
	// Without fileinfo, WP cannot verify the real type of non-images: check magic bytes instead.
	if ( ! function_exists( 'finfo_open' ) && ! oran_info_tip_magic_ok( $tmp, $check['ext'] ) ) {
		return new WP_Error( 'oran_tip_type', 'File content does not match its type.' );
	}

	$dir = oran_info_tip_dir();
	if ( ! $dir ) {
		return new WP_Error( 'oran_tip_dir', 'Storage unavailable.' );
	}

	$file = array(
		'name'     => 'tip-' . strtolower( wp_generate_password( 24, false, false ) ) . '.' . $check['ext'],
		'type'     => $check['type'],
		'tmp_name' => $tmp,
		'error'    => UPLOAD_ERR_OK,
		'size'     => $size,
	);

	add_filter( 'upload_dir', 'oran_info_tip_upload_dir' );
	$result = wp_handle_upload(
		$file,
		array(
			'test_form' => false,
			'mimes'     => $mimes,
		)
	);
	remove_filter( 'upload_dir', 'oran_info_tip_upload_dir' );
	if ( ! is_array( $result ) || isset( $result['error'] ) || empty( $result['file'] ) ) {
		return new WP_Error( 'oran_tip_store', 'Upload failed.' );
	}
	return $result;
}

/** Protected subfolder name inside uploads. */
define( 'ORAN_INFO_TIP_SUBDIR', 'oran-info-tips' );

/**
 * Route wp_handle_upload() into the protected subfolder (no year/month).
 *
 * @param array $dirs wp_upload_dir() data.
 * @return array
 */
function oran_info_tip_upload_dir( $dirs ) {
	$dirs['subdir'] = '/' . ORAN_INFO_TIP_SUBDIR;
	$dirs['path']   = $dirs['basedir'] . '/' . ORAN_INFO_TIP_SUBDIR;
	$dirs['url']    = $dirs['baseurl'] . '/' . ORAN_INFO_TIP_SUBDIR;
	return $dirs;
}

/**
 * Absolute path of the protected tip folder, created with index.php + deny-all .htaccess.
 *
 * @return string|false Real path, or false if it cannot be created/protected.
 */
function oran_info_tip_dir() {
	$uploads = wp_upload_dir( null, false );
	if ( ! empty( $uploads['error'] ) ) {
		return false;
	}
	$dir = $uploads['basedir'] . '/' . ORAN_INFO_TIP_SUBDIR;
	if ( ! wp_mkdir_p( $dir ) ) {
		return false;
	}
	$guards = array(
		'index.php' => "<?php // Silence is golden.\n",
		'.htaccess' => "Options -Indexes\n"
			. "<IfModule mod_authz_core.c>\n\tRequire all denied\n</IfModule>\n"
			. "<IfModule !mod_authz_core.c>\n\tOrder allow,deny\n\tDeny from all\n</IfModule>\n"
			. "<IfModule mod_php.c>\n\tphp_flag engine off\n</IfModule>\n"
			. "<IfModule mod_php7.c>\n\tphp_flag engine off\n</IfModule>\n",
	);
	foreach ( $guards as $name => $contents ) {
		$path = $dir . '/' . $name;
		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents -- tiny static guard file.
		if ( ! file_exists( $path ) && false === file_put_contents( $path, $contents ) ) {
			return false; // Fail closed: never store tips in an unprotected folder.
		}
	}
	return realpath( $dir );
}

/**
 * Magic-byte check for non-image types (fallback when fileinfo is missing).
 *
 * @param string $path Temp file path.
 * @param string $ext  Validated extension.
 * @return bool
 */
function oran_info_tip_magic_ok( $path, $ext ) {
	// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local temp file, 12 bytes.
	$head = (string) file_get_contents( $path, false, null, 0, 12 );
	switch ( $ext ) {
		case 'pdf':
			return 0 === strncmp( $head, '%PDF-', 5 );
		case 'mp4':
			return 'ftyp' === substr( $head, 4, 4 );
		case 'webm':
			return 0 === strncmp( $head, "\x1A\x45\xDF\xA3", 4 );
	}
	return true; // Images are verified by WP via getimagesize/exif, independent of fileinfo.
}

add_action( 'admin_post_oran_tip_download', 'oran_info_tip_download' );
/**
 * Gated download of a tip file: capability, nonce, tip ownership, path containment.
 */
function oran_info_tip_download() {
	if ( ! current_user_can( 'edit_others_posts' ) ) {
		wp_die( esc_html__( 'Not allowed.', 'oran-info' ), 403 );
	}
	$tip_id = isset( $_GET['tip'] ) ? absint( wp_unslash( $_GET['tip'] ) ) : 0;
	check_admin_referer( 'oran_tip_download_' . $tip_id );

	$tip = $tip_id ? get_post( $tip_id ) : null;
	if ( ! $tip || 'news_tip' !== $tip->post_type || ! current_user_can( 'edit_post', $tip_id ) ) {
		wp_die( esc_html__( 'Tip not found.', 'oran-info' ), 404 );
	}

	$name = sanitize_file_name( wp_basename( (string) get_post_meta( $tip_id, '_oran_tip_file', true ) ) );
	$type = (string) get_post_meta( $tip_id, '_oran_tip_file_type', true );
	$dir  = oran_info_tip_dir();
	$path = ( $dir && '' !== $name ) ? realpath( $dir . DIRECTORY_SEPARATOR . $name ) : false;
	if ( ! $path || 0 !== strpos( $path, $dir . DIRECTORY_SEPARATOR ) || ! is_file( $path ) ) {
		wp_die( esc_html__( 'File not found.', 'oran-info' ), 404 );
	}
	if ( ! in_array( $type, oran_info_tip_mimes(), true ) ) {
		$type = 'application/octet-stream';
	}

	while ( ob_get_level() ) {
		ob_end_clean();
	}
	nocache_headers();
	header( 'Content-Type: ' . $type );
	header( 'X-Content-Type-Options: nosniff' );
	header( 'Content-Disposition: attachment; filename="' . $name . '"' );
	header( 'Content-Length: ' . (string) filesize( $path ) );
	// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_readfile -- streaming a verified local file.
	readfile( $path );
	exit;
}

add_action( 'add_meta_boxes_news_tip', 'oran_info_tip_meta_box' );
/**
 * Submitter details box for moderators.
 */
function oran_info_tip_meta_box() {
	add_meta_box( 'oran_tip_details', __( 'Submitter', 'oran-info' ), 'oran_info_tip_meta_box_render', 'news_tip', 'side' );
}

/**
 * Render submitter details (escaped; attachment only if owned by this tip).
 *
 * @param WP_Post $post Tip.
 */
function oran_info_tip_meta_box_render( $post ) {
	if ( ! current_user_can( 'edit_post', $post->ID ) ) {
		return;
	}
	$name    = (string) get_post_meta( $post->ID, '_oran_tip_name', true );
	$contact = (string) get_post_meta( $post->ID, '_oran_tip_contact', true );
	$file    = (string) get_post_meta( $post->ID, '_oran_tip_file', true );
	$type    = (string) get_post_meta( $post->ID, '_oran_tip_file_type', true );
	?>
	<p><strong><?php esc_html_e( 'Name:', 'oran-info' ); ?></strong> <?php echo esc_html( $name ? $name : '—' ); ?></p>
	<p><strong><?php esc_html_e( 'Contact:', 'oran-info' ); ?></strong> <?php echo esc_html( $contact ? $contact : '—' ); ?></p>
	<?php
	if ( $file && current_user_can( 'edit_others_posts' ) ) {
		$download = wp_nonce_url(
			add_query_arg(
				array(
					'action' => 'oran_tip_download',
					'tip'    => $post->ID,
				),
				admin_url( 'admin-post.php' )
			),
			'oran_tip_download_' . $post->ID
		);
		printf(
			'<p><a href="%1$s">%2$s</a> (%3$s)</p>',
			esc_url( $download ),
			esc_html__( 'Download attachment', 'oran-info' ),
			esc_html( $type )
		);
	}
}
