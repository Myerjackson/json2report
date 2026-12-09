import { validateRecords, normalizeRecords } from '../src/validator.js';
import { calculateMetrics, generateMarkdownReport } from '../src/reporter.js';

// Dados de demonstração: mistura nomes de campos e formatos que a validação aceita
const EXEMPLO = [
  { id: 1, nome: 'Automação de Checkout', status: 'sucesso', duracaoMs: 250 },
  { id: 2, nome: 'Integração Pagamento API', status: 'falha', duracaoMs: 1400, erro: 'Timeout após 1400 ms' },
  { id: 3, nome: 'Envio de Email Boas-Vindas', status: 'sucesso', duracaoMs: 120 },
  { id: 4, name: 'Login com SSO', status: 'passed', responseTimeMs: '310' },
  { id: 5, nome: 'Busca de Produtos', status: 'success', duracaoMs: 95 },
  { id: 6, user: 'Relatório Mensal (PDF)', status: 'failed', duracaoMs: 2210, motivo: 'Fonte não encontrada' }
];

const $ = (id) => document.getElementById(id);

const el = {
  input: $('json-input'),
  editor: $('editor'),
  fileUpload: $('file-upload'),
  btnUpload: $('btn-upload'),
  btnSample: $('btn-sample'),
  btnClear: $('btn-clear'),
  btnProcess: $('btn-process'),
  btnCopy: $('btn-copy'),
  btnDownload: $('btn-download'),
  status: $('input-status'),
  statusText: $('input-status-text'),
  metrics: $('metrics'),
  total: $('metric-total'),
  successCount: $('metric-success-count'),
  failCount: $('metric-fail-count'),
  time: $('metric-time'),
  rate: $('metric-success'),
  rateBar: $('rate-bar'),
  outputPanel: document.querySelector('.output-panel'),
  filters: $('filters'),
  search: $('search-input'),
  stateEmpty: $('state-empty'),
  stateError: $('state-error'),
  errorTitle: $('error-title'),
  errorList: $('error-list'),
  viewTable: $('view-table'),
  viewMarkdown: $('view-markdown'),
  tableBody: $('table-body'),
  noMatch: $('no-match'),
  markdown: $('markdown-output'),
  tabs: [...document.querySelectorAll('[role="tab"]')],
  toasts: $('toasts')
};

// Estado da aplicação
let registros = [];
let markdownAtual = '';
let abaAtiva = 'table';

// ---------------------------------------------------------------- utilitários

