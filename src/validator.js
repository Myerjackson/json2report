const STATUS_SUCESSO = ['sucesso', 'success', 'passed'];
const STATUS_FALHA = ['falha', 'failure', 'failed', 'fail', 'error', 'erro'];

/**
 * Converte uma duração (número ou texto numérico) em milissegundos.
 * @param {*} valor - Valor bruto vindo do JSON
 * @returns {number|null} Duração válida (>= 0) ou null quando ausente/inválida
 */
function parseDuracao(valor) {
  if (valor === undefined || valor === null || valor === '') {
    return null;
  }
  if (typeof valor !== 'number' && typeof valor !== 'string') {
    return null;
  }
  const numero = typeof valor === 'number' ? valor : Number(valor.trim());
  return Number.isFinite(numero) && numero >= 0 ? numero : null;
}

/**
 * Valida a estrutura da lista de registros de entrada.
 * Não altera os dados: apenas informa se estão aptos a gerar um relatório.
 * @param {Array} records - Lista de itens recebidos do JSON
 * @returns {{ valid: boolean, errors: string[], totalParsed: number }}
 */
export function validateRecords(records) {
  if (!Array.isArray(records)) {
    return {
      valid: false,
      errors: ['O conteúdo do arquivo deve ser uma lista (Array) de registros.'],
      totalParsed: 0
    };
  }

  if (records.length === 0) {
    return {
      valid: false,
      errors: ['O arquivo está vazio: nenhum registro encontrado.'],
      totalParsed: 0
    };
  }

  const errors = [];

  records.forEach((item, index) => {
    const prefixo = `Registro ${index + 1}`;

    if (item === null || typeof item !== 'object' || Array.isArray(item)) {
      errors.push(`${prefixo}: Deve ser um objeto.`);
      return;
    }

    const temIdentificacao = [item.id, item.nome, item.name, item.user].some(
      (valor) => valor !== undefined && valor !== null && String(valor).trim() !== ''
    );
    if (!temIdentificacao) {
      errors.push(`${prefixo}: Deve possuir ao menos 'id' ou 'nome'.`);
    }

    const status = String(item.status ?? '').toLowerCase().trim();
    if (!STATUS_SUCESSO.includes(status) && !STATUS_FALHA.includes(status)) {
      errors.push(
        `${prefixo}: Status "${item.status ?? ''}" é inválido. ` +
          `Valores aceitos: ${[...STATUS_SUCESSO, ...STATUS_FALHA].join(', ')}.`
      );
    }

    for (const campo of ['duracaoMs', 'responseTimeMs']) {
      const valor = item[campo];
      if (valor !== undefined && valor !== null && parseDuracao(valor) === null) {
        errors.push(
          `${prefixo}: Duração "${campo}" com valor ${JSON.stringify(valor)} é inválida. ` +
            'Deve ser um número maior ou igual a zero.'
        );
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    totalParsed: records.length
  };
}

/**
 * Sanitiza e padroniza a lista de registros para geração de métricas e relatório.
 * Aceita nomes de campos alternativos (name/user, responseTimeMs, motivo/errorMessage...).
 * @param {Array} records - Lista de itens recebidos do JSON
 * @returns {Array} Lista de itens sanitizados e padronizados
 */
export function normalizeRecords(records) {
  if (!Array.isArray(records)) {
    return [];
  }

  return records.map((registro, index) => {
    const item = registro !== null && typeof registro === 'object' ? registro : {};
    const statusBruto = String(item.status || '').toLowerCase().trim();
    const statusFinal = STATUS_SUCESSO.includes(statusBruto) ? 'sucesso' : 'falha';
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
      id: String(item.id ?? `REG-${index + 1}`),
      nome: String(item.nome || item.user || item.name || 'Sem nome'),
      status: statusFinal,
      duracaoMs: parseDuracao(item.duracaoMs) ?? parseDuracao(item.responseTimeMs) ?? 0,
      erro: erroTratado
    };
  });
}
