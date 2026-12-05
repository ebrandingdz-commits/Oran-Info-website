/* Oran Info hero slider: dependency-free, RTL-safe (fade, no directional transforms). */
(function () {
	'use strict';
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	document.querySelectorAll('[data-hero]').forEach(function (hero) {
		var slides = hero.querySelectorAll('.hero__slide');
		if (slides.length < 2) {
			return;
		}
		var current = 0;
		var timer = null;

		function show(index) {
			slides[current].classList.remove('is-active');
			slides[current].setAttribute('aria-hidden', 'true');
			current = (index + slides.length) % slides.length;
			slides[current].classList.add('is-active');
			slides[current].removeAttribute('aria-hidden');
		}
		function stop() {
			if (timer) {
				clearInterval(timer);
				timer = null;
			}
		}
		function start() {
			stop();
			if (!reduceMotion) {
				timer = setInterval(function () { show(current + 1); }, 6000);
			}
		}

		hero.querySelector('[data-hero-prev]').addEventListener('click', function () { show(current - 1); start(); });
		hero.querySelector('[data-hero-next]').addEventListener('click', function () { show(current + 1); start(); });
		hero.addEventListener('mouseenter', stop);
		hero.addEventListener('mouseleave', start);
		hero.addEventListener('focusin', stop);
		hero.addEventListener('focusout', start);
		start();
	});
})();
