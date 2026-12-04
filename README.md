# my-components

Galeria de coleções de componentes React. Cada prévia usa o componente cujo código aparece no visualizador e é entregue pelo MCP.

## Rodar localmente

Execute `npm ci` e `npm run dev`. Abra o endereço exibido no terminal. Para testar a integração MCP em uma build de produção, execute `npm test`.

## Instalar um componente

Cada componente é um item de registry instalado com o [shadcn CLI](https://ui.shadcn.com/docs/cli). Só o CLI é usado, não a biblioteca do shadcn: o código e o tema são os desta galeria. O projeto precisa de Tailwind v4 e de um `components.json`.

Na primeira vez, registre o apelido no `components.json`:

```json
{
  "registries": {
    "@my-components": "https://<host>/r/{name}.json"
  }
}
```

Depois, instale pelo nome:

```bash
npx shadcn@latest add @my-components/text-field
```

Sem configurar nada, a URL completa também funciona: `npx shadcn@latest add https://<host>/r/field-kit/text-field.json`.

O comando instala o componente em `components/ui`, os arquivos compartilhados de que ele precisa (`field`, `kit`), os tokens do tema no CSS global, os pacotes npm e os assets, como as bandeiras dos estados. O diálogo de código de cada variação mostra os comandos prontos. Os nomes dos itens são únicos entre as coleções, por isso `/r/<item>.json` e `/r/<coleção>/<item>.json` servem o mesmo item.

## Conectar uma IA

Na galeria, clique em **Connect MCP** e copie a URL. Configure essa URL como servidor **Streamable HTTP** no seu cliente MCP. Um cliente remoto precisa de uma implantação acessível pela rede, com suporte a rotas de servidor do Next.js. Ferramentas:

- `list_collections`: lista as coleções.
- `get_collection`: tema, itens de registry, grupos e componentes de uma coleção, com os IDs das variações.
- `get_component`: para cada variação, o comando de instalação, os arquivos com código e papel (`example`, `component` ou `shared`), as dependências npm e os assets (aceita `variantId`).
- `get_assets`: o conteúdo dos arquivos estáticos, com o caminho onde salvar cada um.

O zip dos assets também pode ser baixado em `/api/assets?folder=<pasta>`. Só pastas declaradas no manifesto são servidas.

## Coleção atual

**Field Kit**: inputs com label flutuante, máscaras, validação ao vivo e presets brasileiros (CPF, CNPJ, CEP, telefone com bandeira do país, estado com bandeira, data, dinheiro, endereço via ViaCEP). Os estilos usam Tailwind v4, com os tokens em `components/collections/field-kit/theme.css`. As cores semânticas vêm de variáveis `--fk-*`, com valores claros em `:root` e escuros em `.dark` ou `[data-theme="dark"]`, então os componentes acompanham o tema escuro. Para trocar a cor de destaque, basta mudar `--fk-brand`; os tons derivados (hover, fundo suave, foco) são calculados a partir dela. O comando do shadcn injeta esses tokens no CSS do projeto. Para criar uma máscara própria, use `createMask`, exportado por `ui/text-field.tsx`: `9` é dígito, `A` é letra e `*` aceita os dois.

## Usar a galeria

- Cada grupo, como **Inputs**, é um card grande com rolagem horizontal (roda do mouse, arrastar ou setas do cabeçalho). O componente mais perto do cursor fica em foco e o resto fica em cinza.
- Componentes com variações têm setas e pontos para alternar. A próxima variação aparece atrás, menor e com blur.
- O botão de código mostra o comando de instalação, os arquivos separados em exemplo, componente e compartilhados, a instalação manual, um prompt pronto para o MCP e, quando há assets, o zip para baixar.
- O botão de link copia um endereço direto para o componente e a variação, no formato `#<coleção>/<componente>/<variação>`. Abrir esse endereço rola até o componente e o destaca.
- O botão colorido do header troca a cor de destaque e os cantos de todos os componentes, guarda a escolha no navegador e copia o CSS correspondente (cantos no `@theme` e `--fk-brand` para claro e escuro).
- A busca do header abre quando você digita e mostra a prévia de cada componente e variação encontrados. Ela busca por nome, categoria ou descrição, sem diferenciar acentos, e com mais de uma coleção pesquisa na atual ou em todas.

Atalhos de teclado:

| Tecla                                     | Ação                          |
| ----------------------------------------- | ----------------------------- |
| `Ctrl K`, `⌘K` ou `/`                     | Abrir a busca                 |
| `↑` `↓` e `Enter` na busca                | Escolher um resultado         |
| `←` `→` `↑` `↓` com um componente em foco | Ir para o componente vizinho  |
| `[` e `]`                                 | Variação anterior ou seguinte |
| `Enter` com um componente em foco         | Abrir o código                |
| `←` `→` fora de um componente             | Trocar de coleção             |

## Adicionar um componente

A estrutura segue o shadcn: um arquivo por componente, com exports nomeados.

```
components/collections/<coleção>/
  theme.css        tokens do Tailwind v4 (@theme)
  lib/kit.ts       cn, presets de animação e hooks pequenos
  ui/<nome>.tsx    um componente por arquivo
  examples/        um exemplo por variação
```

1. Crie `ui/<nome>.tsx`. Importe o que é compartilhado de `../lib/kit` e de outros componentes com `./<nome>`; o registry reescreve esses imports para os aliases do projeto de quem instala.
2. Em `components/manifest.ts`, registre o item no mapa da coleção (`FIELD_KIT_ITEMS`) com `files`, `dependencies` (pacotes npm), `requires` (outros itens) e, se precisar, `assets` (pasta dentro de `public`).
3. Adicione o componente no grupo certo, com uma variação por exemplo: `variant(id, nome, exemplo, item)`. Use `wide: true` para um componente que ocupa duas colunas e duas linhas do grupo.
4. Em `components/catalog.ts`, associe a prévia à chave `<component-id>/<variant-id>`.

`npm test` confere se os imports de cada item batem com o `requires` e com as dependências npm declaradas.

Para uma nova coleção, adicione o tema em `lib/themes.ts`: `accent` é a cor da coleção no dock e `concept` é a descrição exibida no topo. O fundo dos grupos e das prévias vem do `--fk-canvas` do tema da coleção. Com mais de uma coleção, o dock de navegação aparece sozinho. A galeria e o MCP usam o mesmo manifesto.
