import { normalizeRecords } from '../src/validator.js';
import { calculateMetrics, generateMarkdownReport } from '../src/reporter.js';

// Estado global da aplicação
let dadosBrutosValidados = [];

// Elementos do DOM
const jsonInput = document.getElementById('json-input');
const btnProcess = document.getElementById('btn-process');
const searchInput = document.getElementById('search-input');
const statusFilter = document.getElementById('status-filter');

const metricTotal = document.getElementById('metric-total');
const metricSuccess = document.getElementById('metric-success');
const metricTime = document.getElementById('metric-time');
const markdownOutput = document.getElementById('markdown-output');

// Função para filtrar e atualizar a UI
function atualizarInterface() {
  if (!dadosBrutosValidados.length) return;

  const termoBusca = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const filtroStatus = statusFilter ? statusFilter.value : 'todos';

  // Aplica os filtros combinados
  const dadosFiltrados = dadosBrutosValidados.filter(item => {
    const combinaTexto = item.nome.toLowerCase().includes(termoBusca) || 
                         String(item.id).toLowerCase().includes(termoBusca);
    
    const combinaStatus = filtroStatus === 'todos' || item.status === filtroStatus;

    return combinaTexto && combinaStatus;
  });

  // Recalcula métricas com base nos dados filtrados
  const metricas = calculateMetrics(dadosFiltrados);

  // Atualiza os cards de métricas (se os elementos existirem no HTML)
  if (metricTotal) metricTotal.textContent = metricas.total;
  if (metricSuccess) metricSuccess.textContent = metricas.taxaSucesso;
  if (metricTime) metricTime.textContent = `${metricas.duracaoMediaMs} ms`;

  // Gera e exibe o Markdown filtrado
  if (markdownOutput) {
    markdownOutput.textContent = generateMarkdownReport(dadosFiltrados);
  }
}

// Evento ao Clicar em Processar
if (btnProcess) {
  btnProcess.addEventListener('click', () => {
    try {
      const rawJson = JSON.parse(jsonInput.value);
      dadosBrutosValidados = normalizeRecords(rawJson);
      atualizarInterface();
    } catch (err) {
      alert(`Erro ao processar JSON: ${err.message}`);
    }
  });
}

// Eventos de Filtro em Tempo Real
if (searchInput) searchInput.addEventListener('input', atualizarInterface);
if (statusFilter) statusFilter.addEventListener('change', atualizarInterface);