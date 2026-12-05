<?php
/**
 * Template Name: Contact & News Tips
 *
 * Page intro (editor content) followed by the moderated news-tip form.
 * Direction comes from language_attributes() in header.php; styles use logical properties.
 *
 * @package OranInfo
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	?>
	<article <?php post_class( 'entry entry--contact' ); ?>>
		<h1><?php echo esc_html( get_the_title() ); ?></h1>
		<div class="entry__content"><?php the_content(); ?></div>
		<?php echo do_shortcode( '[oran_news_tip]' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- shortcode output is escaped internally. ?>
	</article>
	<?php
endwhile;

get_footer();
