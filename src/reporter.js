import { normalizeRecords } from './validator.js';

/**
 * Processa a lista de registros e calcula métricas agregadas.
 * @param {Array} records - Lista de itens recebidos/validados
 * @returns {Object} Objeto com métricas calculadas
 */
export function calculateMetrics(records) {
  const data = normalizeRecords(records);
  const total = data.length;

  if (total === 0) {
    return { 
      total: 0, 
      sucessos: 0, 
      falhas: 0, 
      taxaSucesso: '0%', 
      duracaoMediaMs: '0.00' 
    };
  }

  let sucessos = 0;
  let falhas = 0;
  let somaDuracao = 0;

  data.forEach((item) => {
    if (item.status === 'sucesso') {
      sucessos++;
    } else {
      falhas++;
    }
    somaDuracao += item.duracaoMs;
  });

  const taxaSucesso = `${((sucessos / total) * 100).toFixed(1)}%`;
  const duracaoMediaMs = (somaDuracao / total).toFixed(2);

  return {
    total,
    sucessos,
    falhas,
    taxaSucesso,
    duracaoMediaMs
  };
}

/**
 * Torna um valor seguro para uso dentro de uma célula de tabela Markdown:
 * quebras de linha viram espaço e o separador "|" é escapado.
 * @param {*} valor
 * @returns {string}
 */
function celula(valor) {
  return String(valor)
    .replace(/\r\n|\r|\n/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

/**
 * Gera o conteúdo do relatório formatado em Markdown.
 * @param {Array} records - Lista de itens
 * @returns {string} Texto formatado em Markdown
 */
export function generateMarkdownReport(records) {
  const data = normalizeRecords(records);
  const metrics = calculateMetrics(data);
  const dataAtual = new Date().toLocaleString('pt-BR');

  let md = `# 📊 Relatório Automático de Execução\n\n`;
  md += `*Gerado em: ${dataAtual}*\n\n`;
  md += `---\n\n`;

  md += `## 📈 Resumo das Métricas\n\n`;
  md += `| Métrica | Valor |\n`;
  md += `| :--- | :--- |\n`;
  md += `| **Total de Registros** | ${metrics.total} |\n`;
  md += `| **Sucessos** | ✅ ${metrics.sucessos} |\n`;
  md += `| **Falhas** | ❌ ${metrics.falhas} |\n`;
  md += `| **Taxa de Sucesso** | 🎯 ${metrics.taxaSucesso} |\n`;
  md += `| **Duração Média** | ⏱️ ${metrics.duracaoMediaMs} ms |\n\n`;

  md += `## 📋 Detalhes dos Registros\n\n`;
  md += `| ID | Nome/Usuário | Status | Duração (ms) | Motivo / Detalhes |\n`;
  md += `| :--- | :--- | :--- | :--- | :--- |\n`;

  data.forEach((item) => {
    const isSucesso = item.status === 'sucesso';
    const statusIcon = isSucesso ? '✅ Sucesso' : '❌ Falha';
    
    md += `| ${celula(item.id)} | ${celula(item.nome)} | ${statusIcon} | ${item.duracaoMs} ms | ${celula(item.erro)} |\n`;
  });

  md += `\n---\n`;
  md += `*Relatório gerado automaticamente por **Meu CLI Utilitário***.\n`;

  return md;
}

// Alias para garantir retrocompatibilidade com chamadas em português
export const gerarRelatorioMarkdown = generateMarkdownReport;