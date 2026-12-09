import { describe, it, expect } from 'vitest';
import os from 'node:os';
import path from 'node:path';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { calculateMetrics, generateMarkdownReport } from '../src/reporter.js';
import { saveReport } from '../src/writer.js';

describe('Reporter - calculateMetrics()', () => {
  it('deve calcular corretamente as métricas de sucesso, falha e tempo médio', () => {
    const mockData = [
      { id: 1, nome: 'Tarefa A', status: 'sucesso', duracaoMs: 100 },
      { id: 2, nome: 'Tarefa B', status: 'falha', duracaoMs: 300 },
      { id: 3, nome: 'Tarefa C', status: 'sucesso', duracaoMs: 200 }
    ];

    const metrics = calculateMetrics(mockData);

    expect(metrics.total).toBe(3);
    expect(metrics.sucessos).toBe(2);
    expect(metrics.falhas).toBe(1);
    expect(metrics.taxaSucesso).toBe('66.7%');
    expect(metrics.duracaoMediaMs).toBe('200.00');
  });

  it('deve retornar métricas zeradas caso a lista esteja vazia', () => {
    const metrics = calculateMetrics([]);

    expect(metrics.total).toBe(0);
    expect(metrics.sucessos).toBe(0);
    expect(metrics.falhas).toBe(0);
    expect(metrics.taxaSucesso).toBe('0%');
    expect(metrics.duracaoMediaMs).toBe('0.00');
  });
});

describe('Reporter - generateMarkdownReport()', () => {
  it('deve gerar uma string formatada contendo os cabeçalhos e a tabela de métricas', () => {
    const mockData = [
      { id: 101, nome: 'Checkout', status: 'sucesso', duracaoMs: 150 }
    ];

    const markdown = generateMarkdownReport(mockData);

    expect(markdown).toContain('# 📊 Relatório Automático de Execução');
    expect(markdown).toContain('## 📈 Resumo das Métricas');
    expect(markdown).toContain('🎯 100.0%');
    expect(markdown).toContain('Checkout');
    expect(markdown).toContain('✅ Sucesso');
  });

  it('deve escapar "|" e quebras de linha para não quebrar a tabela', () => {
    const markdown = generateMarkdownReport([
      { id: 1, nome: 'A | B', status: 'falha', duracaoMs: 10, erro: 'linha 1\nlinha 2' }
    ]);
    const linha = markdown.split('\n').find((l) => l.startsWith('| 1 |'));

    expect(linha).toBe('| 1 | A \\| B | ❌ Falha | 10 ms | linha 1 linha 2 |');
  });
});
describe('Reporter - saveReport()', () => {
  it('deve salvar o conteúdo em disco, criando pastas intermediárias', async () => {
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'json2report-'));
    try {
      const destino = path.join(tmpDir, 'sub', 'relatorio.md');
      const salvo = await saveReport('# Teste', destino);

      expect(salvo).toBe(path.resolve(destino));
      expect(await readFile(salvo, 'utf-8')).toBe('# Teste');
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });
});
