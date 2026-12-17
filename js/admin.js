/**
 * Compatibilidade com versões antigas do painel em cache.
 *
 * Antes, /admin/ carregava ../js/admin.js, que resolvia para /js/admin.js.
 * Agora o ficheiro correcto é /admin/js/admin.js.
 *
 * Se o browser ainda tiver a página antiga em cache, este ficheiro
 * carrega o painel correcto sem deixar 404.
 */
(function () {
  'use strict';

  if (document.querySelector('script[data-admin-panel]')) return;

  var script = document.createElement('script');
  script.src = '/admin/js/admin.js';
  script.setAttribute('data-admin-panel', '');
  document.head.appendChild(script);
})();
