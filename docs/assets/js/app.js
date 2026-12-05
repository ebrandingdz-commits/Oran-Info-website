/* @author dxtr_dev / ebraind — https://freelance.ebraind.com/portfolio/benfettouma-wail-abderrahmane/ */
(function () {
	'use strict';

	/*
	 * Tip form receiver (https:// only). Empty = nothing is transmitted or stored.
	 * This file is public, so never put keys or tokens here. When you set an endpoint,
	 * also add its origin to connect-src in the CSP <meta> of contact.html.
	 * The receiving service must re-validate everything, including files.
	 */
	var FORM_ENDPOINT = '';

	var MAX_FILE_BYTES = 10 * 1024 * 1024;
	var FILE_TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf', mp4: 'video/mp4', webm: 'video/webm' };
	/* Sidebar periods never overlap: week = 1-6 days old, month = 7-30. */
	var PERIODS = { all: [1, 30], week: [1, 6], month: [7, 30] };
	var TYPES = { article: 'typeArticle', video: 'typeVideo', post: 'typePost' };
	var CASE_STATUSES = { active: true, closed: true };

	/* Image folders are a fixed allow-list. File names come from media-manifest.json and must match
	 * MEDIA_FILE (same rule as scripts/sync-images.py). Anything else falls back to default.svg. */
	var MEDIA_DIRS = { news: 'assets/img/news/', wanted: 'assets/img/wanted/', missing: 'assets/img/missing/', solidarite: 'assets/img/solidarite/' };
	var MEDIA_FILE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,100}\.(jpe?g|png|webp|svg)$/i;

	var I18N = {
		fr: {
			brand: 'Oran Info', mainNav: 'Navigation principale', langGroup: 'Langue', navHome: 'Accueil', navDisparus: 'Disparus', navRecherches: 'Recherchés', navSolidarite: 'Solidarité', navTip: 'Signaler', credit: 'Réalisation',
			homeTitle: 'Oran Info — L\'actualité d\'Oran', homeDesc: 'Oran Info : l\'actualité d\'Oran et d\'Algérie.', homeH1: 'L\'actualité d\'Oran',
			contactTitle: 'Proposer une info — Oran Info', contactDesc: 'Proposez une information à la rédaction d\'Oran Info.',
			disparusTitle: 'Disparus — Oran Info', disparusDesc: 'Dossiers fictifs de personnes disparues — Oran Info.', disparusH1: 'Personnes disparues',
			recherchesTitle: 'Recherchés — Oran Info', recherchesDesc: 'Avis fictifs de personnes recherchées — Oran Info.', recherchesH1: 'Personnes recherchées',
			fictionNotice: 'Contenu fictif à titre d\'exemple : aucun de ces faits ni de ces dossiers n\'est réel.',
			heroLabel: 'À la une', prev: 'Précédent', next: 'Suivant', slide: 'Diapositive',
			searchLabel: 'Rechercher une actualité', searchPlaceholder: 'Rechercher une actualité…', searchButton: 'Rechercher',
			caseSearchLabel: 'Rechercher par nom, dossier ou zone', caseSearchPlaceholder: 'Rechercher par nom, dossier ou zone…', caseStatusLabel: 'Statut',
			statusAll: 'Tous', statusOpen: 'En cours', statusWanted: 'Recherché', statusClosedMissing: 'Retrouvé', statusClosedWanted: 'Interpellé',
			caseEmpty: 'Aucun dossier ne correspond à votre recherche.', caseAge: 'Âge (fourchette)', areaMissing: 'Dernière localisation', areaWanted: 'Zone signalée',
			solidariteTitle: 'Solidarité — Oran Info', solidariteDesc: 'Campagnes humanitaires fictives — Oran Info.', solidariteH1: 'Campagnes de solidarité',
			campaignNoPay: 'Ce site ne collecte aucun don. Pour participer ou poser une question, contactez la rédaction.', campaignRaised: 'Collecté', campaignGoal: 'Objectif',
			campaignCurrency: 'DA', campaignReached: 'Objectif atteint', campaignContact: 'Contacter la rédaction', noCampaign: 'Aucune campagne en cours.',
			loading: 'Chargement…', loadError: 'Impossible de charger les informations. Veuillez réessayer plus tard.', results: 'Résultats', empty: 'Aucune actualité trouvée.',
			today: 'Aujourd\'hui', sideTitle: 'Semaine & mois', periodGroup: 'Période', all: 'Tout', week: 'Semaine', month: 'Mois',
			typeArticle: 'Article', typeVideo: 'Vidéo', typePost: 'Post',
			tipHeading: 'Proposer une info', tipIntro: 'Partagez une information avec la rédaction. Les champs marqués * sont obligatoires.',
			fName: 'Nom', fContact: 'E-mail ou téléphone', fHeadline: 'Titre *', fSummary: 'Résumé *', fUrl: 'Lien vers un média (facultatif)',
			fFile: 'Photo, vidéo ou document (facultatif)', fFileHelp: 'JPG, PNG, WEBP, PDF, MP4, WEBM — 10 Mo maximum.', send: 'Envoyer',
			errRequired: 'Le titre et le résumé sont obligatoires.', errUrl: 'Le lien doit commencer par https://',
			errType: 'Type de fichier non autorisé. Formats acceptés : JPG, PNG, WEBP, PDF, MP4, WEBM.', errSize: 'Le fichier doit contenir des données et ne pas dépasser 10 Mo.',
			checked: 'Formulaire vérifié. L\'envoi en ligne n\'est pas encore activé : rien n\'a été transmis et votre texte reste affiché.',
			sent: 'Merci ! Votre information a été transmise à la rédaction.', received: 'Merci pour votre message.',
			errConfig: 'Le service d\'envoi est mal configuré.', errSend: 'L\'envoi a échoué. Veuillez réessayer plus tard.'
		},
		ar: {
			brand: 'أورون إنفو', mainNav: 'التنقل الرئيسي', langGroup: 'اللغة', navHome: 'الرئيسية', navDisparus: 'المفقودون', navRecherches: 'المطلوبون', navSolidarite: 'حملات إنسانية', navTip: 'أرسل بلاغاً', credit: 'تطوير',
			homeTitle: 'أورون إنفو — أخبار وهران', homeDesc: 'أورون إنفو: أخبار وهران والجزائر.', homeH1: 'أخبار وهران',
			contactTitle: 'أرسل خبراً — أورون إنفو', contactDesc: 'أرسل خبراً إلى تحرير أورون إنفو.',
			disparusTitle: 'المفقودون — أورون إنفو', disparusDesc: 'ملفات وهمية لأشخاص مفقودين — أورون إنفو.', disparusH1: 'الأشخاص المفقودون',
			recherchesTitle: 'المطلوبون — أورون إنفو', recherchesDesc: 'إعلانات وهمية لأشخاص مطلوبين — أورون إنفو.', recherchesH1: 'الأشخاص المطلوبون',
			fictionNotice: 'محتوى وهمي لأغراض العرض: لا تمثل هذه الأخبار ولا الملفات وقائع حقيقية.',
			heroLabel: 'أبرز العناوين', prev: 'السابق', next: 'التالي', slide: 'الشريحة',
			searchLabel: 'ابحث في الأخبار', searchPlaceholder: 'ابحث في الأخبار…', searchButton: 'بحث',
			caseSearchLabel: 'ابحث بالاسم أو رقم الملف أو المنطقة', caseSearchPlaceholder: 'ابحث بالاسم أو رقم الملف أو المنطقة…', caseStatusLabel: 'الحالة',
			statusAll: 'الكل', statusOpen: 'قيد المتابعة', statusWanted: 'مطلوب', statusClosedMissing: 'تم العثور عليه', statusClosedWanted: 'تم التوقيف',
			caseEmpty: 'لا يوجد ملف يطابق بحثك.', caseAge: 'العمر (تقريبي)', areaMissing: 'آخر موقع معروف', areaWanted: 'المنطقة المبلّغ عنها',
			solidariteTitle: 'حملات إنسانية — أورون إنفو', solidariteDesc: 'حملات إنسانية وهمية — أورون إنفو.', solidariteH1: 'حملات التضامن',
			campaignNoPay: 'لا يجمع هذا الموقع أي تبرعات. للمشاركة أو لطرح سؤال، تواصلوا مع التحرير.', campaignRaised: 'تم جمعه', campaignGoal: 'الهدف',
			campaignCurrency: 'دج', campaignReached: 'تم بلوغ الهدف', campaignContact: 'تواصل مع التحرير', noCampaign: 'لا توجد حملات حالياً.',
			loading: 'جارٍ التحميل…', loadError: 'تعذر تحميل المعلومات. يرجى المحاولة لاحقاً.', results: 'النتائج', empty: 'لا توجد أخبار مطابقة.',
			today: 'اليوم', sideTitle: 'الأسبوع والشهر', periodGroup: 'الفترة', all: 'الكل', week: 'الأسبوع', month: 'الشهر',
			typeArticle: 'مقال', typeVideo: 'فيديو', typePost: 'منشور',
			tipHeading: 'أرسل خبراً', tipIntro: 'شارك خبراً مع فريق التحرير. الحقول المعلمة بـ * مطلوبة.',
			fName: 'الاسم', fContact: 'البريد الإلكتروني أو الهاتف', fHeadline: 'العنوان *', fSummary: 'الملخص *', fUrl: 'رابط وسائط (اختياري)',
			fFile: 'صورة أو فيديو أو ملف (اختياري)', fFileHelp: 'JPG, PNG, WEBP, PDF, MP4, WEBM — بحد أقصى 10 ميغابايت.', send: 'إرسال',
			errRequired: 'العنوان والملخص مطلوبان.', errUrl: 'يجب أن يبدأ الرابط بـ https://',
			errType: 'نوع الملف غير مسموح. المسموح: JPG, PNG, WEBP, PDF, MP4, WEBM.', errSize: 'يجب ألا يكون الملف فارغاً وألا يتجاوز 10 ميغابايت.',
			checked: 'تم التحقق من النموذج. الإرسال عبر الموقع غير مفعّل بعد: لم يُرسل أي شيء، ونصّك باقٍ هنا.',
			sent: 'شكراً لك! وصل خبرك إلى فريق التحرير.', received: 'شكراً على رسالتك.',
			errConfig: 'خدمة الإرسال غير مهيأة بشكل صحيح.', errSend: 'تعذر الإرسال. يرجى المحاولة لاحقاً.'
		}
	};

	var lang = window.OranLang.get();
	var renderers = [];

	function t(key) {
		return I18N[lang][key] || '';
	}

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

	function each(selector, fn) {
		document.querySelectorAll(selector).forEach(fn);
	}

	function applyLanguage() {
		each('[data-i18n]', function (node) { node.textContent = t(node.dataset.i18n); });
		each('[data-i18n-aria]', function (node) { node.setAttribute('aria-label', t(node.dataset.i18nAria)); });
		each('[data-i18n-placeholder]', function (node) { node.setAttribute('placeholder', t(node.dataset.i18nPlaceholder)); });
		each('[data-i18n-content]', function (node) { node.setAttribute('content', t(node.dataset.i18nContent)); });
		each('[data-lang]', function (button) { button.setAttribute('aria-pressed', String(button.dataset.lang === lang)); });
		renderers.forEach(function (render) { render(); });
	}

	function loadJson(url) {
		return fetch(url, { credentials: 'omit' }).then(function (response) {
			if (!response.ok) {
				throw new Error('HTTP ' + response.status);
			}
			return response.json();
		});
	}

	/* A missing or broken manifest is not fatal: every category then uses its default.svg. */
	function loadManifest() {
		return loadJson('data/media-manifest.json').catch(function () { return null; });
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

	/* Called once per item when data loads, never on render, so images do not reshuffle on search or language switch. */
	function chooseMedia(manifest, category, explicit) {
		var dir = MEDIA_DIRS[category];
		if (!dir) {
			return { src: '', fallback: '' };
		}
		/* An explicit "image" in the data is a bare file name, checked exactly like manifest names. */
		if (typeof explicit === 'string' && MEDIA_FILE.test(explicit) && explicit.indexOf('..') === -1) {
			return { src: dir + explicit, fallback: dir + 'default.svg' };
		}
		var names = manifest && Array.isArray(manifest[category]) ? manifest[category].filter(function (name) {
			return typeof name === 'string' && MEDIA_FILE.test(name) && name.indexOf('..') === -1;
		}) : [];
		var name = names.length ? names[Math.floor(Math.random() * names.length)] : 'default.svg';
		return { src: dir + name, fallback: dir + 'default.svg' };
	}

	function image(media) {
		var img = el('img');
		img.alt = '';
		img.loading = 'eager';
		img.width = 800;
		img.height = 450;
		var backup = safeImageUrl(media.fallback);
		var src = safeImageUrl(media.src) || backup;
		if (src) {
			img.src = src;
		}
		img.addEventListener('error', function () {
			if (backup && img.getAttribute('src') !== backup) {
				img.src = backup;
			}
		});
		return img;
	}

	/* Dates are derived from daysAgo, relative to the visitor's clock. */
	function dateElement(daysAgo) {
		var date = new Date();
		date.setDate(date.getDate() - daysAgo);
		var node = el('time', '', new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'fr-DZ', { dateStyle: 'long' }).format(date));
		node.dateTime = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
		return node;
	}

	/* Accent-insensitive French and loose Arabic matching. */
	function normalize(text) {
		return String(text)
			.toLowerCase()
			.normalize('NFD')
			.replace(/[̀-ًͯ-ٰٟـ]/g, '')
			.replace(/’/g, '\'')
			.replace(/ى/g, 'ي')
			.replace(/ة/g, 'ه')
			.trim();
	}

	function isText(value) {
		return !!value && typeof value.title === 'string' && typeof value.summary === 'string' && typeof value.category === 'string';
	}

	function isArticle(item) {
		return !!item && Number.isInteger(item.daysAgo) && item.daysAgo >= 0 &&
			Object.prototype.hasOwnProperty.call(TYPES, item.type) && isText(item.fr) && isText(item.ar);
	}

	function isCaseText(value) {
		return !!value && typeof value.identity === 'string' && typeof value.area === 'string' && typeof value.summary === 'string';
	}

	function isCase(item, kind) {
		return !!item && item.kind === kind && CASE_STATUSES[item.status] === true &&
			typeof item.caseId === 'string' && item.caseId.length > 0 && item.caseId.length <= 32 &&
			Number.isInteger(item.daysAgo) && item.daysAgo >= 0 &&
			Number.isInteger(item.ageMin) && Number.isInteger(item.ageMax) &&
			isCaseText(item.fr) && isCaseText(item.ar);
	}

	/* Header hides on scroll down past its own height and returns on scroll up. Passive + rAF; never hidden while focus is inside it. */
	function initHeader() {
		var header = document.querySelector('[data-site-header]');
		if (!header) {
			return;
		}
		var lastY = window.scrollY;
		var queued = false;

		function setHidden(hidden) {
			header.classList.toggle('is-hidden', hidden);
		}

		function update() {
			queued = false;
			var y = Math.max(0, window.scrollY);
			if (y <= header.offsetHeight || header.contains(document.activeElement)) {
				setHidden(false);
				lastY = y;
				return;
			}
			var delta = y - lastY;
			if (delta > 8) {
				setHidden(true);
				lastY = y;
			} else if (delta < -8) {
				setHidden(false);
				lastY = y;
			}
		}

		window.addEventListener('scroll', function () {
			if (!queued) {
				queued = true;
				window.requestAnimationFrame(update);
			}
		}, { passive: true });
		header.addEventListener('focusin', function () { setHidden(false); });
	}

	/* Listeners are bound once; setItems() only replaces slide content. */
	function createSlider(hero) {
		var track = hero.querySelector('[data-hero-track]');
		var dotsBox = hero.querySelector('[data-hero-dots]');
		var prev = hero.querySelector('[data-hero-prev]');
		var next = hero.querySelector('[data-hero-next]');
		var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
		var slides = [];
		var dots = [];
		var current = 0;
		var timer = null;
		var hovered = false;
		var focused = false;

		function show(index) {
			if (!slides.length) {
				return;
			}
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

		function go(index) {
			show(index);
			schedule();
		}

		prev.addEventListener('click', function () { go(current - 1); });
		next.addEventListener('click', function () { go(current + 1); });
		hero.addEventListener('mouseenter', function () { hovered = true; schedule(); });
		hero.addEventListener('mouseleave', function () { hovered = false; schedule(); });
		hero.addEventListener('focusin', function () { focused = true; schedule(); });
		hero.addEventListener('focusout', function (event) {
			focused = hero.contains(event.relatedTarget);
			schedule();
		});
		reduceMotion.addEventListener('change', schedule);

		return function setItems(items) {
			slides = items.map(function (item) {
				var text = item[lang];
				var slide = el('article', 'hero__slide');
				slide.setAttribute('aria-roledescription', 'slide');
				var body = el('div', 'hero__body');
				var meta = el('div', 'meta');
				meta.append(el('span', 'badge', text.category), dateElement(item.daysAgo));
				body.append(meta, el('h2', '', text.title), el('p', '', text.summary));
				slide.append(image(item.media), body);
				return slide;
			});
			dots = slides.map(function (slide, i) {
				var dot = el('button', 'hero__dot');
				dot.type = 'button';
				dot.setAttribute('aria-label', t('slide') + ' ' + (i + 1));
				dot.addEventListener('click', function () { go(i); });
				return dot;
			});
			track.replaceChildren.apply(track, slides);
			dotsBox.replaceChildren.apply(dotsBox, dots);
			prev.hidden = next.hidden = dotsBox.hidden = slides.length < 2;
			hero.hidden = slides.length === 0;
			show(current < slides.length ? current : 0);
			schedule();
		};
	}

	function feedPost(item) {
		var text = item[lang];
		var post = el('article', 'post');
		var head = el('div', 'post__head');
		var avatar = el('span', 'post__avatar', 'OI');
		avatar.setAttribute('aria-hidden', 'true');
		var who = el('div');
		var meta = el('div', 'meta');
		meta.append(dateElement(item.daysAgo), el('span', 'badge badge--dark', t(TYPES[item.type])));
		who.append(el('span', 'post__source', t('brand')), meta);
		head.append(avatar, who);

		var body = el('div', 'post__body');
		body.append(el('span', 'badge badge--outline', text.category), el('h3', '', text.title), el('p', '', text.summary));

		var media = el('div', 'post__media');
		media.append(image(item.media));
		if (item.type === 'video') {
			var play = el('span', 'play');
			play.setAttribute('aria-hidden', 'true');
			media.append(play);
		}
		post.append(head, body, media);
		return post;
	}

	function sideItem(item) {
		var row = el('li', 'item');
		var box = el('div');
		box.append(el('h3', '', item[lang].title), el('span', 'badge', t(item.daysAgo <= PERIODS.week[1] ? 'week' : 'month')));
		row.append(image(item.media), box);
		return row;
	}

	function initHome(feed) {
		var side = document.querySelector('[data-side]');
		var status = document.querySelector('[data-status]');
		var search = document.querySelector('[data-search]');
		var setSlides = createSlider(document.querySelector('[data-hero]'));
		var articles = null;
		var failed = false;
		var period = 'all';

		/* The status line is script-managed from here on, not by applyLanguage(). */
		status.removeAttribute('data-i18n');

		function renderLists() {
			if (!articles) {
				status.textContent = t(failed ? 'loadError' : 'loading');
				return;
			}
			var query = normalize(search.elements.q.value);
			var matches = articles.filter(function (item) {
				var text = item[lang];
				return !query || normalize([text.title, text.summary, text.category].join(' ')).indexOf(query) !== -1;
			});
			var todays = matches.filter(function (item) { return item.daysAgo === 0; });
			var older = matches.filter(function (item) {
				return item.daysAgo >= PERIODS[period][0] && item.daysAgo <= PERIODS[period][1];
			});

			feed.replaceChildren.apply(feed, todays.length ? todays.map(feedPost) : [el('p', 'empty', t('empty'))]);
			side.replaceChildren.apply(side, older.length ? older.map(sideItem) : [el('li', 'empty', t('empty'))]);
			status.textContent = query ? t('results') + ' : ' + (todays.length + older.length) : '';
		}

		each('[data-period]', function (button) {
			button.addEventListener('click', function () {
				period = Object.prototype.hasOwnProperty.call(PERIODS, button.dataset.period) ? button.dataset.period : 'all';
				each('[data-period]', function (other) {
					other.setAttribute('aria-pressed', String(other === button));
				});
				renderLists();
			});
		});
		search.addEventListener('submit', function (event) {
			event.preventDefault();
			renderLists();
		});
		search.elements.q.addEventListener('input', renderLists);

		function renderAll() {
			if (articles) {
				setSlides(articles.filter(function (item) { return item.featured === true; }));
			}
			renderLists();
		}
		renderers.push(renderAll);

		Promise.all([loadJson('data/news.json'), loadManifest()])
			.then(function (results) {
				var data = results[0];
				var manifest = results[1];
				articles = (Array.isArray(data) ? data : []).filter(isArticle)
					.sort(function (a, b) { return a.daysAgo - b.daysAgo; })
					.map(function (item) {
						item.media = chooseMedia(manifest, 'news', item.image);
						return item;
					});
				renderAll();
			})
			.catch(function () {
				failed = true;
				renderLists();
			});
	}

	function statusKey(kind, status) {
		if (status === 'active') {
			return kind === 'wanted' ? 'statusWanted' : 'statusOpen';
		}
		return kind === 'wanted' ? 'statusClosedWanted' : 'statusClosedMissing';
	}

	function caseCard(item, kind) {
		var text = item[lang];
		var card = el('article', 'case');
		var media = el('div', 'case__media');
		media.append(image(item.media));

		var body = el('div', 'case__body');
		var top = el('div', 'meta');
		top.append(el('span', 'badge' + (item.status === 'closed' ? ' badge--dark' : ''), t(statusKey(kind, item.status))), el('span', 'case__id', item.caseId));
		var facts = el('dl');
		facts.append(el('dt', '', t('caseAge')), el('dd', '', item.ageMin + '–' + item.ageMax));
		facts.append(el('dt', '', t(kind === 'wanted' ? 'areaWanted' : 'areaMissing')), el('dd', '', text.area));
		body.append(top, el('h2', '', text.identity), facts, el('p', '', text.summary), dateElement(item.daysAgo));

		card.append(media, body);
		return card;
	}

	/* Shared by disparus.html (kind "missing") and recherches.html (kind "wanted"). */
	function initCases(grid) {
		var kind = grid.dataset.caseKind === 'wanted' ? 'wanted' : 'missing';
		var form = document.querySelector('[data-case-form]');
		var status = document.querySelector('[data-case-status]');
		var filter = document.querySelector('[data-case-filter]');
		var cases = null;
		var failed = false;

		/* The status line is script-managed from here on, not by applyLanguage(). */
		status.removeAttribute('data-i18n');

		function render() {
			if (!cases) {
				status.textContent = t(failed ? 'loadError' : 'loading');
				return;
			}
			var query = normalize(form.elements.q.value);
			var state = filter.value;
			var matches = cases.filter(function (item) {
				var text = item[lang];
				return (state === 'all' || item.status === state) &&
					(!query || normalize([text.identity, text.area, text.summary, item.caseId].join(' ')).indexOf(query) !== -1);
			});
			grid.replaceChildren.apply(grid, matches.length ? matches.map(function (item) { return caseCard(item, kind); }) : [el('p', 'empty', t('caseEmpty'))]);
			status.textContent = query || state !== 'all' ? t('results') + ' : ' + matches.length : '';
		}

		renderers.push(render);
		form.addEventListener('submit', function (event) {
			event.preventDefault();
			render();
		});
		form.elements.q.addEventListener('input', render);
		filter.addEventListener('change', render);

		Promise.all([loadJson('data/cases.json'), loadManifest()])
			.then(function (results) {
				var data = results[0];
				var manifest = results[1];
				cases = (Array.isArray(data) ? data : []).filter(function (item) { return isCase(item, kind); })
					.sort(function (a, b) { return a.daysAgo - b.daysAgo; })
					.map(function (item) {
						item.media = chooseMedia(manifest, kind, item.image);
						return item;
					});
				render();
			})
			.catch(function () {
				failed = true;
				render();
			});
	}

	function isCampaign(item) {
		return !!item && Number.isInteger(item.daysAgo) && item.daysAgo >= 0 &&
			Number.isInteger(item.raised) && item.raised >= 0 &&
			Number.isInteger(item.goal) && item.goal > 0 &&
			isText(item.fr) && isText(item.ar);
	}

	function amount(value) {
		return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : 'fr-DZ').format(value) + ' ' + t('campaignCurrency');
	}

	/* The bar uses the native <progress> element; its width is never set through an inline style (CSP). */
	function campaignCard(item) {
		var text = item[lang];
		var shown = Math.min(item.raised, item.goal);
		var percent = Math.round((shown / item.goal) * 100);
		var card = el('article', 'case');
		var media = el('div', 'case__media');
		media.append(image(item.media));

		var body = el('div', 'case__body');
		var top = el('div', 'meta');
		top.append(el('span', 'badge', text.category), dateElement(item.daysAgo));
		var bar = el('progress');
		bar.setAttribute('max', String(item.goal));
		bar.setAttribute('value', String(shown));
		bar.setAttribute('aria-label', text.title);
		var facts = el('dl');
		facts.append(el('dt', '', t('campaignRaised')), el('dd', '', amount(item.raised)));
		facts.append(el('dt', '', t('campaignGoal')), el('dd', '', amount(item.goal)));
		var pct = el('p', 'campaign__status', item.raised >= item.goal ? t('campaignReached') : percent + ' %');
		var link = el('a', 'btn campaign__btn', t('campaignContact'));
		link.href = 'contact.html';
		body.append(top, el('h2', '', text.title), el('p', '', text.summary), bar, facts, pct, link);

		card.append(media, body);
		return card;
	}

	function initCampaigns(grid) {
		var status = document.querySelector('[data-campaign-status]');
		var campaigns = null;
		var failed = false;

		/* The status line is script-managed from here on, not by applyLanguage(). */
		status.removeAttribute('data-i18n');

		function render() {
			if (!campaigns) {
				status.textContent = t(failed ? 'loadError' : 'loading');
				return;
			}
			grid.replaceChildren.apply(grid, campaigns.length ? campaigns.map(campaignCard) : [el('p', 'empty', t('noCampaign'))]);
			status.textContent = '';
		}

		renderers.push(render);

		Promise.all([loadJson('data/campaigns.json'), loadManifest()])
			.then(function (results) {
				var data = results[0];
				var manifest = results[1];
				campaigns = (Array.isArray(data) ? data : []).filter(isCampaign)
					.sort(function (a, b) { return a.daysAgo - b.daysAgo; })
					.map(function (item) {
						item.media = chooseMedia(manifest, 'solidarite', item.image);
						return item;
					});
				render();
			})
			.catch(function () {
				failed = true;
				render();
			});
	}

	function fileError(file) {
		if (!file) {
			return '';
		}
		var ext = file.name.indexOf('.') === -1 ? '' : file.name.split('.').pop().toLowerCase();
		if (!Object.prototype.hasOwnProperty.call(FILE_TYPES, ext) || (file.type && file.type !== FILE_TYPES[ext])) {
			return 'errType';
		}
		return file.size === 0 || file.size > MAX_FILE_BYTES ? 'errSize' : '';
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
		var message = '';

		function renderNotice() {
			notice.textContent = message ? t(message) : '';
		}

		/* Stores the message key so the notice follows a language switch. */
		function say(key, ok) {
			message = key;
			notice.className = 'notice' + (ok ? '' : ' is-error');
			notice.hidden = !key;
			renderNotice();
		}

		renderers.push(renderNotice);

		fileInput.addEventListener('change', function () {
			var error = fileError(fileInput.files[0]);
			if (error) {
				fileInput.value = '';
			}
			say(error, false);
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
				say('received', true);
				return;
			}
			if (!data.get('headline') || !data.get('summary')) {
				say('errRequired', false);
				return;
			}
			if (data.get('media_url') && !isHttpsUrl(data.get('media_url'))) {
				say('errUrl', false);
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

			/* No receiver: say so and keep the visitor's text. */
			if (!FORM_ENDPOINT) {
				say('checked', true);
				return;
			}
			if (!isHttpsUrl(FORM_ENDPOINT)) {
				say('errConfig', false);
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
					say('sent', true);
				})
				.catch(function () {
					say('errSend', false);
				})
				.finally(function () {
					button.disabled = false;
				});
		});

		/* The button ships disabled so nothing can be submitted without this script. */
		button.disabled = false;
	}

	each('[data-year]', function (node) { node.textContent = String(new Date().getFullYear()); });
	each('[data-lang]', function (button) {
		button.addEventListener('click', function () {
			window.OranLang.set(button.dataset.lang);
			lang = window.OranLang.get();
			applyLanguage();
		});
	});

	initHeader();

	var feed = document.querySelector('[data-feed]');
	if (feed) {
		initHome(feed);
	}
	var caseGrid = document.querySelector('[data-case-grid]');
	if (caseGrid) {
		initCases(caseGrid);
	}
	var campaignGrid = document.querySelector('[data-campaign-grid]');
	if (campaignGrid) {
		initCampaigns(campaignGrid);
	}
	var tipForm = document.querySelector('[data-tip-form]');
	if (tipForm) {
		initTipForm(tipForm);
	}
	applyLanguage();
})();
