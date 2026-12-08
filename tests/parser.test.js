import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { parseFile } from '../src/parser.js';
import { validateRecords, normalizeRecords } from '../src/validator.js';

describe('Parser - parseFile()', () => {
  it('deve ler e converter um arquivo JSON válido corretamente', async () => {
    // Caminho para o arquivo exemplo.json na raiz do projeto
    const filePath = path.resolve(process.cwd(), 'exemplo.json');
    const result = await parseFile(filePath);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(3);
    expect(result[0]).toHaveProperty('nome', 'Automação de Checkout');
  });

  it('deve lançar erro se nenhum caminho for informado', async () => {
    await expect(parseFile('')).rejects.toThrow(
      'O caminho do arquivo deve ser informado.'
    );
  });

  it('deve lançar erro caso o arquivo não exista', async () => {
    await expect(parseFile('./caminho/fantasma.json')).rejects.toThrow(
      /Erro ao ler o arquivo/
    );
  });

  it('deve lançar erro caso o formato do arquivo seja incompatível', async () => {
    // Tentando ler o próprio README.md
    const filePath = path.resolve(process.cwd(), 'README.md');
    await expect(parseFile(filePath)).rejects.toThrow(
      /Formato de arquivo não suportado/
    );
  });
});

describe('Validator - validateRecords()', () => {
  it('deve retornar valid: true para registros corretos', () => {
    const records = [
      { id: 1, nome: 'Teste A', status: 'sucesso' },
      { id: 2, nome: 'Teste B', status: 'falha' }
    ];

    const result = validateRecords(records);

    expect(result.valid).toBe(true);
    expect(result.errors.length).toBe(0);
    expect(result.totalParsed).toBe(2);
  });

  it('deve retornar erro caso o conteúdo não seja um Array', () => {
    const result = validateRecords({ id: 1 });

    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('deve ser uma lista (Array)');
  });

  it('deve retornar erro caso o Array esteja vazio', () => {
    const result = validateRecords([]);

    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('está vazio');
  });

  it('deve capturar registros sem id/nome e com status inválido', () => {
    const records = [
      { status: 'desconhecido' } // Sem ID/nome e status inválido
    ];

    const result = validateRecords(records);

    expect(result.valid).toBe(false);
    expect(result.errors.length).toBe(2);
    // Ajustado "Deve" com D maiúsculo conforme retornado pelo validator.js
    expect(result.errors[0]).toContain("Deve possuir ao menos 'id' ou 'nome'");
    expect(result.errors[1]).toContain('Status "desconhecido" é inválido');
  });
});
describe('Validator - normalizeRecords()', () => {
  it('deve padronizar campos alternativos e status', () => {
    const result = normalizeRecords([
      { name: 'Login', status: 'PASSED', responseTimeMs: '80' },
      { id: 7, user: 'ana', status: 'failed', errorMessage: ' Timeout ' }
    ]);

    expect(result[0]).toEqual({ id: 'REG-1', nome: 'Login', status: 'sucesso', duracaoMs: 80, erro: '-' });
    expect(result[1]).toEqual({ id: 7, nome: 'ana', status: 'falha', duracaoMs: 0, erro: 'Timeout' });
  });

  it('deve retornar lista vazia caso a entrada não seja um Array', () => {
    expect(normalizeRecords({ id: 1 })).toEqual([]);
  });
});
