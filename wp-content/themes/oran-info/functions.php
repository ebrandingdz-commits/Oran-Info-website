<?php
/**
 * Oran Info theme bootstrap.
 *
 * @package OranInfo
 */

defined( 'ABSPATH' ) || exit;

define( 'ORAN_INFO_VERSION', '0.1.0' );

require_once __DIR__ . '/inc/query.php';
require_once __DIR__ . '/inc/seeder.php';
require_once __DIR__ . '/inc/tips.php';

add_action( 'after_setup_theme', 'oran_info_setup' );
/**
 * Theme supports.
 */
function oran_info_setup() {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'caption', 'style', 'script' ) );
}

add_action( 'wp_enqueue_scripts', 'oran_info_assets' );
/**
 * Front-end assets (no third-party libraries).
 */
function oran_info_assets() {
	wp_enqueue_style( 'oran-info', get_stylesheet_uri(), array(), ORAN_INFO_VERSION );
	wp_enqueue_script(
		'oran-info-slider',
		get_template_directory_uri() . '/assets/js/slider.js',
		array(),
		ORAN_INFO_VERSION,
		array(
			'strategy'  => 'defer',
			'in_footer' => true,
		)
	);
}