function avisar(mensagem) {
  if (!el.toasts) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = mensagem;
  el.toasts.append(toast);
  setTimeout(() => {
    toast.classList.add('is-leaving');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 2200);
}

function definirStatus(estado, texto) {
  el.status.dataset.state = estado;
  el.statusText.textContent = texto;
}

function plural(n, singular, pluralTexto) {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

function formatarMs(valor) {
  return Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
}

function filtroStatusAtual() {
  return document.querySelector('input[name="status"]:checked')?.value ?? 'todos';
}

// ------------------------------------------------------------------- estados

function mostrarEstado(nome) {
  el.stateEmpty.hidden = nome !== 'empty';
  el.stateError.hidden = nome !== 'error';
  const temResultado = nome === 'result';
  el.viewTable.hidden = !(temResultado && abaAtiva === 'table');
  el.viewMarkdown.hidden = !(temResultado && abaAtiva === 'markdown');
  el.filters.hidden = !temResultado;
  el.btnCopy.disabled = !temResultado;
  el.btnDownload.disabled = !temResultado;
}

function zerarMetricas() {
  el.metrics.dataset.empty = 'true';
  el.total.textContent = '0';
  el.successCount.textContent = '0';
  el.failCount.textContent = '0';
  el.time.textContent = '0';
  el.rate.textContent = '0%';
  el.rateBar.style.setProperty('--rate', '0%');
}

function mostrarErros(titulo, erros) {
  registros = [];
  markdownAtual = '';
  zerarMetricas();
  el.errorTitle.textContent = titulo;
  el.errorList.replaceChildren(
    ...erros.map((erro) => {
      const li = document.createElement('li');
      li.textContent = erro;
      return li;
    })
  );
  mostrarEstado('error');
  definirStatus('error', plural(erros.length, 'problema encontrado', 'problemas encontrados'));
}

// ------------------------------------------------------------------ renderização

function renderizar() {
  if (!registros.length) return;

  const termo = el.search.value.toLowerCase().trim();
  const filtro = filtroStatusAtual();
  const visiveis = registros.filter((item) => {
    const combinaTexto = !termo || item.nome.toLowerCase().includes(termo) || item.id.toLowerCase().includes(termo);
    const combinaStatus = filtro === 'todos' || item.status === filtro;
    return combinaTexto && combinaStatus;
  });

  // Métricas
  const m = calculateMetrics(visiveis);
  el.metrics.dataset.empty = 'false';
  el.total.textContent = m.total;
  el.successCount.textContent = m.sucessos;
  el.failCount.textContent = m.falhas;
  el.time.textContent = formatarMs(m.duracaoMediaMs);
  el.rate.textContent = m.taxaSucesso;
  el.rateBar.style.setProperty('--rate', m.total ? m.taxaSucesso : '0%');

  // Tabela (montada com textContent: nada do JSON vira HTML)
  const maior = Math.max(1, ...visiveis.map((item) => item.duracaoMs));
  el.tableBody.replaceChildren(
    ...visiveis.map((item, i) => {
      const tr = document.createElement('tr');
      tr.style.setProperty('--i', Math.min(i, 12));

      const id = document.createElement('td');
      id.className = 'cell-id';
      id.textContent = item.id;

      const nome = document.createElement('td');
      nome.className = 'cell-name';
      nome.textContent = item.nome;

      const status = document.createElement('td');
      const pill = document.createElement('span');
      const sucesso = item.status === 'sucesso';
      pill.className = `pill ${sucesso ? 'pill-success' : 'pill-danger'}`;
      pill.textContent = sucesso ? 'Sucesso' : 'Falha';
      status.append(pill);

      const duracao = document.createElement('td');
      duracao.className = 'num';
      const caixa = document.createElement('span');
      caixa.className = 'duration';
      caixa.textContent = `${formatarMs(item.duracaoMs)} ms`;
      const barra = document.createElement('span');
      barra.className = 'duration-bar';
      barra.setAttribute('aria-hidden', 'true');
      const preenchimento = document.createElement('span');
      preenchimento.style.setProperty('--w', `${(item.duracaoMs / maior) * 100}%`);
      barra.append(preenchimento);
      caixa.append(barra);
      duracao.append(caixa);

      const motivo = document.createElement('td');
      const temMotivo = item.erro && item.erro !== '-';
      motivo.className = `cell-reason${temMotivo ? ' has-reason' : ''}`;
      motivo.textContent = temMotivo ? item.erro : '—';

      tr.append(id, nome, status, duracao, motivo);
      return tr;
    })
  );
  el.noMatch.hidden = visiveis.length > 0;

  // Markdown
  markdownAtual = generateMarkdownReport(visiveis);
  el.markdown.textContent = markdownAtual;

  mostrarEstado('result');
}

// -------------------------------------------------------------------- ações

function processar() {
  const texto = el.input.value.trim();
  if (!texto) {
    mostrarErros('Nada para processar ainda', ['Cole um JSON no editor, abra um arquivo .json ou use o exemplo.']);
    el.input.focus();
    return;
  }

  let dados;
  try {
    dados = JSON.parse(texto);
  } catch (err) {
    mostrarErros('O conteúdo não é um JSON válido', [err.message]);
    return;
  }

  const validacao = validateRecords(dados);
  if (!validacao.valid) {
    mostrarErros('Falha na validação dos dados', validacao.errors);
    return;
  }

  registros = normalizeRecords(dados);
  renderizar();
  definirStatus('ok', plural(registros.length, 'registro validado', 'registros validados'));

  el.outputPanel.classList.remove('is-updated');
  void el.outputPanel.offsetWidth; // reinicia a animação de destaque
  el.outputPanel.classList.add('is-updated');
}

function limpar() {
  el.input.value = '';
  el.search.value = '';
  document.querySelector('input[name="status"][value="todos"]').checked = true;
  registros = [];
  markdownAtual = '';
  zerarMetricas();
  mostrarEstado('empty');
  definirStatus('idle', 'Aguardando dados');
  el.input.focus();
}

async function carregarArquivo(arquivo) {
  if (!arquivo) return;
  try {
    el.input.value = await arquivo.text();
    avisar(`📄 ${arquivo.name} carregado`);
    processar();
  } catch (err) {
    mostrarErros(`Não foi possível ler "${arquivo.name}"`, [err.message]);
  }
}

// Dica rápida enquanto o usuário digita (sem gerar o relatório)
let timerDigitacao;
function verificarEnquantoDigita() {
  clearTimeout(timerDigitacao);
  timerDigitacao = setTimeout(() => {
    const texto = el.input.value.trim();
    if (!texto) return definirStatus('idle', 'Aguardando dados');
    try {
      const dados = JSON.parse(texto);
      if (Array.isArray(dados)) {
        definirStatus('ok', `JSON válido · ${plural(dados.length, 'registro', 'registros')}`);
      } else {
        definirStatus('warn', 'JSON válido, mas precisa ser uma lista [ ... ]');
      }
    } catch {
      definirStatus('warn', 'JSON incompleto ou com erro de sintaxe');
    }
  }, 350);
}

function selecionarAba(nome, focar = false) {
  abaAtiva = nome;
  el.tabs.forEach((tab) => {
    const ativa = tab.id === `tab-${nome}`;
    tab.setAttribute('aria-selected', String(ativa));
    tab.tabIndex = ativa ? 0 : -1;
    if (ativa && focar) tab.focus();
  });
  if (registros.length) mostrarEstado('result');
}

// ------------------------------------------------------------------- eventos

el.btnProcess.addEventListener('click', processar);
el.btnClear.addEventListener('click', limpar);

el.btnSample.addEventListener('click', () => {
  el.input.value = JSON.stringify(EXEMPLO, null, 2);
  processar();
  avisar('✨ Exemplo carregado');
});

el.btnUpload.addEventListener('click', () => el.fileUpload.click());
el.fileUpload.addEventListener('change', async () => {
  await carregarArquivo(el.fileUpload.files[0]);
  el.fileUpload.value = ''; // permite abrir o mesmo arquivo de novo
});

el.input.addEventListener('input', verificarEnquantoDigita);
el.input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    processar();
  }
});

