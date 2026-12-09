import { validateRecords, normalizeRecords } from '../src/validator.js';
import { calculateMetrics, generateMarkdownReport } from '../src/reporter.js';

const MENSAGEM_INICIAL = 'Clique em "Processar Relatório" para ver a saída...';

// Estado global da aplicação
let dadosBrutosValidados = [];

// Elementos do DOM
const jsonInput = document.getElementById('json-input');
const fileUpload = document.getElementById('file-upload');
const btnUpload = document.getElementById('btn-upload');
const btnProcess = document.getElementById('btn-process');
const btnCopy = document.getElementById('btn-copy');
const searchInput = document.getElementById('search-input');
const statusFilter = document.getElementById('status-filter');

const metricTotal = document.getElementById('metric-total');
const metricSuccess = document.getElementById('metric-success');
const metricTime = document.getElementById('metric-time');
const markdownOutput = document.getElementById('markdown-output');

// Exibe uma lista de erros no painel de saída e zera as métricas
function mostrarErros(titulo, erros) {
  dadosBrutosValidados = [];
  if (metricTotal) metricTotal.textContent = '0';
  if (metricSuccess) metricSuccess.textContent = '0%';
  if (metricTime) metricTime.textContent = '0 ms';
  if (markdownOutput) {
    markdownOutput.classList.add('has-error');
    markdownOutput.textContent = `❌ ${titulo}\n\n${erros.map((erro) => `- ${erro}`).join('\n')}`;
  }
}

// Função para filtrar e atualizar a UI
function atualizarInterface() {
  if (!dadosBrutosValidados.length) return;

  const termoBusca = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const filtroStatus = statusFilter ? statusFilter.value : 'todos';

  // Aplica os filtros combinados (nome e id já chegam como texto do normalizeRecords)
  const dadosFiltrados = dadosBrutosValidados.filter((item) => {
    const combinaTexto = item.nome.toLowerCase().includes(termoBusca) ||
                         item.id.toLowerCase().includes(termoBusca);

    const combinaStatus = filtroStatus === 'todos' || item.status === filtroStatus;

    return combinaTexto && combinaStatus;
  });

  // Recalcula métricas com base nos dados filtrados
  const metricas = calculateMetrics(dadosFiltrados);

  if (metricTotal) metricTotal.textContent = metricas.total;
  if (metricSuccess) metricSuccess.textContent = metricas.taxaSucesso;
  if (metricTime) metricTime.textContent = `${metricas.duracaoMediaMs} ms`;

  // Gera e exibe o Markdown filtrado
  if (markdownOutput) {
    markdownOutput.classList.remove('has-error');
    markdownOutput.textContent = generateMarkdownReport(dadosFiltrados);
  }
}

// Valida o texto do editor e, se estiver tudo certo, atualiza a interface
function processarEntrada() {
  let rawJson;
  try {
    rawJson = JSON.parse(jsonInput.value);
  } catch (err) {
    mostrarErros('O conteúdo informado não é um JSON válido.', [err.message]);
    return;
  }

  const validacao = validateRecords(rawJson);
  if (!validacao.valid) {
    mostrarErros('Falha na validação dos dados:', validacao.errors);
    return;
  }

  dadosBrutosValidados = normalizeRecords(rawJson);
  atualizarInterface();
}

// Evento ao Clicar em Processar
if (btnProcess) btnProcess.addEventListener('click', processarEntrada);

// Carregar .json: o botão abre o seletor de arquivos (acessível por teclado)
if (btnUpload && fileUpload) btnUpload.addEventListener('click', () => fileUpload.click());

// Ao escolher um arquivo, coloca o conteúdo no editor e processa
if (fileUpload) {
  fileUpload.addEventListener('change', async () => {
    const [arquivo] = fileUpload.files;
    if (!arquivo) return;

    try {
      jsonInput.value = await arquivo.text();
      processarEntrada();
    } catch (err) {
      mostrarErros(`Não foi possível ler o arquivo "${arquivo.name}".`, [err.message]);
    } finally {
      // Permite carregar o mesmo arquivo novamente
      fileUpload.value = '';
    }
  });
}

// Copiar Markdown para a área de transferência
if (btnCopy) {
  const textoOriginal = btnCopy.textContent;
  let timer;

  btnCopy.addEventListener('click', async () => {
    const conteudo = markdownOutput ? markdownOutput.textContent : '';
    const temRelatorio = dadosBrutosValidados.length > 0 && conteudo !== MENSAGEM_INICIAL;

    if (!temRelatorio) {
      btnCopy.textContent = '⚠️ Nada para copiar';
    } else {
      try {
        await navigator.clipboard.writeText(conteudo);
        btnCopy.textContent = '✅ Copiado!';
      } catch {
        btnCopy.textContent = '❌ Falha ao copiar';
      }
    }

    clearTimeout(timer);
    timer = setTimeout(() => { btnCopy.textContent = textoOriginal; }, 2000);
  });
}

// Eventos de Filtro em Tempo Real
if (searchInput) searchInput.addEventListener('input', atualizarInterface);
if (statusFilter) statusFilter.addEventListener('change', atualizarInterface);