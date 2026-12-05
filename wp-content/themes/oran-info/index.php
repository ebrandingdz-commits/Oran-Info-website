<?php
/**
 * Main template: single posts/pages, or the news feed for home/search/archives.
 *
 * @package OranInfo
 */

defined( 'ABSPATH' ) || exit;

get_header();

if ( is_singular() ) :
	while ( have_posts() ) :
		the_post();
		?>
		<article <?php post_class( 'entry' ); ?>>
			<h1><?php echo esc_html( get_the_title() ); ?></h1>
			<?php if ( 'post' === get_post_type() ) : ?>
				<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
			<?php endif; ?>
			<div class="entry__content"><?php the_content(); ?></div>
		</article>
		<?php
	endwhile;
else :
	get_template_part( 'template-parts/news-feed' );
endif;

get_footer();
