// Tema claro/escuro. Carregado no <head> (sem defer) para aplicar o tema antes
// da primeira pintura e evitar o "flash" de cor errada.
(function () {
  var CHAVE = 'json2report:tema';
  var COR_BARRA = { dark: '#07090f', light: '#f6f7fb' };
  var raiz = document.documentElement;
  var sistema = window.matchMedia('(prefers-color-scheme: light)');

  function salvo() {
    try {
      return localStorage.getItem(CHAVE);
    } catch (e) {
      return null;
    }
  }

  function atual() {
    return raiz.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function aplicar(tema) {
    raiz.dataset.theme = tema;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = COR_BARRA[tema];
    document.querySelectorAll('.theme-toggle').forEach(function (botao) {
      var claro = tema === 'light';
      botao.setAttribute('aria-pressed', String(claro));
      botao.setAttribute('aria-label', claro ? 'Mudar para o tema escuro' : 'Mudar para o tema claro');
      botao.title = botao.getAttribute('aria-label');
    });
  }

  // Preferência salva > preferência do sistema
  aplicar(salvo() || (sistema.matches ? 'light' : 'dark'));

  // Acompanha o sistema enquanto o usuário não escolher manualmente
  sistema.addEventListener('change', function (e) {
    if (!salvo()) aplicar(e.matches ? 'light' : 'dark');
  });

  document.addEventListener('DOMContentLoaded', function () {
    aplicar(atual());
    document.querySelectorAll('.theme-toggle').forEach(function (botao) {
      botao.addEventListener('click', function () {
        var novo = atual() === 'light' ? 'dark' : 'light';
        raiz.classList.add('theme-switching');
        aplicar(novo);
        try {
          localStorage.setItem(CHAVE, novo);
        } catch (e) {
          /* armazenamento indisponível: o tema vale só nesta visita */
        }
        setTimeout(function () {
          raiz.classList.remove('theme-switching');
        }, 400);
      });
    });
  });
})();
