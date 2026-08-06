// Importando com os nomes EXATOS das funções exportadas no src/
import { validateRecords } from '../src/validator.js';
import { calculateMetrics, generateMarkdownReport } from '../src/reporter.js';

// Elementos da UI
const jsonInput = document.getElementById('json-input');
const btnProcess = document.getElementById('btn-process');
const btnCopy = document.getElementById('btn-copy');
const fileUpload = document.getElementById('file-upload');

const metricTotal = document.getElementById('metric-total');
const metricSuccess = document.getElementById('metric-success');
const metricTime = document.getElementById('metric-time');
const markdownOutput = document.getElementById('markdown-output');

// Dados Iniciais de Exemplo
const jsonExemplo = [
  { "id": "REQ-001", "nome": "Autenticação OAuth2", "status": "sucesso", "duracaoMs": 145 },
  { "id": "REQ-002", "nome": "Consulta de Estoque", "status": "sucesso", "duracaoMs": 320 },
  { "id": "REQ-003", "nome": "Processamento de Pagamento", "status": "falha", "duracaoMs": 1850 }
];

jsonInput.value = JSON.stringify(jsonExemplo, null, 2);

function processarDados() {
  try {
    const rawData = JSON.parse(jsonInput.value);

    // 1. Validar registros
    const validation = validateRecords(rawData);

    if (!validation.valid) {
      markdownOutput.textContent = `❌ ERROS DE VALIDAÇÃO:\n\n` + validation.errors.join('\n');
      metricTotal.textContent = validation.totalParsed || '0';
      metricSuccess.textContent = '0%';
      metricTime.textContent = '0ms';
      return;
    }

    // 2. Calcular Métricas e Gerar Markdown
    const metrics = calculateMetrics(rawData);
    const markdown = generateMarkdownReport(rawData);

    // 3. Atualizar UI
    metricTotal.textContent = metrics.total;
    metricSuccess.textContent = metrics.taxaSucesso;
    metricTime.textContent = `${metrics.duracaoMediaMs}ms`;
    markdownOutput.textContent = markdown;

  } catch (err) {
    markdownOutput.textContent = `❌ ERRO DE PARSE DE JSON:\n${err.message}`;
    metricTotal.textContent = '0';
    metricSuccess.textContent = '0%';
    metricTime.textContent = '0ms';
  }
}

// Eventos
btnProcess.addEventListener('click', processarDados);

fileUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    jsonInput.value = event.target.result;
    processarDados();
  };
  reader.readAsText(file);
});

btnCopy.addEventListener('click', () => {
  navigator.clipboard.writeText(markdownOutput.textContent);
  btnCopy.textContent = '✅ Copiado!';
  setTimeout(() => btnCopy.textContent = '📋 Copiar Markdown', 2000);
});

// Executa automaticamente na carga da página
processarDados();