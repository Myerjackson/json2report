// Comportamentos da capa: navegação, revelação ao rolar, terminal animado e cópia do comando.
(() => {
  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Borda na navegação depois de rolar um pouco
  const nav = document.getElementById('nav');
  const atualizarNav = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 8);
  atualizarNav();
  window.addEventListener('scroll', atualizarNav, { passive: true });

  // Terminal: digita o comando, imprime cada etapa e "entrega" o relatório
  const demo = document.querySelector('.hero-demo');
  const terminal = document.getElementById('hero-terminal');
  const relatorio = document.getElementById('hero-report');

  async function animarTerminal() {
    const comando = terminal.querySelector('.t-cmd');
    const cursor = terminal.querySelector('.t-caret');
    const linhas = [...terminal.querySelectorAll('.t-line')].slice(1);
    const textoComando = comando.dataset.type || comando.textContent;

    demo.classList.add('is-animating');
    comando.textContent = '';
    await esperar(650);

    for (const letra of textoComando) {
      comando.textContent += letra;
      await esperar(38 + Math.random() * 45);
    }

    await esperar(380);
    cursor.remove();

    for (const linha of linhas) {
      linha.classList.add('is-shown');
      await esperar(linha.classList.contains('t-ok') ? 520 : 330);
    }

    await esperar(250);
    relatorio.classList.add('is-shown');
    // Deixa o anel de progresso animar até o valor final
    requestAnimationFrame(() => demo.classList.remove('is-animating'));
  }

  // Sem animação: mostra o estado final, sem o cursor parado no meio da saída
  if (reduzirMovimento) terminal?.querySelector('.t-caret')?.remove();

  if (demo && terminal && relatorio && !reduzirMovimento) {
    demo.classList.add('is-animating');
    const iniciar = new IntersectionObserver((entradas, obs) => {
      if (entradas.some((e) => e.isIntersecting)) {
        obs.disconnect();
        animarTerminal();
      }
    }, { threshold: 0.35 });
    iniciar.observe(demo);
  }

  // Avisos flutuantes
  const regiao = document.getElementById('toasts');
  function avisar(mensagem) {
    if (!regiao) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = mensagem;
    regiao.append(toast);
    setTimeout(() => {
      toast.classList.add('is-leaving');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    }, 2200);
  }

  // Copiar o comando de exemplo
  document.querySelectorAll('.command').forEach((bloco) => {
    const botao = bloco.querySelector('.command-copy');
    botao?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(bloco.dataset.copy);
        avisar('✅ Comando copiado');
      } catch {
        avisar('Não foi possível copiar. Selecione o texto e copie manualmente.');
      }
    });
  });
})();
