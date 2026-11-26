# Guia de Marca Jeremias Thomaz

Guia interativo em português do Brasil com quatro capítulos e 13 subseções. O projeto usa HTML, CSS e JavaScript nativos, com fontes e imagens locais.

## Visualizar

Execute `node preview.cjs` na pasta do projeto e abra [a prévia local](http://127.0.0.1:4176/). Para usar outra porta, defina `JT_GUIDE_PORT` antes de executar o comando.

## Editar

- `dist/index.html` contém os capítulos, o índice e as demonstrações.
- `dist/styles.css` define a identidade visual, os formatos responsivos e as transições.
- `dist/app.js` coordena a navegação, as seções ativas, a cópia das cores e os controles das demonstrações.
- `dist/assets/marca` contém os seis SVGs fornecidos, com nomes por cor. O ZIP da seção Logo & Símbolo reúne esses mesmos arquivos.
- `dist/assets/fontes` contém os oito pesos da Sora e sua licença. [Sora no Google Fonts](https://github.com/google/fonts/tree/main/ofl/sora)

O formulário do kit de interface gera uma prévia do briefing na própria página. Os perfis, dispositivos e peças dos capítulos finais são exemplos de aplicação.

## Imagens

As duas bases foram geradas com a ferramenta integrada ImageGen e otimizadas em JPEG. A assinatura do cartão é aplicada como SVG separado.

- `dist/assets/imagens/cartoes.jpg` — fotografia editorial em vista superior de um cartão vermelho fosco e uma pilha de cartões pretos sobre papel grafite. Cartão central sem texto nem logotipo, com iluminação lateral e textura de papel.
- `dist/assets/imagens/movimento.jpg` — composição abstrata em paisagem com fitas tridimensionais pretas e vermelhas em planos diagonais, realces brancos controlados, profundidade e granulação fina. Sem letras, símbolos ou marca.

As aberturas em tela cheia, o índice por capítulos e as colunas fixas das subseções usam a estrutura do Vaultx como referência. [Vaultx Brand no Framer](https://vaultx-brand.framer.website/)
