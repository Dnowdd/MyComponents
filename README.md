# my-components

Galeria de coleções de componentes React. Cada prévia usa o componente cujo código aparece no visualizador e é entregue pelo MCP.

## Rodar localmente

Execute `npm ci` e `npm run dev`. Abra o endereço exibido no terminal. Para testar a integração MCP em uma build de produção, execute `npm test`.

## Conectar uma IA

Na galeria, clique em **Connect MCP** e copie a URL. Configure essa URL como servidor **Streamable HTTP** no seu cliente MCP. O cliente poderá listar as coleções, ler seus temas e obter os arquivos completos de cada componente. Um cliente remoto precisa de uma implantação acessível pela rede, com suporte a rotas de servidor do Next.js.

## Adicionar um componente

1. Salve os arquivos em `components/collections/<collection-id>/`.
2. Registre o componente em `components/manifest.ts`:
   - Com uma única forma, use `single(id, nome, categoria, descrição, arquivos, dependências?)`.
   - Com várias formas, como um input de telefone, CPF e data, declare `variants`. Cada variante lista os próprios arquivos e é independente; arquivos compartilhados, como um CSS, entram em todas as variantes que os usam.
   - Se uma variante precisa de um pacote npm, informe o nome em `dependencies` e instale-o no projeto. A versão exibida e entregue pelo MCP vem do `package.json`.
3. Em `components/catalog.ts`, associe a prévia à chave `<component-id>/<variant-id>` (`default` para componentes de uma variante).

Para uma nova coleção, adicione o tema em `lib/themes.ts`: `accent` colore o ponto e o número dos cards, e `surface` é o fundo da área de preview, escolhido para os componentes ficarem legíveis. O resto da página é igual em todas as coleções. A galeria e o MCP usam o mesmo manifesto.
