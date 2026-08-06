/**
 * Valida uma lista de registros para garantir integridade.
 * @param {Array} items - Lista de objetos a serem validados
 * @returns {{ valid: boolean, errors: Array<string>, totalParsed: number }} Resultado da validação
 */
export function validateRecords(items) {
  if (!Array.isArray(items)) {
    return {
      valid: false,
      errors: ['O conteúdo do arquivo deve ser uma lista (Array) de registros.'],
      totalParsed: 0
    };
  }

  if (items.length === 0) {
    return {
      valid: false,
      errors: ['O arquivo está vazio ou não contém registros.'],
      totalParsed: 0
    };
  }

  const errors = [];

  items.forEach((item, index) => {
    const itemNum = index + 1;

    if (typeof item !== 'object' || item === null) {
      errors.push(`Registro #${itemNum}: Deve ser um objeto válido.`);
      return;
    }

    // Regra 1: Validação de ID ou Nome
    if (!item.id && !item.nome) {
      errors.push(`Registro #${itemNum}: Deve possuir ao menos 'id' ou 'nome'.`);
    }

    // Regra 2: Status deve ser um dos esperados se fornecido
    if (item.status) {
      const statusValidos = ['sucesso', 'falha', 'pendente', 'success', 'error', 'passed', 'failed'];
      if (!statusValidos.includes(String(item.status).toLowerCase())) {
        errors.push(`Registro #${itemNum}: Status "${item.status}" é inválido. Esperados: ${statusValidos.join(', ')}`);
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    totalParsed: items.length
  };
}