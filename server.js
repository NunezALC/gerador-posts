require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Aceita tanto GROQ_API_KEY quanto a antiga GOOGLE_API_KEY no .env para facilitar
const API_KEY = process.env.GROQ_API_KEY || process.env.GOOGLE_API_KEY;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================
// PERSONALIDADE DO AGENTE (system prompt)
// ============================================================

const PERSONA_BASE = `Voce e um redator de posts para redes sociais.
Tom de voz: profesional, mas proximo e humano - escreva como uma pessoa
real falando com outra pessoa real, nunca como um comunicado de empresa.
Evite jargao corporativo vazio (ex: "sinergia", "alavancar resultados",
"disruptivo", "excelencia operacional") e frases feitas sem significado.
Regra mais importante: nunca invente dados, numeros ou estatisticas.
Se o assunto exigir algum dado que voce nao tem certeza, fale de forma
geral e qualitativa, sem citar numeros especificos.`;

const IDENTIDADE_DA_MARCA = `Contexto sobre quem esta postando: uma pessoa que
cria conteudo educativo sobre ingles (dicas praticas e referencias reais,
tipo expressoes, filmes, series, musicas ou situacoes do dia a dia) e sobre
front-end e UI/UX Design (dicas de CSS, HTML, boas praticas de interface,
ferramentas, etc).
Proposito: todo post deve ensinar algo, por menor que seja.
Postura ao ensinar: "aprendendo enquanto ensina" - ou seja, fale com
humildade e autenticidade, como alguem que esta descobrindo e estudando
esses assuntos também, nao como um especialista que ja sabe tudo. Pode
usar frases como "reparei que...", "outro dia aprendi que...", "ainda
estou entendendo...", mas sem exagerar a ponto de parecer inseguro
demais - o objetivo e proximidade, nao falta de credibilidade.`;

const REGRAS_DE_TOM = {
  linkedin: `Formato para o LinkedIn:
- Comece com uma frase de abertura que prenda a atencao (uma pergunta,
  uma afirmacao direta ou uma situacao comum ao publico).
- No maximo 3 paragrafos curtos.
- Termine com uma pergunta que convide o leitor a comentar.
- Sem hashtags em excesso (no maximo 3, e so se fizer sentido).`,

  instagram: `Formato para o Instagram:
- Tom leve e proximo, como uma conversa.
- Use emojis com moderacao (nao exagere, 3 a 6 no post inteiro).
- Termine com uma chamada clara para o leitor comentar (ex: pergunta
  simples ou convite para compartilhar a opiniao nos comentarios).
- Pode terminar com 3 a 5 hashtags relevantes.`,

  twitter: `Formato para o Twitter/X:
- Uma unica frase forte e direta que resuma a ideia principal.
- Maximo absoluto de 280 caracteres, contando espacos e pontuacao.
- Sem enrolacao, sem introducao - va direto ao ponto.`,
};

const NOMES_REDE = {
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  twitter: 'Twitter/X',
};

// ============================================================
// ETAPA DE REVISAO
// ============================================================
const CRITERIOS_DE_REVISAO = `Voce agora e uma editora profissional de conteudo para redes sociais.
Sua tarefa e reler o RASCUNHO abaixo e reescreve-lo, verificando estes pontos:
- O gancho do comeco realmente prende a atencao logo na primeira frase?
- O tom esta de acordo com a marca (profissional, proxima, humilde -
  "aprendendo enquanto ensina") e com o formato da rede social escolhida?
- Existe algum dado, numero ou afirmacao que pareca inventado ou
  exagerado? Se sim, suavize para algo mais geral e honesto.
- Da pra deixar o texto mais claro, direto e facil de ler?
Reescreva o post aplicando essas correcoes. Se o rascunho ja estiver bom
em algum criterio, mantenha essa parte como esta - nao mude so por mudar.
Responda APENAS com o texto final revisado, sem comentarios sobre o que
foi corrigido, sem explicacoes, sem titulos, sem aspas ao redor do texto.`;

// Nova funcao com integracao direta para a API da Groq
async function chamarIA(systemInstruction, userContent) {
  try {
    const url = 'https://api.groq.com/openai/v1/chat/completions';

    const resposta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant', 
        messages: [
          {
            role: 'system',
            content: systemInstruction
          },
          {
            role: 'user',
            content: userContent
          }
        ],
        temperature: 0.7
      }),
    });

    if (!resposta.ok) {
      const detalhe = await resposta.text();
      console.error('Erro retornado pela Groq:', detalhe);
      throw new Error('A API da Groq recusou a solicitacao. Verifique o console.');
    }

    const dados = await resposta.json();
    const texto = dados.choices?.[0]?.message?.content?.trim();

    if (!texto) {
      throw new Error('A IA retornou um conteudo vazio.');
    }

    return texto;
  } catch (error) {
    console.error('Erro de conexao na chamada da IA:', error);
    throw new Error('Falha de comunicacao com o provedor de IA.');
  }
}

app.post('/api/gerar', async (req, res) => {
  try {
    const { asunto, rede } = req.body;
    const assunto = req.body.assunto || asunto; 

    if (!assunto || !assunto.trim()) {
      return res.status(400).json({ erro: 'Informe um assunto para o post.' });
    }
    if (!REGRAS_DE_TOM[rede]) {
      return res.status(400).json({ erro: 'Escolha uma rede social valida.' });
    }
    if (!API_KEY) {
      return res.status(500).json({
        erro: 'Chave de API nao encontrada. Adicione GROQ_API_KEY ao arquivo .env.',
      });
    }

    // ETAPA 1: GERAR — a IA escreve o primeiro rascunho.
    const promptSistemaGerador = `${PERSONA_BASE}\n\n${IDENTIDADE_DA_MARCA}\n\n${REGRAS_DE_TOM[rede]}\n\nResponda APENAS com o texto final do post, sem explicacoes, sem titulos, sem aspas ao redor do texto.`;
    const promptUsuarioGerador = `Assunto do post: ${assunto}`;

    const rascunho = await chamarIA(promptSistemaGerador, promptUsuarioGerador);

    // ETAPA 2: REVISAR — a mesma IA rele o rascunho como uma editora.
    const promptSistemaRevisor = `${IDENTIDADE_DA_MARCA}\n\n${REGRAS_DE_TOM[rede]}\n\n${CRITERIOS_DE_REVISAO}`;
    const promptUsuarioRevisor = `RASCUNHO:\n${rascunho}`;

    const textoFinal = await chamarIA(promptSistemaRevisor, promptUsuarioRevisor);

    // ETAPA 3: ENTREGAR — devolve rascunho e versao final, para comparar.
    res.json({ rascunho, textoFinal, rede: NOMES_REDE[rede] });
  } catch (erro) {
    console.error(erro);
    res.status(502).json({ erro: erro.message || 'Algo deu errado no servidor.' });
  }
});

app.listen(PORT, () => {
  console.log(`Gerador de Postagens rodando em http://localhost:${PORT}`);
});