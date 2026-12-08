import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';

/**
 * Salva o relatório em disco, criando as pastas intermediárias se necessário.
 * @param {string} content - Conteúdo Markdown do relatório
 * @param {string} [outputPath='relatorio.md'] - Caminho do arquivo de saída
 * @returns {Promise<string>} Caminho absoluto do arquivo salvo
 */
export async function saveReport(content, outputPath = 'relatorio.md') {
  const absolutePath = path.resolve(outputPath);

  try {
    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, content, 'utf-8');
  } catch (error) {
    throw new Error(`Não foi possível salvar o relatório em "${outputPath}": ${error.message}`);
  }

  return absolutePath;
}
