# 🐾 Poké Pet - Site de Pet Shop

Site institucional e de vendas para um pet shop fictício chamado **Poké Pet**, desenvolvido com **HTML5, CSS3 e JavaScript puro** (sem frameworks ou bibliotecas externas).

O layout e a estrutura de seções foram inspirados em pet shops de referência, como o [Lupi Pet](https://www.lupipet.com.br/). Todo o conteúdo, textos, imagens (emojis) e nomes são **originais** e de uso didático/demonstrativo.

---

## 📋 Sumário

- [Objetivo](#-objetivo)
- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#-tecnologias)
- [Estrutura de Arquivos](#-estrutura-de-arquivos)
- [Como Executar](#-como-executar)
- [Como Personalizar](#-como-personalizar)
- [Roadmap](#-roadmap)
- [Autor](#-autor)

---

## 🎯 Objetivo

Criar uma página web responsiva para um pet shop, apresentando:

- A marca e sua proposta de valor
- Os serviços oferecidos (banho, tosa, consultas e delivery)
- O catálogo de produtos, com filtros por categoria
- Carrinho de compras com persistência local
- Tela de checkout com validação de dados e pagamento
- Informações sobre a empresa
- Um formulário de contato validado

O projeto também serve como exercício de **layout responsivo**, **manipulação do DOM**, **gerenciamento de estado no front-end** e **validação de formulários**.

---

## ✨ Funcionalidades

| Recurso | Descrição |
|---|---|
| **Header fixo** | Navegação sticky com âncoras suaves até cada seção |
| **Menu mobile** | Botão "hambúrguer" com animação, para telas pequenas |
| **Hero section** | Chamada principal com animação de flutuação |
| **Serviços** | Cards com banho, tosa, consultas e delivery |
| **Catálogo de produtos** | Renderizado via JavaScript a partir de um array de dados |
| **Filtros** | Botões para filtrar por Todos, Cachorros, Gatos e Acessórios |
| **Carrinho lateral** | Drawer com controle de quantidade, remoção e subtotal |
| **Persistência** | Carrinho salvo no `localStorage`, mantido ao recarregar a página |
| **Checkout** | Dados pessoais, endereço, forma de pagamento e resumo do pedido |
| **Frete** | Grátis a partir de R$ 150, com aviso de quanto falta para atingir o valor |
| **Validação de pagamento** | Cartão validado com algoritmo de Luhn, além de validade e CVV |
| **Confirmação de pedido** | Gera número de pedido e esvazia o carrinho ao concluir |
| **Sobre a empresa** | Texto institucional e indicadores de destaque |
| **Formulário de contato** | Validação de nome, e-mail e mensagem com mensagens de erro |
| **Rodapé dinâmico** | Ano atual preenchido automaticamente pelo JavaScript |

---

## 🛠 Tecnologias

- **HTML5** - estrutura semântica (`header`, `main`, `section`, `article`, `aside`, `footer`, `fieldset`)
- **CSS3** - variáveis (`:root`), Flexbox, CSS Grid, media queries, animações com `@keyframes`, seletor `:has()`
- **JavaScript (ES6+)** - arrays, arrow functions, template literals, destructuring, `addEventListener`, delegação de eventos, `localStorage` com `try/catch`, eventos customizados (`CustomEvent`/`dispatchEvent`) e `Intl`/`toLocaleString` para moeda

---

## 📁 Estrutura de Arquivos

```
poke-pet/
├── index.html     # Página inicial (banner, serviços, produtos, sobre, contato)
├── checkout.html  # Tela de finalização de compra
├── styles.css     # Estilos, cores, layout e responsividade
├── store.js       # Catálogo de produtos e lógica do carrinho (localStorage)
├── script.js      # Comportamento da página inicial (produtos, filtros, drawer, menu, contato)
├── checkout.js    # Resumo, frete, validação de pagamento e confirmação do pedido
└── README.md      # Documentação do projeto
```

### Destaques técnicos

- **Variáveis CSS** centralizam a paleta (amarelo, azul e vermelho, inspirados no universo Pokémon) em `:root`, facilitando mudanças de tema.
- **Store compartilhada**: `store.js` concentra produtos e carrinho, e é usado tanto pela página inicial quanto pelo checkout. Assim não há duplicação de lógica.
- **Persistência**: o carrinho é salvo como `[{ id, qty }]` no `localStorage`. Os dados completos dos produtos ficam no catálogo, então o carrinho guarda só o necessário.
- **Eventos entre telas**: ao alterar o carrinho, a store dispara o evento `cart:change`. O contador, o drawer e o resumo do checkout se atualizam sozinhos, inclusive quando o carrinho muda em outra aba (evento `storage`).
- **Renderização dinâmica**: os produtos e itens do carrinho são convertidos em HTML com `map()` e `innerHTML`.
- **Delegação de eventos**: um único listener no grid de produtos e outro na lista do carrinho tratam os cliques dos botões.
- **Formatação monetária** com `toLocaleString("pt-BR", { style: "currency", currency: "BRL" })`.
- **Validação de formulário** feita em JavaScript, com `novalidate` no `<form>` para controlar as mensagens de erro, validação no `blur` e no `submit`.
- **Máscaras simples** para CEP, número do cartão, validade e UF.

---

## 🚀 Como Executar

Não há dependências nem instalação. Basta:

1. Baixe ou clone a pasta `poke-pet`.
2. Abra o arquivo `index.html` em qualquer navegador moderno (Chrome, Edge, Firefox, Safari).

Ou, se preferir um servidor local:

```bash
# Com Python 3
cd poke-pet
python -m http.server 8000
# Acesse http://localhost:8000
```

> ⚠️ O pagamento é **simulado**. Nenhuma transação real é processada.

---

## 🎨 Como Personalizar

- **Cores**: edite as variáveis no início do `styles.css`.
- **Produtos**: altere o array `PRODUCTS` no `store.js` (nome, categoria, preço e emoji).
- **Frete**: ajuste `FREE_SHIPPING_FROM` e `SHIPPING_FEE` no `checkout.js`.
- **Serviços e textos**: edite as seções correspondentes no `index.html`.
- **Dados de contato**: procure pela seção `#contato` no `index.html`.

---

## 🗺 Roadmap

Melhorias planejadas para as próximas versões:

- [x] Carrinho completo, com controle de quantidade e subtotal
- [x] Persistência do carrinho com `localStorage`
- [x] Página de checkout com frete, validação e confirmação do pedido
- [ ] Imagens reais de produtos
- [ ] Integração do checkout e do formulário de contato com backend (Java/Spring Boot ou .NET)
- [ ] Integração com gateway de pagamento real
- [ ] Sistema de agendamento de banho e tosa
- [ ] Testes automatizados de interface

---

## 👨‍💻 Autor

**Juliano Cesar Dos Santos Alves**
Desenvolvedor de software, com foco em Java/Spring Boot e C#/.NET.

Projeto criado como parte do meu portfólio técnico.

---

<p align="center">Feito com 💛 e 🐾</p>