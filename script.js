let listaVideos = [];

function abrirAba(idPagina, botaoClicado) {
  const paginas = document.querySelectorAll('.page');
  const botoes = document.querySelectorAll('.tab-btn');

  paginas.forEach((pagina) => pagina.classList.remove('active'));
  botoes.forEach((botao) => botao.classList.remove('active'));

  const paginaAlvo = document.getElementById(idPagina);
  if (paginaAlvo) {
    paginaAlvo.classList.add('active');
  }
  if (botaoClicado) {
    botaoClicado.classList.add('active');
  }
}

function ordenarTodos(direcao) {
  const listaTodos = document.getElementById('lista-todos');
  if (!listaTodos) return;

  listaTodos.innerHTML = '';

  const ordenados = [...listaVideos].sort((a, b) =>
    direcao === 'asc' ? Number(a.id) - Number(b.id) : Number(b.id) - Number(a.id)
  );

  ordenados.forEach((video) => {
    listaTodos.appendChild(criarCardVideo(video, true));
  });
}

function rolarPagina(direcao) {
  if (direcao === 'up') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (direcao === 'down') {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  }
}

function mostrarSurpresa(idBox) {
  const box = document.getElementById(idBox);
  if (!box) return;

  const visivel = box.style.display === 'block';
  box.style.display = visivel ? 'none' : 'block';
}

function criarCardVideo(video, mostrarPlayer = true) {
  const card = document.createElement('div');
  card.className = 'card';

  const temVideo = Boolean(video && video.videoUrl);
  const midia = mostrarPlayer
    ? (temVideo
        ? `<video class="video-player" controls loop playsinline preload="metadata" src="${video.videoUrl}"></video>`
        : `<div class="video-placeholder">▶️ ${video.titulo || 'Vídeo'}</div>`)
    : '';

  const emblemaTexto = (video && (video.emblema || video.badge)) || '';
  const tituloTexto = (video && video.titulo) || '';
  const descricaoTexto = (video && video.descricao) || '';

  card.innerHTML = `
    ${emblemaTexto ? `<span class="badge">${emblemaTexto}</span>` : ''}
    <h3>${tituloTexto}</h3>
    <p>${descricaoTexto}</p>${midia}
  `;

  return card;
}

function configurarPlayExclusivo() {
  document.addEventListener('play', (evento) => {
    const videoAtual = evento.target;
    if (!videoAtual || videoAtual.tagName !== 'VIDEO') return;

    videoAtual.loop = true;

    document.querySelectorAll('video').forEach((outroVideo) => {
      if (outroVideo !== videoAtual && !outroVideo.paused) {
        outroVideo.pause();
        outroVideo.currentTime = 0;
      }
    });
  }, true);
}

async function carregarVideos() {
  const listaTodos = document.getElementById('lista-todos');
  const listaRec = document.getElementById('lista-rec');
  const listaFav = document.getElementById('lista-fav');

  try {
    const resposta = await fetch('videos.json', { cache: 'no-store' });
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const dados = await resposta.json();
    listaVideos = Array.isArray(dados) ? dados : [];

    ordenarTodos('asc');

    if (listaRec) {
      listaRec.innerHTML = '';
      listaVideos
        .filter((v) => Boolean(v.recente))
        .sort((a, b) => Number(b.id) - Number(a.id))
        .forEach((v) => listaRec.appendChild(criarCardVideo(v, false)));
    }

    if (listaFav) {
      listaFav.innerHTML = '';
      listaVideos
        .filter((v) => Boolean(v.favorito))
        .sort((a, b) => Number(b.id) - Number(a.id))
        .forEach((v) => listaFav.appendChild(criarCardVideo(v, false)));
    }
  } catch (erro) {
    console.error('Erro ao carregar videos.json:', erro);
    if (listaTodos) {
      listaTodos.innerHTML = `
        <div class="card">
          <p>Não foi possível carregar <strong>videos.json</strong>: ${erro.message}</p>
          <p>Confira se o site está rodando por servidor local ou hospedagem (não por <code>file://</code>) e se o JSON está válido.</p>
        </div>
      `;
    }
  }
}

async function carregarSurpresas() {
  const listaSurp = document.getElementById('lista-surp');
  if (!listaSurp) return;

  try {
    const resposta = await fetch('surpresas.json', { cache: 'no-store' });
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`); }  const surpresas = await resposta.json(); listaSurp.innerHTML = '';  (Array.isArray(surpresas) ? surpresas : []).forEach((item) => { const box = document.createElement('div'); box.className = 'surp-box'; const idSecreta = `surpresa-secreta-${item.id}`;

      const linkHtml = item.linkAcao
        ? `<br><a class="link-surpresa" href="${item.linkAcao}" target="_blank" rel="noopener noreferrer">${item.textoLink || 'Abrir link'}</a>`
        : '';

      box.innerHTML = `
        <h3>${item.titulo || ''}</h3>
        <p>${item.chamada || ''}</p>
        <button type="button" class="btn-acao" onclick="mostrarSurpresa('${idSecreta}')">${item.textoBotao || 'Abrir'}</button>
        <div id="${idSecreta}" class="surpresa-secreta">
          <strong>Recado secreto:</strong> ${item.recadoSecreto \vert{}\vert{} ''}${linkHtml}
        </div>
      `;

      listaSurp.appendChild(box);
    });
  } catch (erro) {
    console.error('Erro ao carregar surpresas.json:', erro);
    listaSurp.innerHTML = `
      <div class="card">
        <p>Não foi possível carregar <strong>surpresas.json</strong>:
