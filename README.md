# 🚀 Meu CLI Utilitário - Gerador de Relatórios

Uma ferramenta de linha de comando (CLI) desenvolvida em Node.js (ES6+) para leitura, validação e geração automatizada de relatórios em Markdown a partir de arquivos de dados JSON.

![Node.js](https://img.shields.io/badge/Node.js-20%2B-green?style=flat&logo=nodedotjs)
![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?style=flat&logo=vitest)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat)

---

## 📌 Funcionalidades

- **Leitura Resiliente (Parser):** Carregamento assíncrono de arquivos locais com parsing seguro de JSON.
- **Validação de Estrutura:** Garantia de integridade dos dados e tratamento amigável de erros de validação.
- **Métricas Automáticas:** Cálculo de total de registros, sucessos, falhas, taxa de sucesso e tempo médio de execução.
- **Exportação em Markdown:** Geração de tabelas e relatórios prontos para documentação de execuções ou automações de QA.
- **CLI Amigável:** Interface de linha de comando interativa com suporte a flags (`--input`, `--output`, `--help`) e saídas coloridas via terminal ANSI.

---

## 🛠️ Arquitetura do Projeto

```text
meu-cli-utilitario/
├── bin/
│   └── cli.js          # Ponto de entrada da CLI e tratamento de argumentos
├── src/
│   ├── parser.js       # Leitura de arquivos do sistema de arquivos
│   ├── validator.js    # Validação de dados e regras de negócio
│   └── reporter.js     # Cálculo de métricas e geração de Markdown
├── tests/
│   ├── parser.test.js  # Testes unitários do parser e validator
│   └── reporter.test.js# Testes unitários do gerador de relatórios
├── exemplo.json        # Arquivo de dados de exemplo
└── package.json