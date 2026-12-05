/* @author dxtr_dev / ebraind — https://freelance.ebraind.com/portfolio/benfettouma-wail-abderrahmane/ */
(function () {
	'use strict';

	/*
	 * Tip form receiver (https:// only). Empty = local demo: nothing is sent or stored.
	 * This file is public, so never put keys or tokens here. When you set an endpoint,
	 * also add its origin to connect-src in the CSP <meta> of contact.html.
	 * The receiving service must re-validate everything, including files.
	 */
	var FORM_ENDPOINT = '';

	var MAX_FILE_BYTES = 10 * 1024 * 1024;
	var FILE_TYPES = {
		jpg: 'image/jpeg',
		jpeg: 'image/jpeg',
		png: 'image/png',
		webp: 'image/webp',
		pdf: 'application/pdf',
		mp4: 'video/mp4',
		webm: 'video/webm'
	};
	var PERIOD_MAX_DAYS = { all: Infinity, today: 0, week: 6, month: 30 };

	function el(tag, className, text) {
		var node = document.createElement(tag);
		if (className) {
			node.className = className;
		}
		if (text !== undefined) {
			node.textContent = text;
		}
		return node;
	}

	/* Images from data must resolve to a same-origin http(s) URL; relative paths qualify. */
	function safeImageUrl(raw) {
		if (typeof raw !== 'string' || !raw) {
			return '';
		}
		try {
			var url = new URL(raw, window.location.href);
			var web = url.protocol === 'https:' || url.protocol === 'http:';
			return web && url.origin === window.location.origin ? url.href : '';
		} catch (e) {
			return '';
		}
	}

	function image(src, eager) {
		var url = safeImageUrl(src);
		if (!url) {
			return null;
		}
		var img = el('img');
		img.alt = '';
		img.loading = eager ? 'eager' : 'lazy';
		img.width = 800;
		img.height = 450;
		img.src = url;
		return img;
	}

	/* Dates are derived from daysAgo so the sample data never goes stale. */
	function dateElement(daysAgo) {
		var date = new Date();
		date.setDate(date.getDate() - daysAgo);
		var node = el('time', '', new Intl.DateTimeFormat('ar-DZ', { dateStyle: 'long' }).format(date));
		node.dateTime = [
			date.getFullYear(),
			String(date.getMonth() + 1).padStart(2, '0'),
			String(date.getDate()).padStart(2, '0')
		].join('-');
		return node;
	}

	/* Loose Arabic matching: ignore diacritics/tatweel and unify alef, yaa and taa marbuta. */
	function normalize(text) {
		return String(text)
			.toLowerCase()
			.replace(/[\u064B-\u065F\u0670\u0640]/g, '')
			.replace(/[أإآ]/g, 'ا')
			.replace(/ى/g, 'ي')
			.replace(/ة/g, 'ه')
			.trim();
	}

	function isArticle(item) {
		return !!item && typeof item.title === 'string' && Number.isInteger(item.daysAgo) && item.daysAgo >= 0;
	}

	function initSlider(hero, items) {
		var track = hero.querySelector('[data-hero-track]');
		var dotsBox = hero.querySelector('[data-hero-dots]');
		var prev = hero.querySelector('[data-hero-prev]');
		var next = hero.querySelector('[data-hero-next]');
		var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
		var current = 0;
		var timer = null;
		var hovered = false;
		var focused = false;

		var slides = items.map(function (item, i) {
			var slide = el('article', 'hero__slide');
			slide.setAttribute('aria-roledescription', 'slide');
			var img = image(item.image, i === 0);
			if (img) {
				slide.append(img);
			}
			var body = el('div', 'hero__body');
			body.append(el('span', 'badge', item.category || ''), el('h2', '', item.title), el('p', '', item.excerpt || ''), dateElement(item.daysAgo));
			slide.append(body);
			return slide;
		});
		var dots = slides.map(function (slide, i) {
			var dot = el('button', 'hero__dot');
			dot.type = 'button';
			dot.setAttribute('aria-label', 'الشريحة ' + (i + 1));
			dot.addEventListener('click', function () {
				show(i);
				schedule();
			});
			return dot;
		});
		track.replaceChildren.apply(track, slides);
		dotsBox.replaceChildren.apply(dotsBox, dots);

		function show(index) {
			current = (index + slides.length) % slides.length;
			slides.forEach(function (slide, i) {
				var active = i === current;
				slide.classList.toggle('is-active', active);
				slide.setAttribute('aria-hidden', String(!active));
				dots[i].setAttribute('aria-current', String(active));
			});
		}

		function schedule() {
			clearInterval(timer);
			if (slides.length > 1 && !hovered && !focused && !reduceMotion.matches) {
				timer = setInterval(function () { show(current + 1); }, 6000);
			}
		}

		prev.addEventListener('click', function () { show(current - 1); schedule(); });
		next.addEventListener('click', function () { show(current + 1); schedule(); });
		hero.addEventListener('mouseenter', function () { hovered = true; schedule(); });
		hero.addEventListener('mouseleave', function () { hovered = false; schedule(); });
		hero.addEventListener('focusin', function () { focused = true; schedule(); });
		hero.addEventListener('focusout', function (event) {
			focused = hero.contains(event.relatedTarget);
			schedule();
		});
		reduceMotion.addEventListener('change', schedule);

		prev.hidden = next.hidden = dotsBox.hidden = slides.length < 2;
		hero.hidden = slides.length === 0;
		if (slides.length) {
			show(0);
			schedule();
		}
	}

	function card(item) {
		var article = el('article', 'card');
		var img = image(item.image, false);
		if (img) {
			article.append(img);
		}
		var body = el('div', 'card__body');
		var meta = el('div', 'card__meta');
		meta.append(el('span', 'badge', item.category || ''), dateElement(item.daysAgo));
		body.append(meta, el('h3', '', item.title), el('p', '', item.excerpt || ''));
		article.append(body);
		return article;
	}

	function initHome(grid) {
		var status = document.querySelector('[data-status]');
		var search = document.querySelector('[data-search]');
		var tabs = document.querySelectorAll('[data-period]');
		var hero = document.querySelector('[data-hero]');
		var articles = [];
		var period = 'all';
		var loaded = false;

		function render() {
			if (!loaded) {
				return;
			}
			var query = normalize(search.elements.q.value);
			var matches = articles.filter(function (item) {
				return item.daysAgo <= PERIOD_MAX_DAYS[period] &&
					(!query || normalize([item.title, item.excerpt, item.category].join(' ')).indexOf(query) !== -1);
			});
			grid.replaceChildren.apply(grid, matches.map(card));
			status.textContent = matches.length ? 'عدد الأخبار: ' + matches.length : 'لا توجد أخبار مطابقة.';
		}

		tabs.forEach(function (tab) {
			tab.addEventListener('click', function () {
				period = Object.prototype.hasOwnProperty.call(PERIOD_MAX_DAYS, tab.dataset.period) ? tab.dataset.period : 'all';
				tabs.forEach(function (other) {
					other.setAttribute('aria-pressed', String(other === tab));
				});
				render();
			});
		});
		search.addEventListener('submit', function (event) {
			event.preventDefault();
			render();
		});
		search.elements.q.addEventListener('input', render);

		fetch('data/news.json')
			.then(function (response) {
				if (!response.ok) {
					throw new Error('HTTP ' + response.status);
				}
				return response.json();
			})
			.then(function (data) {
				articles = (Array.isArray(data) ? data : []).filter(isArticle)
					.sort(function (a, b) { return a.daysAgo - b.daysAgo; });
				loaded = true;
				initSlider(hero, articles.filter(function (item) { return item.featured === true; }));
				render();
			})
			.catch(function () {
				status.textContent = 'تعذر تحميل الأخبار. يرجى المحاولة لاحقا.';
			});
	}

	function fileError(file) {
		if (!file) {
			return '';
		}
		var ext = file.name.indexOf('.') === -1 ? '' : file.name.split('.').pop().toLowerCase();
		if (!Object.prototype.hasOwnProperty.call(FILE_TYPES, ext) || (file.type && file.type !== FILE_TYPES[ext])) {
			return 'نوع الملف غير مسموح. المسموح: JPG, PNG, WEBP, PDF, MP4, WEBM.';
		}
		if (file.size === 0 || file.size > MAX_FILE_BYTES) {
			return 'حجم الملف يجب ألا يتجاوز 10 ميغابايت.';
		}
		return '';
	}

	function isHttpsUrl(raw) {
		try {
			var url = new URL(raw);
			return url.protocol === 'https:' && !url.username && !url.password;
		} catch (e) {
			return false;
		}
	}

	function initTipForm(form) {
		var notice = document.querySelector('[data-notice]');
		var button = form.querySelector('[type="submit"]');
		var fileInput = form.elements.file;

		function say(message, ok) {
			notice.textContent = message;
			notice.className = 'notice ' + (ok ? 'is-ok' : 'is-error');
			notice.hidden = false;
		}

		fileInput.addEventListener('change', function () {
			var error = fileError(fileInput.files[0]);
			if (error) {
				fileInput.value = '';
				say(error, false);
			} else {
				notice.hidden = true;
			}
		});

		form.addEventListener('submit', function (event) {
			event.preventDefault();

			var data = new FormData();
			['name', 'contact', 'headline', 'summary', 'media_url'].forEach(function (key) {
				data.append(key, form.elements[key].value.trim());
			});

			/* Honeypot: pretend success, send nothing. */
			if (form.elements.website.value) {
				form.reset();
				say('تم استلام رسالتك.', true);
				return;
			}
			if (!data.get('headline') || !data.get('summary')) {
				say('العنوان والملخص مطلوبان.', false);
				return;
			}
			if (data.get('media_url') && !isHttpsUrl(data.get('media_url'))) {
				say('رابط الوسائط يجب أن يبدأ بـ https://', false);
				return;
			}
			var file = fileInput.files[0];
			var error = fileError(file);
			if (error) {
				say(error, false);
				return;
			}
			if (file) {
				data.append('file', file);
			}

			if (!FORM_ENDPOINT) {
				form.reset();
				say('وضع تجريبي: البيانات صالحة، لكن لم يتم إرسال أو حفظ أي شيء.', true);
				return;
			}
			if (!isHttpsUrl(FORM_ENDPOINT)) {
				say('خدمة الإرسال غير مهيأة بشكل صحيح.', false);
				return;
			}

			button.disabled = true;
			fetch(FORM_ENDPOINT, {
				method: 'POST',
				body: data,
				credentials: 'omit',
				referrerPolicy: 'no-referrer',
				headers: { Accept: 'application/json' }
			})
				.then(function (response) {
					if (!response.ok) {
						throw new Error('HTTP ' + response.status);
					}
					form.reset();
					say('شكرا لك! تم إرسال الخبر وسيراجعه المحرر.', true);
				})
				.catch(function () {
					say('تعذر الإرسال. يرجى المحاولة لاحقا.', false);
				})
				.finally(function () {
					button.disabled = false;
				});
		});

		/* The button ships disabled so nothing can be submitted without this script. */
		button.disabled = false;
	}

	var grid = document.querySelector('[data-news]');
	if (grid) {
		initHome(grid);
	}
	var tipForm = document.querySelector('[data-tip-form]');
	if (tipForm) {
		initTipForm(tipForm);
	}
})();
