/* @author dxtr_dev / ebraind — https://freelance.ebraind.com/portfolio/benfettouma-wail-abderrahmane/ */
/* Loaded synchronously in <head> so lang/dir are right before first paint. Only place that uses storage. */
(function () {
	'use strict';
	var KEY = 'oran-info-lang';

	function valid(value) {
		return value === 'ar' || value === 'fr' ? value : 'fr';
	}
	function apply(lang) {
		document.documentElement.lang = lang;
		document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
	}

	var current = 'fr';
	try {
		current = valid(window.localStorage.getItem(KEY));
	} catch (e) {
		/* Storage blocked: keep French. */
	}
	apply(current);

	window.OranLang = {
		get: function () { return current; },
		set: function (value) {
			current = valid(value);
			apply(current);
			try {
				window.localStorage.setItem(KEY, current);
			} catch (e) {
				/* Not persisted; the switch still works for this page. */
			}
		}
	};
})();
