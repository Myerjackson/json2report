/**
 * Valida e sanitiza a lista de registros de entrada.
 * @param {Array} records - Lista de itens recebidos do JSON
 * @returns {Array} Lista de itens sanitizados e padronizados
 */
export function validateRecords(records) {
  if (!Array.isArray(records)) {
    return [];
  }

  return records.map((item, index) => {
    const statusBruto = String(item.status || '').toLowerCase().trim();
    const isSucesso = ['sucesso', 'success', 'passed'].includes(statusBruto);

    const statusFinal = isSucesso ? 'sucesso' : 'falha';
    const erroOriginal = item.erro || item.motivo || item.errorMessage || item.message;

    let erroTratado = '-';
    if (statusFinal === 'falha') {
      if (erroOriginal && String(erroOriginal).trim() !== '') {
        erroTratado = String(erroOriginal).trim();
      } else {
        erroTratado = 'Falha detectada sem mensagem de erro especificada';
      }
    }

    return {
      id: item.id || `REG-${index + 1}`,
      nome: item.nome || item.user || item.name || 'Sem nome',
      status: statusFinal,
      duracaoMs: typeof item.duracaoMs === 'number' 
        ? item.duracaoMs 
        : (Number(item.responseTimeMs) || 0),
      erro: erroTratado
    };
  });
}