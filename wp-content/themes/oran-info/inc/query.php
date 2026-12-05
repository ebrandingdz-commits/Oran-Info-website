<?php
/**
 * News search + timeframe filter.
 *
 * @package OranInfo
 */

defined( 'ABSPATH' ) || exit;

/**
 * Allow-listed timeframe filters (key => label).
 *
 * @return array<string,string>
 */
function oran_info_periods() {
	return array(
		'all'   => __( 'All', 'oran-info' ),
		'today' => __( 'Today', 'oran-info' ),
		'week'  => __( 'This Week', 'oran-info' ),
		'month' => __( 'This Month', 'oran-info' ),
	);
}

/**
 * Current timeframe from the request, strictly allow-listed.
 *
 * @return string One of today|week|month|all.
 */
function oran_info_get_period() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only GET filter.
	$raw = isset( $_GET['period'] ) && is_string( $_GET['period'] ) ? sanitize_text_field( wp_unslash( $_GET['period'] ) ) : 'all';
	return array_key_exists( $raw, oran_info_periods() ) ? $raw : 'all';
}

/**
 * Lower date bound (site timezone, MySQL format) for a period, or null for "all".
 *
 * @param string $period Allow-listed period.
 * @return string|null
 */
function oran_info_period_after( $period ) {
	$now = current_datetime();
	switch ( $period ) {
		case 'today':
			return $now->setTime( 0, 0 )->format( 'Y-m-d H:i:s' );
		case 'week':
			return $now->modify( '-7 days' )->format( 'Y-m-d H:i:s' );
		case 'month':
			return $now->modify( '-30 days' )->format( 'Y-m-d H:i:s' );
	}
	return null;
}

add_action( 'pre_get_posts', 'oran_info_filter_main_query' );
/**
 * Apply the timeframe filter to the home/search main query via date_query.
 *
 * @param WP_Query $query Query.
 */
function oran_info_filter_main_query( $query ) {
	if ( is_admin() || ! $query->is_main_query() || ! ( $query->is_home() || $query->is_search() ) ) {
		return;
	}
	$query->set( 'post_type', 'post' );
	// Sticky posts live in the hero slider; keep them out of the date-filtered feed.
	$query->set( 'ignore_sticky_posts', true );

	$after = oran_info_period_after( oran_info_get_period() );
	if ( $after ) {
		$query->set(
			'date_query',
			array(
				array(
					'after'     => $after,
					'inclusive' => true,
				),
			)
		);
	}
}

/**
 * Posts for the hero slider: sticky posts, or the latest 3 if none are sticky.
 *
 * @return WP_Query
 */
function oran_info_hero_query() {
	$sticky = array_map( 'absint', (array) get_option( 'sticky_posts', array() ) );
	$args   = array(
		'post_type'           => 'post',
		'post_status'         => 'publish',
		'posts_per_page'      => 5,
		'ignore_sticky_posts' => true,
		'no_found_rows'       => true,
	);
	if ( $sticky ) {
		$args['post__in'] = $sticky;
	} else {
		$args['posts_per_page'] = 3;
	}
	return new WP_Query( $args );
}

/**
 * Build a feed URL preserving the search term.
 *
 * @param string $search Search term (raw).
 * @param string $period Allow-listed period.
 * @return string Unescaped URL.
 */
function oran_info_feed_url( $search, $period ) {
	$args = array();
	if ( '' !== $search ) {
		$args['s'] = rawurlencode( $search );
	}
	if ( 'all' !== $period ) {
		$args['period'] = $period;
	}
	return add_query_arg( $args, home_url( '/' ) );
}
