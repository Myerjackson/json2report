#!/usr/bin/env node

import { parseArgs } from 'node:util';
import { parseFile } from '../src/parser.js';
import { validateRecords } from '../src/validator.js';
import { generateMarkdownReport } from '../src/reporter.js';
import { saveReport } from '../src/writer.js';

// Cores nativas ANSI para formatação no terminal
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m'
};

function showHelp() {
  console.log(`
${colors.bold}${colors.cyan}🚀 Meu CLI Utilitário - Gerador de Relatórios em Markdown${colors.reset}

${colors.bold}Uso:${colors.reset}
  node bin/cli.js --input <caminho_do_arquivo> [--output <caminho_de_saida>]
  node bin/cli.js <caminho_do_arquivo> [--output <caminho_de_saida>]

${colors.bold}Opções:${colors.reset}
  -i, --input   Caminho para o arquivo JSON de entrada (${colors.yellow}obrigatório${colors.reset};
                também pode ser informado sem a flag)
  -o, --output  Caminho do arquivo Markdown gerado (padrão: relatorio.md)
  -h, --help    Exibe esta mensagem de ajuda
  `);
}

async function run() {
  try {
    const { values, positionals } = parseArgs({
      options: {
        input: { type: 'string', short: 'i' },
        output: { type: 'string', short: 'o', default: 'relatorio.md' },
        help: { type: 'boolean', short: 'h' }
      },
      allowPositionals: true
    });

    if (values.help) {
      showHelp();
      process.exit(0);
    }

    const input = values.input ?? positionals[0];

    if (!input) {
      console.error(`${colors.red}❌ Erro: O parâmetro --input (-i) é obrigatório.${colors.reset}`);
      showHelp();
      process.exit(1);
    }

    console.log(`${colors.cyan}🔍 Lendo arquivo: ${input}...${colors.reset}`);
    const records = await parseFile(input);

    console.log(`${colors.cyan}🧪 Validando dados...${colors.reset}`);
    const validation = validateRecords(records);

    if (!validation.valid) {
      console.error(`\n${colors.red}❌ Falha na validação dos dados:${colors.reset}`);
      validation.errors.forEach((err) => console.error(`  - ${err}`));
      process.exit(1);
    }

    console.log(`${colors.green}✅ ${validation.totalParsed} registro(s) validado(s) com sucesso!${colors.reset}`);

    console.log(`${colors.cyan}📝 Gerando relatório em Markdown...${colors.reset}`);
    const markdown = generateMarkdownReport(records);

    const savedPath = await saveReport(markdown, values.output);
    console.log(`\n${colors.bold}${colors.green}🎉 Relatório salvo com sucesso em:${colors.reset} ${savedPath}\n`);

  } catch (error) {
    console.error(`\n${colors.red}💥 Erro ao executar a CLI:${colors.reset} ${error.message}\n`);
    process.exit(1);
  }
}

run();