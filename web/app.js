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

    let recordsToProcess = rawData;

    // 1. Validar registros (se a função de validação existir)
    if (typeof validateRecords === 'function') {
      const validation = validateRecords(rawData);

      // Tratamento caso validator.js retorne { valid: false, errors: [...] }
      if (validation && typeof validation === 'object' && validation.valid === false) {
        markdownOutput.textContent = `❌ ERROS DE VALIDAÇÃO:\n\n` + (validation.errors?.join('\n') || 'Dados inválidos.');
        metricTotal.textContent = validation.totalParsed || '0';
        metricSuccess.textContent = '0%';
        metricTime.textContent = '0ms';
        return;
      }

      // Tratamento caso validateRecords retorne diretamente a lista tratada
      if (Array.isArray(validation)) {
        recordsToProcess = validation;
      } else if (validation && validation.records) {
        recordsToProcess = validation.records;
      }
    }

    // 2. Calcular Métricas e Gerar Markdown
    const metrics = calculateMetrics(recordsToProcess);
    const markdown = generateMarkdownReport(recordsToProcess);

    // 3. Atualizar UI
    metricTotal.textContent = metrics.total ?? 0;
    metricSuccess.textContent = metrics.taxaSucesso ?? '0%';
    metricTime.textContent = `${metrics.duracaoMediaMs ?? 0}ms`;
    markdownOutput.textContent = markdown;

  } catch (err) {
    console.error('Erro no processamento:', err);
    markdownOutput.textContent = `❌ ERRO DE PARSE DE JSON OU EXECUÇÃO:\n${err.message}`;
    metricTotal.textContent = '0';
    metricSuccess.textContent = '0%';
    metricTime.textContent = '0ms';
  }
}

// Eventos
if (btnProcess) {
  btnProcess.addEventListener('click', processarDados);
}

if (fileUpload) {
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
}

if (btnCopy) {
  btnCopy.addEventListener('click', () => {
    if (!markdownOutput.textContent) return;
    navigator.clipboard.writeText(markdownOutput.textContent);
    btnCopy.textContent = '✅ Copiado!';
    setTimeout(() => btnCopy.textContent = '📋 Copiar Markdown', 2000);
  });
}

// Executa automaticamente na carga da página
processarDados();