# Gerador de Postagens Automáticas (MVP)

## O que cada arquivo faz

| Arquivo | O que faz |
|---|---|
| `server.js` | O "motor" do sistema: recebe o assunto e a rede escolhida, monta o prompt certo e chama a IA (Gemma 4, via OpenRouter), escondendo sua chave secreta do navegador. |
| `public/index.html` | A tela que o usuário vê: campo de assunto, menu de rede social e botão Gerar. |
| `public/style.css` | O visual da tela (cores, espaçamentos, aparência). |
| `public/script.js` | Faz o botão "Gerar" funcionar: pega o que você digitou, envia para o `server.js` e mostra o post pronto na tela. |
| `package.json` | Lista as duas bibliotecas usadas (`express` e `dotenv`) e o comando para iniciar o servidor. |
| `.env.example` | Modelo do arquivo onde vai sua chave de API. Você deve copiá-lo para `.env` e preencher. |
| `.gitignore` | Garante que sua chave secreta e a pasta `node_modules` nunca sejam enviadas para o GitHub por engano. |

## Pré-requisito

Instalar o [Node.js](https://nodejs.org) (versão 18 ou mais recente) — é só baixar o instalador do site e seguir o padrão "próximo, próximo, concluir".

Para conferir se já está instalado, rode no terminal:
```
node -v
```

## Passo a passo para rodar na sua máquina

**1. Pegue uma chave de API gratuita na OpenRouter**
- Crie uma conta em https://openrouter.ai
- Vá em "Keys" e gere uma nova chave de API (é grátis, o modelo usado aqui — `google/gemma-4-31b-it:free` — não tem custo)

**2. Entre na pasta do projeto pelo terminal**
```
cd gerador-postagens
```

**3. Instale as dependências**
```
npm install
```

**4. Crie o arquivo `.env` com sua chave**

Copie o arquivo de modelo:
```
cp .env.example .env
```
Depois abra o `.env` em qualquer editor de texto e troque `coloque_sua_chave_aqui` pela chave que você gerou na OpenRouter.

**5. Inicie o servidor**
```
npm start
```

Você vai ver a mensagem: `Gerador de Postagens rodando em http://localhost:3000`

**6. Abra no navegador**

Acesse: http://localhost:3000

Pronto — digite um assunto, escolha a rede social e clique em "Gerar".

## Se algo der errado
- **"Chave de API nao configurada"** → confira se o arquivo `.env` existe (não `.env.example`) e se a chave foi colada corretamente, sem espaços.
- **Erro 502 / "A IA nao conseguiu responder"** → confira sua conexão com a internet ou tente novamente em alguns segundos (a fila de modelos gratuitos da OpenRouter às vezes está ocupada).
- **Porta 3000 já em uso** → mude o valor de `PORT` no arquivo `.env` para outro número, como `3001`.
