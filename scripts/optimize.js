/* global hexo */
'use strict';

/**
 * Post-process rendered HTML for faster first paint and smoother preloader exit:
 * 1. Remove unused Google Fonts preconnect tags when external fonts are disabled.
 * 2. Preload critical CSS and (on home) the light banner image.
 * 3. Cap preloader duration to <= 800ms (or 350ms after DOMContentLoaded) while keeping fade transition.
 */
hexo.extend.filter.register('after_render:html', function (html, data) {
  if (!html || typeof html !== 'string') return html;

  // 1. Strip unused Google Fonts preconnects
  html = html
    .replace(/\s*<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*/g, '\n')
    .replace(/\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\s*/g, '\n');

  // 2. Preload critical CSS in <head> (no banner image needed with Swiss CSS grid)
  const preloads = ['<link rel="preload" as="style" href="/css/style.css">'];
  html = html.replace('</head>', `    ${preloads.join('\n    ')}\n</head>`);

  // Strip banner <img> tags so browser never downloads unused background photos
  html = html.replace(/<img[^>]*alt="home-banner-background"[^>]*>/g, '');

  // 3. Fast-exit preloader patch + dark-mode contrast & data-theme live-toggle sync
  const preloaderTarget = 'function hidePreloader() {';
  if (html.includes(preloaderTarget) && !html.includes('__preloaderHidden')) {
    const fastExitSnippet = `
        (function(){
            var root = document.documentElement;
            function syncThemeAttr(){
                var isDark = root.classList.contains('dark') || (document.body && document.body.classList.contains('dark-mode'));
                root.setAttribute('data-theme', isDark ? 'dark' : 'light');
                if (isDark) {
                    root.style.setProperty('--preloader-background-color', '#111214');
                    root.style.setProperty('--preloader-text-color', '#f3f4f6');
                } else {
                    root.style.setProperty('--preloader-background-color', '#fafafa');
                    root.style.setProperty('--preloader-text-color', '#111111');
                }
            }
            syncThemeAttr();
            new MutationObserver(syncThemeAttr).observe(root, { attributes: true, attributeFilter: ['class'] });
        })();
        var __preloaderHidden = false;
        function __fastHidePreloader() {
            if (__preloaderHidden) return;
            __preloaderHidden = true;
            hidePreloader();
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function () { setTimeout(__fastHidePreloader, 350); });
        } else {
            setTimeout(__fastHidePreloader, 350);
        }
        setTimeout(__fastHidePreloader, 800);
        function hidePreloader() {`;
    html = html.replace(preloaderTarget, fastExitSnippet);
  }

  return html;
});
