import { writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Processa a lista de registros e calcula métricas agregadas.
 * @param {Array} records - Lista de itens validados
 */
export function calculateMetrics(records) {
  const total = records.length;
  if (total === 0) {
    return { total: 0, sucessos: 0, falhas: 0, taxaSucesso: '0%', duracaoMediaMs: 0 };
  }

  let sucessos = 0;
  let falhas = 0;
  let somaDuracao = 0;

  records.forEach((item) => {
    const status = String(item.status || '').toLowerCase();
    if (['sucesso', 'success', 'passed'].includes(status)) {
      sucessos++;
    } else if (['falha', 'error', 'failed'].includes(status)) {
      falhas++;
    }

    if (typeof item.duracaoMs === 'number') {
      somaDuracao += item.duracaoMs;
    }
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
 * Gera o conteúdo do relatório formatado em Markdown.
 * @param {Array} records - Lista de itens validados
 * @returns {string} Texto formatado em Markdown
 */
export function generateMarkdownReport(records) {
  const metrics = calculateMetrics(records);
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
  md += `| ID | Nome | Status | Duração (ms) |\n`;
  md += `| :--- | :--- | :--- | :--- |\n`;

  records.forEach((item) => {
    const statusIcon = ['sucesso', 'success', 'passed'].includes(String(item.status).toLowerCase()) ? '✅ Sucesso' : '❌ Falha';
    const duracao = item.duracaoMs ? `${item.duracaoMs} ms` : 'N/A';
    md += `| ${item.id || '-'} | ${item.nome || 'Sem nome'} | ${statusIcon} | ${duracao} |\n`;
  });

  md += `\n---\n`;
  md += `*Relatório gerado automaticamente por **Meu CLI Utilitário***.\n`;

  return md;
}

/**
 * Salva o relatório formatado em um arquivo de texto/markdown.
 * @param {string} content - Conteúdo em Markdown
 * @param {string} outputPath - Caminho do arquivo de saída
 */
export async function saveReport(content, outputPath = 'relatorio.md') {
  const absolutePath = path.resolve(outputPath);
  try {
    await writeFile(absolutePath, content, 'utf-8');
    return absolutePath;
  } catch (error) {
    throw new Error(`Falha ao salvar o relatório em "${outputPath}": ${error.message}`);
  }
}