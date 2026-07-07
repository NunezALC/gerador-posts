# Gerador de Postagens Automáticas

Um produto que recebe um assunto e uma rede social (LinkedIn, Instagram ou Twitter/X) e devolve um post pronto para publicar, já escrito e revisado por IA — no tom da minha marca pessoal (conteúdo sobre inglês e front-end/UI-UX, com a postura de "aprendendo enquanto ensina").

Feito do zero, sem experiência prévia de programação, a partir de uma masterclass da Alura + FIAP sobre construir produtos com IA — e evoluído bem além disso: personalidade própria, fluxo de revisão em duas etapas, troca de provedor de IA e deploy publicado.

**No ar em:** `https://gerador-posts.onrender.com` *(pode "dormir" após 15 min sem uso — a primeira requisição depois disso demora uns 30-60s)*

---

## O que cada arquivo faz

### 🎨 Front-end (o que roda no navegador — dentro de `public/`)

| Arquivo | O que faz |
|---|---|
| `public/index.html` | A tela: campo de assunto, menu de rede social, botão "Gerar", área de resultado (com o "antes e depois" da revisão) e o rodapé com meu nome e links. |
| `public/style.css` | O visual da tela (cores, espaçamentos, layout das colunas de comparação, ícones do rodapé). |
| `public/script.js` | Faz o botão "Gerar" funcionar: pega o que foi digitado, chama o `server.js` pela rota `/api/gerar`, mostra o rascunho e a versão final na tela, controla o botão de copiar. |

### ⚙️ Back-end (o que roda no servidor, nunca visível ao usuário)

| Arquivo | O que faz |
|---|---|
| `server.js` | O "motor" do sistema. Recebe o assunto e a rede escolhida, monta o prompt com a personalidade da marca e as regras de tom, e chama a IA **duas vezes**: primeiro para **gerar** o rascunho, depois para **revisar** como uma editora (checando gancho, tom, dados inventados e clareza). Devolve as duas versões, e sempre esconde a chave de API do navegador. |
| `.env` | Guarda a chave de API em segredo (nunca é enviado ao navegador nem ao GitHub). |
| `.env.example` | Modelo do `.env` — copie e preencha com sua própria chave. |
| `package.json` | Lista as dependências (`express`, `dotenv`) e o comando para iniciar o servidor. |
| `.gitignore` | Garante que `.env` e `node_modules` nunca sejam enviados ao GitHub por engano. |

---

## A personalidade do agente (dentro do `server.js`)

Três blocos de texto controlam como a IA escreve, todos editáveis sem quebrar o código (só mexer no que está entre os crases `` ` ``):

- **`PERSONA_BASE`** — tom geral: profissional, próximo, humano, nunca inventa dados.
- **`IDENTIDADE_DA_MARCA`** — o nicho (inglês + front-end/UI-UX) e a postura de "aprendendo enquanto ensina".
- **`REGRAS_DE_TOM`** — o formato específico de cada rede social (LinkedIn, Instagram, Twitter).
- **`CRITERIOS_DE_REVISAO`** — os critérios que a IA usa na segunda chamada, atuando como editora.

---

## Pré-requisito

Instalar o [Node.js](https://nodejs.org) (versão 18 ou mais recente).

Para conferir se já está instalado:
```
node -v
```

## Passo a passo para rodar na sua máquina

**1. Pegue uma chave de API gratuita**

Este projeto usa a **Groq** como provedor de IA (rápida e estável no plano gratuito). Crie uma conta em https://console.groq.com e gere uma chave em "API Keys".

> ⚠️ Se você usar outro provedor (OpenRouter, Gemini, etc.), ajuste o nome da variável de ambiente e a URL/modelo dentro de `chamarIA()` no `server.js` de acordo com a documentação do provedor escolhido.

**2. Entre na pasta do projeto pelo terminal**
```
cd gerador-postagens
```

**3. Instale as dependências**
```
npm install
```

**4. Crie o arquivo `.env` com sua chave**
```
cp .env.example .env
```
Abra o `.env` e cole sua chave de API no lugar do valor de exemplo.

**5. Inicie o servidor**
```
npm start
```
Você vai ver: `Gerador de Postagens rodando em http://localhost:3000`

**6. Abra no navegador**

Acesse: http://localhost:3000

Digite um assunto, escolha a rede social e clique em "Gerar". Vai aparecer o rascunho e a versão revisada, lado a lado.

---

## Se algo der errado

- **"Chave de API nao configurada"** → confira se o `.env` existe (não só o `.env.example`) e se a chave foi colada sem espaços extras.
- **Erro 502 / "A IA nao conseguiu responder"** → normalmente é o modelo gratuito temporariamente sobrecarregado (rate limit do provedor). Espere um pouco e tente de novo.
- **Porta 3000 já em uso** → mude o valor de `PORT` no `.env` para outro número, como `3001`.

---

## Deploy

Publicado no [Render](https://render.com), plano gratuito:
- **URL pública:** https://gerador-posts.onrender.com
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- Chave de API configurada como variável de ambiente no painel do Render (nunca commitada no código).

## Autor

Desenvolvido por **Dorgivaldo Nunes**