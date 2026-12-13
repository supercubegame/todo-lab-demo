'use strict';
// The list of files the service worker caches. Kept in its own file so tests can check it for real.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SW_SHELL = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    CACHE_NAME: 'todo-lab-shell-v1',
    FILES: [
      './',
      'index.html',
      'style.css',
      'manifest.json',
      'icons/icon.svg',
      'src/core.js',
      'src/history.js',
      'src/selectors.js',
      'src/storage.js',
      'src/ui.js',
      'src/main.js',
    ],
  };
});
