<?php
/**
 * Home/search feed: hero slider, search bar, period tabs, article cards.
 * Shared by home and search requests (a GET `s` routes WP to search, not front-page).
 *
 * @package OranInfo
 */

defined( 'ABSPATH' ) || exit;

$oran_period = oran_info_get_period();
$oran_search = get_search_query( false );

if ( ! is_paged() && '' === $oran_search ) :
	$oran_hero = oran_info_hero_query();
	if ( $oran_hero->have_posts() ) :
		?>
		<section class="hero" data-hero aria-roledescription="carousel" aria-label="<?php esc_attr_e( 'Featured news', 'oran-info' ); ?>">
			<?php
			$oran_i = 0;
			while ( $oran_hero->have_posts() ) :
				$oran_hero->the_post();
				?>
				<article class="hero__slide<?php echo 0 === $oran_i ? ' is-active' : ''; ?>"<?php echo 0 === $oran_i ? '' : ' aria-hidden="true"'; ?>>
					<?php
					if ( has_post_thumbnail() ) {
						the_post_thumbnail(
							'large',
							array(
								'class'   => 'hero__img',
								'alt'     => '',
								'loading' => 0 === $oran_i ? 'eager' : 'lazy',
							)
						);
					}
					?>
					<div class="hero__body">
						<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
						<h2><a href="<?php echo esc_url( get_permalink() ); ?>"><?php echo esc_html( get_the_title() ); ?></a></h2>
					</div>
				</article>
				<?php
				++$oran_i;
			endwhile;
			wp_reset_postdata();
			if ( $oran_i > 1 ) :
				?>
				<button type="button" class="hero__btn hero__btn--prev" data-hero-prev aria-label="<?php esc_attr_e( 'Previous', 'oran-info' ); ?>">&lsaquo;</button>
				<button type="button" class="hero__btn hero__btn--next" data-hero-next aria-label="<?php esc_attr_e( 'Next', 'oran-info' ); ?>">&rsaquo;</button>
			<?php endif; ?>
		</section>
		<?php
	endif;
endif;
?>

<form class="news-search" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="screen-reader-text" for="news-s"><?php esc_html_e( 'Search news', 'oran-info' ); ?></label>
	<input id="news-s" type="search" name="s" value="<?php echo esc_attr( $oran_search ); ?>" placeholder="<?php esc_attr_e( 'Search news…', 'oran-info' ); ?>">
	<?php if ( 'all' !== $oran_period ) : ?>
		<input type="hidden" name="period" value="<?php echo esc_attr( $oran_period ); ?>">
	<?php endif; ?>
	<button type="submit"><?php esc_html_e( 'Search', 'oran-info' ); ?></button>
</form>

<nav class="period-tabs" aria-label="<?php esc_attr_e( 'Filter by date', 'oran-info' ); ?>">
	<?php foreach ( oran_info_periods() as $oran_key => $oran_label ) : ?>
		<a href="<?php echo esc_url( oran_info_feed_url( $oran_search, $oran_key ) ); ?>"<?php echo $oran_key === $oran_period ? ' class="is-active" aria-current="page"' : ''; ?>><?php echo esc_html( $oran_label ); ?></a>
	<?php endforeach; ?>
</nav>

<?php if ( have_posts() ) : ?>
	<div class="news-grid">
		<?php
		while ( have_posts() ) :
			the_post();
			?>
			<article <?php post_class( 'news-card' ); ?>>
				<?php if ( has_post_thumbnail() ) : ?>
					<a href="<?php echo esc_url( get_permalink() ); ?>" tabindex="-1" aria-hidden="true"><?php the_post_thumbnail( 'medium_large' ); ?></a>
				<?php endif; ?>
				<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
				<h3><a href="<?php echo esc_url( get_permalink() ); ?>"><?php echo esc_html( get_the_title() ); ?></a></h3>
				<p><?php echo esc_html( wp_trim_words( get_the_excerpt(), 25 ) ); ?></p>
			</article>
		<?php endwhile; ?>
	</div>
	<nav class="pagination"><?php echo wp_kses_post( (string) paginate_links() ); ?></nav>
<?php else : ?>
	<p class="news-empty"><?php esc_html_e( 'No news found for this filter.', 'oran-info' ); ?></p>
<?php endif; ?>