// Arrastar e soltar um arquivo sobre o editor
['dragenter', 'dragover'].forEach((tipo) =>
  el.editor.addEventListener(tipo, (event) => {
    event.preventDefault();
    el.editor.classList.add('is-dragging');
  })
);
['dragleave', 'drop'].forEach((tipo) =>
  el.editor.addEventListener(tipo, () => el.editor.classList.remove('is-dragging'))
);
el.editor.addEventListener('drop', (event) => {
  event.preventDefault();
  carregarArquivo(event.dataTransfer?.files?.[0]);
});

// Filtros em tempo real
el.search.addEventListener('input', renderizar);
document.querySelectorAll('input[name="status"]').forEach((radio) => radio.addEventListener('change', renderizar));

// Abas (clique e setas do teclado)
el.tabs.forEach((tab, indice) => {
  tab.addEventListener('click', () => selecionarAba(tab.id.replace('tab-', '')));
  tab.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const proxima = el.tabs[(indice + (event.key === 'ArrowRight' ? 1 : -1) + el.tabs.length) % el.tabs.length];
    selecionarAba(proxima.id.replace('tab-', ''), true);
  });
});

// Copiar e baixar
el.btnCopy.addEventListener('click', async () => {
  if (!markdownAtual) return;
  try {
    await navigator.clipboard.writeText(markdownAtual);
    avisar('✅ Markdown copiado');
  } catch {
    avisar('Não foi possível copiar. Use a aba Markdown e copie manualmente.');
  }
});

el.btnDownload.addEventListener('click', () => {
  if (!markdownAtual) return;
  const url = URL.createObjectURL(new Blob([markdownAtual], { type: 'text/markdown;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'relatorio.md' });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  avisar('⬇️ relatorio.md baixado');
});

mostrarEstado('empty');
