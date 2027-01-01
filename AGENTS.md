# Regras do Projeto — Diário de Obras

## Plano antes de editar arquivos
- **Nunca modifique, crie ou remova arquivos diretamente** sem antes apresentar ao usuário um plano claro listando os arquivos afetados e o resumo das alterações propostas.
- **Aguarde a autorização explícita** do usuário antes de executar qualquer escrita, edição ou remoção em disco (a menos que o usuário já tenha autorizado a execução direta no próprio pedido).

## Histórico de Decisões e Mudanças
- Sempre que o usuário solicitar uma mudança de escopo, arquitetura, regra de domínio, processo ou estilo além do definido inicialmente, inclua no plano a atualização de `docs/CHANGELOG_DECISOES.md`.

## Estilo de Código
- **Evitar `if (...) return;` inline:** sempre utilize chaves `{ ... }` em blocos `if` (ex.: `if (!item) {\n  return;\n}`).
- **Sem números mágicos ou strings soltas:** use `enum` ou constantes nomeadas para status HTTP, códigos de erro e valores de domínio (ex.: `HttpStatus` no backend e `HttpStatusCode` no frontend).

