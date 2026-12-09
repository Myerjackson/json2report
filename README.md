# 🚀 json2report - Gerador de Relatórios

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
- **Capa e Playground Web:** Página de apresentação e um playground no navegador para colar um JSON, filtrar registros por texto/status e ver métricas, tabela e Markdown em tempo real.

---

## 🛠️ Arquitetura do Projeto

```text
json2report/
├── bin/
│   └── cli.js             # Ponto de entrada da CLI e tratamento de argumentos
├── src/
│   ├── index.js           # Exporta a API pública do pacote
│   ├── parser.js          # Leitura de arquivos do sistema de arquivos
│   ├── validator.js       # Validação (validateRecords) e padronização (normalizeRecords)
│   ├── reporter.js        # Cálculo de métricas e geração de Markdown (roda também no navegador)
│   └── writer.js          # Gravação do relatório em disco
├── tests/
│   ├── parser.test.js     # Testes unitários do parser e validator
│   └── reporter.test.js   # Testes unitários do gerador e da gravação de relatórios
├── web/
│   ├── index.html         # Capa: página de apresentação do projeto
│   ├── capa.css           # Estilos da capa
│   ├── capa.js            # Terminal animado e cópia do comando
│   ├── tema.js            # Alternância entre tema claro e escuro
│   ├── playground.html    # Playground Web
│   ├── playground.css     # Estilos do playground
│   ├── app.js             # Lógica do playground (validação, filtros, métricas, Markdown)
│   └── style.css          # Base visual compartilhada (cores, tipografia, botões)
├── exemplo.json           # Arquivo de dados de exemplo
└── package.json
```

---

## ⚙️ Instalação

Requer **Node.js 20+**.

```bash
npm install
```

---

## ▶️ Uso da CLI

```bash
node bin/cli.js --input exemplo.json --output relatorio.md

# o arquivo de entrada também pode ser informado sem a flag
node bin/cli.js exemplo.json
```

| Flag | Atalho | Descrição |
| :--- | :--- | :--- |
| `--input` | `-i` | Caminho do arquivo JSON de entrada (**obrigatório**; também aceito sem a flag) |
| `--output` | `-o` | Caminho do Markdown gerado (padrão: `relatorio.md`); pastas inexistentes são criadas |
| `--help` | `-h` | Exibe a ajuda |

A CLI encerra com código `0` em caso de sucesso e `1` quando a leitura, a validação ou a gravação falham.

---

## 📄 Formato de Entrada

O arquivo deve conter uma **lista (Array)** não vazia de registros:

```json
[
  { "id": 1, "nome": "Automação de Checkout", "status": "sucesso", "duracaoMs": 250 },
  { "id": 2, "nome": "Integração Pagamento API", "status": "falha", "duracaoMs": 1400, "erro": "Timeout" }
]
```

Regras de validação:

- Cada registro deve possuir ao menos `id` ou `nome` (também aceitos: `name`, `user`).
- `status` deve ser um destes valores (sem diferenciar maiúsculas/minúsculas):
  - sucesso: `sucesso`, `success`, `passed`
  - falha: `falha`, `failure`, `failed`, `fail`, `error`, `erro`
- Campos opcionais: `duracaoMs` (ou `responseTimeMs`) e a mensagem de erro em `erro`, `motivo`, `errorMessage` ou `message`.
- A duração, quando informada, deve ser um número maior ou igual a zero (texto numérico como `"250"` também é aceito).

---

## 🌐 Capa e Playground Web

A pasta `web/` tem duas páginas:

- **Capa** (`web/index.html`): apresenta o projeto, com um terminal animado que mostra a CLI gerando o relatório do `exemplo.json`.
- **Playground** (`web/playground.html`): gera o relatório direto no navegador.

O playground importa os módulos de `src/` diretamente no navegador, então as páginas precisam ser servidas por HTTP a partir da raiz do projeto:

```bash
npx serve@14 . -p 3000
```

Depois acesse `http://localhost:3000/web/`. No VS Code, a tarefa `iniciar-servidor` e a configuração de depuração **Launch Chrome Playground** já fazem isso.

No playground:

- cole um JSON, clique em **Usar exemplo**, use **Abrir .json** ou arraste um arquivo para o editor;
- clique em **Gerar relatório** (ou <kbd>Ctrl</kbd>+<kbd>Enter</kbd>);
- filtre por nome/ID e status, alterne entre **Tabela** e **Markdown**, e use **Copiar** ou **Baixar .md**.

Os dados passam pela mesma validação da CLI e nunca saem do navegador. As páginas têm **tema claro e escuro**: seguem o sistema na primeira visita, o botão ☀/☾ do cabeçalho troca o tema e a escolha fica salva no navegador. Elas também respeitam a preferência por menos movimento e se adaptam a telas de celular.

---

## 🧪 Testes

```bash
npm test            # executa a suíte uma vez
npm run test:watch  # modo observação
```

O workflow `.github/workflows/test.yml` roda os testes e um teste rápido da CLI no GitHub Actions (Node 20, 22 e 24) a cada push na `main` e em pull requests.

---

## 📜 Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).
