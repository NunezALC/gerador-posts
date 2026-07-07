const botaoGerar = document.getElementById('botaoGerar');
const botaoCopiar = document.getElementById('botaoCopiar');
const campoAssunto = document.getElementById('assunto');
const campoRede = document.getElementById('rede');
const divResultado = document.getElementById('resultado');
const spanRedeGerada = document.getElementById('redeGerada');
const preTextoRascunho = document.getElementById('textoRascunho');
const preTextoGerado = document.getElementById('textoGerado');
const divErro = document.getElementById('mensagemErro');

botaoGerar.addEventListener('click', async () => {
  const assunto = campoAssunto.value.trim();
  const rede = campoRede.value;

  divErro.hidden = true;
  divResultado.hidden = true;

  if (!assunto) {
    divErro.textContent = 'Digite o assunto do post antes de gerar.';
    divErro.hidden = false;
    return;
  }

  botaoGerar.disabled = true;
  botaoGerar.textContent = 'Gerando e revisando...';

  try {
    const resposta = await fetch('/api/gerar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assunto, rede }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Erro ao gerar o post.');
    }

    spanRedeGerada.textContent = `(${dados.rede})`;
    preTextoRascunho.textContent = dados.rascunho;
    preTextoGerado.textContent = dados.textoFinal;
    divResultado.hidden = false;
  } catch (erro) {
    divErro.textContent = erro.message;
    divErro.hidden = false;
  } finally {
    botaoGerar.disabled = false;
    botaoGerar.textContent = 'Gerar';
  }
});

botaoCopiar.addEventListener('click', async () => {
  await navigator.clipboard.writeText(preTextoGerado.textContent);
  botaoCopiar.textContent = 'Copiado!';
  setTimeout(() => {
    botaoCopiar.textContent = 'Copiar versão final';
  }, 1500);
});