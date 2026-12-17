/* Carrega a demonstração do app AVX (assets/app/app.js e app.css) só quando a seção "A casa viva" do Início chega
   perto da tela: a primeira dobra e o LCP não esperam por ela (DEC-238, DEC-239). Sem JavaScript, a seção mostra o
   texto dela e o aviso de que a demonstração precisa dele. */
(function () {
  var moldura = document.querySelector('[data-app-avx]');
  if (!moldura || !('IntersectionObserver' in window)) return;
  var base = document.currentScript && document.currentScript.src;
  var carregado = false;
  function carregar() {
    if (carregado) return;
    carregado = true;
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('app.css', base).href;
    var pronto = new Promise(function (ok) { css.onload = ok; css.onerror = ok; });
    document.head.appendChild(css);
    Promise.all([pronto, import(new URL('app.js', base).href)]).then(function (r) {
      window.avxApp = r[1].iniciarApp(moldura);
    }).catch(function () {
      moldura.querySelector('[data-app-avx-aviso]').textContent = 'Não foi possível abrir a demonstração agora. Recarregue a página para tentar de novo.';
    });
  }
  var olho = new IntersectionObserver(function (es) {
    if (es.some(function (e) { return e.isIntersecting; })) { olho.disconnect(); carregar(); }
  }, { rootMargin: '600px 0px' });
  olho.observe(moldura);
})();
