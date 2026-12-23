/* O que precisa valer antes de o Início aparecer (DEC-265): por isso é o único script que roda no alto da página.
   1. O Google Analytics em modo básico: nada é carregado nem enviado antes do aceite dos cookies (LGPD). O script do Google
      só entra pela avxCarregarGA(), chamada no aceite (ou ao abrir, se o aceite já estiver guardado).
   2. A casa presa atrás da página (a classe "vivo"): só com movimento e num navegador que entende a altura de tela do
      celular. Sem ela (menos movimento, navegador antigo, sem JavaScript ou se o app não abrir), cada parada é uma imagem
      comum, já acesa, com o texto embaixo. */
window.dataLayer = window.dataLayer || [];
function gtag(){ if (window.__avxGA) dataLayer.push(arguments); }
function avxCarregarGA(){
  if (window.__avxGA) return;
  window.__avxGA = true;
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=G-PQ6LZPBGHN';
  document.head.appendChild(s);
  gtag('js', new Date()); gtag('config', 'G-PQ6LZPBGHN');
}
try { if (localStorage.getItem('avxConsent') === 'granted') avxCarregarGA(); } catch (e) {}

(function () {
  var raiz = document.documentElement;
  raiz.classList.add('com-js');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.CSS || !CSS.supports('height', '100svh')) return;
  raiz.classList.add('vivo');
  addEventListener('load', function () { if (!window.avxCasa) raiz.classList.remove('vivo'); });
})();
