import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Lê um arquivo do sistema e converte seu conteúdo para um objeto/array JS.
 * @param {string} filePath - Caminho relativo ou absoluto do arquivo
 * @returns {Promise<Array|Object>} Conteúdo parseado
 */
export async function parseFile(filePath) {
  if (!filePath) {
    throw new Error('O caminho do arquivo deve ser informado.');
  }

  const absolutePath = path.resolve(filePath);
  
  let rawData;
  try {
    rawData = await readFile(absolutePath, 'utf-8');
  } catch (error) {
    throw new Error(`Erro ao ler o arquivo no caminho "${filePath}": ${error.message}`);
  }

  const extension = path.extname(absolutePath).toLowerCase();

  if (extension === '.json') {
    return parseJSON(rawData);
  }

  throw new Error(`Formato de arquivo não suportado: "${extension}". Formatos aceitos: .json`);
}

/**
 * Tenta fazer o parse de uma string JSON
 */
function parseJSON(content) {
  try {
    return JSON.parse(content);
  } catch (error) {
    throw new Error(`O arquivo informado não contém um JSON válido: ${error.message}`);
  }
}