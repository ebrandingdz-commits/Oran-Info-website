<?php
/**
 * Placeholder news seeder: `wp oran-info seed` or Tools → Seed sample news.
 *
 * @package OranInfo
 */

defined( 'ABSPATH' ) || exit;

/**
 * Insert placeholder articles spread across today / this week / this month. Idempotent.
 *
 * @return int Number of posts created (0 if already seeded).
 */
function oran_info_seed_sample_news() {
	if ( get_option( 'oran_info_seeded' ) ) {
		return 0;
	}

	$lorem = 'Placeholder article generated for the MVP. Replace with real, editor-written news before launch.';
	$items = array(
		// title, relative offset, sticky (hero).
		array( '[Sample] City council presents new waterfront plan', '-1 hour', true ),
		array( '[Sample] Weekend weather: sunny skies along the coast', '-3 hours', false ),
		array( '[Sample] Local football club prepares for derby match', '-2 days', true ),
		array( '[Sample] University opens registration for summer courses', '-4 days', false ),
		array( '[Sample] Tramway service hours extended during holidays', '-6 days', true ),
		array( '[Sample] Cultural festival announces music line-up', '-12 days', false ),
		array( '[Sample] Port traffic report shows steady growth', '-25 days', false ),
	);

	$now   = current_datetime();
	$count = 0;
	foreach ( $items as $item ) {
		$post_id = wp_insert_post(
			array(
				'post_type'    => 'post',
				'post_status'  => 'publish',
				'post_title'   => $item[0],
				'post_excerpt' => $lorem,
				'post_content' => '<p>' . esc_html( $lorem ) . '</p>',
				'post_date'    => $now->modify( $item[1] )->format( 'Y-m-d H:i:s' ),
				'meta_input'   => array( '_oran_sample' => 1 ),
			),
			true
		);
		if ( is_wp_error( $post_id ) ) {
			continue;
		}
		if ( $item[2] ) {
			stick_post( $post_id );
		}
		++$count;
	}

	update_option( 'oran_info_seeded', 1, false );
	return $count;
}

if ( defined( 'WP_CLI' ) && WP_CLI ) {
	WP_CLI::add_command(
		'oran-info seed',
		static function () {
			$n = oran_info_seed_sample_news();
			WP_CLI::success( $n ? sprintf( 'Created %d sample posts.', $n ) : 'Already seeded; nothing to do.' );
		}
	);
}

add_action( 'admin_menu', 'oran_info_seed_menu' );
/**
 * Tools page fallback for hosts without WP-CLI.
 */
function oran_info_seed_menu() {
	add_management_page( __( 'Seed sample news', 'oran-info' ), __( 'Seed sample news', 'oran-info' ), 'manage_options', 'oran-info-seed', 'oran_info_seed_page' );
}

/**
 * Render the seeder page.
 */
function oran_info_seed_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only notice.
	$seeded = isset( $_GET['seeded'] ) ? absint( wp_unslash( $_GET['seeded'] ) ) : null;
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Seed sample news', 'oran-info' ); ?></h1>
		<?php if ( null !== $seeded ) : ?>
			<div class="notice notice-success"><p><?php echo esc_html( sprintf( /* translators: %d: count */ __( 'Created %d sample posts.', 'oran-info' ), $seeded ) ); ?></p></div>
		<?php endif; ?>
		<p><?php esc_html_e( 'Creates 7 placeholder posts dated today, this week and this month. Runs once.', 'oran-info' ); ?></p>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="oran_info_seed">
			<?php wp_nonce_field( 'oran_info_seed' ); ?>
			<?php submit_button( __( 'Seed now', 'oran-info' ) ); ?>
		</form>
	</div>
	<?php
}

add_action( 'admin_post_oran_info_seed', 'oran_info_seed_handle' );
/**
 * Handle the seeder form (capability + nonce).
 */
function oran_info_seed_handle() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'Not allowed.', 'oran-info' ), 403 );
	}
	check_admin_referer( 'oran_info_seed' );
	$n = oran_info_seed_sample_news();
	wp_safe_redirect(
		add_query_arg(
			array(
				'page'   => 'oran-info-seed',
				'seeded' => $n,
			),
			admin_url( 'tools.php' )
		)
	);
	exit;
}
