// SUPLEMAX — animações do Tema 2026 (não mexe no carrinho nem nos pedidos)
(function () {
  'use strict';
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1) cabeçalho ganha sombra quando rola
  var header = document.querySelector('.main-header');
  if (header) {
    var aoRolar = function () { header.classList.toggle('rolou', window.scrollY > 10); };
    window.addEventListener('scroll', aoRolar, { passive: true }); aoRolar();
  }

  // 2) banner: zoom suave no slide da vez + clique abre o produto
  var trilho = document.getElementById('banner-track');
  if (trilho) {
    var slides = Array.prototype.slice.call(trilho.children);
    var marcar = function () {
      var m = /translateX\(-(\d+)%\)/.exec(trilho.style.transform || '');
      var i = m ? Math.round(+m[1] / 100) : 0;
      slides.forEach(function (s, k) { s.classList.toggle('ativo', k === i); });
    };
    new MutationObserver(marcar).observe(trilho, { attributes: true, attributeFilter: ['style'] });
    marcar();
    slides.forEach(function (s) {
      var id = s.getAttribute('data-produto');
      if (!id) return;
      s.addEventListener('click', function (e) {
        if (typeof openProductModal === 'function' && typeof products !== 'undefined' &&
            products.some(function (p) { return String(p.id) === id; })) {
          e.preventDefault(); openProductModal(+id);
        }
      });
    });
  }

  // 3) número do carrinho dá um pulo quando muda
  var contador = document.querySelector('.cart-count');
  if (contador && !calmo) {
    new MutationObserver(function () {
      contador.classList.remove('pulou'); void contador.offsetWidth; contador.classList.add('pulou');
    }).observe(contador, { childList: true, characterData: true, subtree: true });
  }

  // 4) seções e cartões entram ao rolar (os produtos chegam depois, pela API: observa de novo)
  if (calmo || !('IntersectionObserver' in window)) return;
  var olho = new IntersectionObserver(function (itens) {
    itens.forEach(function (it) {
      if (it.isIntersecting) { it.target.classList.add('visivel'); olho.unobserve(it.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  var SELETOR = '.section-header, .flash-sale-header, .mini-banner, .category-card, .product-card, ' +
                '.flash-sale-card, .benefit-item, .newsletter-content, .footer-column, .roupas-banner';
  var preparar = function () {
    var porPai = new Map();
    document.querySelectorAll(SELETOR).forEach(function (el) {
      if (el.classList.contains('revelar')) return;
      var pai = el.parentElement, n = porPai.get(pai) || 0; porPai.set(pai, n + 1);
      el.style.setProperty('--atraso', Math.min(n, 6) * 0.07 + 's');   // cascata entre irmãos
      el.classList.add('revelar'); olho.observe(el);
    });
  };
  preparar();
  var espera;
  new MutationObserver(function () { clearTimeout(espera); espera = setTimeout(preparar, 60); })
    .observe(document.body, { childList: true, subtree: true });
})();
