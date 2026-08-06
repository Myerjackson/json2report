import { describe, it, expect } from 'vitest';
import { calculateMetrics, generateMarkdownReport } from '../src/reporter.js';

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
    expect(metrics.duracaoMediaMs).toBe(0);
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
});