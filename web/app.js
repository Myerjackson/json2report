import { validateData } from '../src/validator.js';
import { generateReport } from '../src/reporter.js';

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
  { "id": "REQ-101", "nome": "Login de Usuário", "status": "SUCESSO", "duracaoMs": 120 },
  { "id": "REQ-102", "nome": "Busca de Produtos", "status": "SUCESSO", "duracaoMs": 250 },
  { "id": "REQ-103", "nome": "Checkout de Carrinho", "status": "FALHA", "duracaoMs": 450 }
];

jsonInput.value = JSON.stringify(jsonExemplo, null, 2);

// Função Principal de Processamento
function processarDados() {
  try {
    const rawData = JSON.parse(jsonInput.value);
    const validData = validateData(rawData);
    const { markdown, metrics } = generateReport(validData);

    // Atualiza a UI com as Métricas
    metricTotal.textContent = metrics.total;
    metricSuccess.textContent = `${metrics.taxaSucesso.toFixed(1)}%`;
    metricTime.textContent = `${metrics.tempoMedioMs.toFixed(0)}ms`;

    // Exibe o Markdown Gerado
    markdownOutput.textContent = markdown;
  } catch (err) {
    markdownOutput.textContent = `❌ ERRO DE VALIDAÇÃO:\n${err.message}`;
    metricTotal.textContent = '0';
    metricSuccess.textContent = '0%';
    metricTime.textContent = '0ms';
  }
}

// Evento de Upload de Arquivo .json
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

// Evento de Copiar para Área de Transferência
btnCopy.addEventListener('click', () => {
  navigator.clipboard.writeText(markdownOutput.textContent);
  btnCopy.textContent = '✅ Copiado!';
  setTimeout(() => btnCopy.textContent = '📋 Copiar Markdown', 2000);
});

btnProcess.addEventListener('click', processarDados);

// Executa na primeira carga
processarDados();