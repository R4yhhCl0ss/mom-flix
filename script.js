let listaVideos = [];

function abrirAba(idPagina, botaoClicado) {
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));

  const pagina = document.getElementById(idPagina);
  if (pagina) pagina.classList.add('active');
  if (botaoClicado) botaoClicado.classList.add('active');
}

function ordenarTodos(direcao) {
  const listaTodos = document.getElementById('lista-todos');
  if (!listaTodos) return;

  listaTodos.innerHTML = '';

  const ordenados = [...listaVideos].sort((a, b) =>
    direcao === 'asc' ? Number(a.id) - Number(b.id) : Number(b.id) - Number(a.id)
  );

  ordenados.forEach((v) => listaTodos.appendChild(criarCardVideo(v, true)));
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
  box.style.display = box.style.display === 'block' ? 'none' : 'block';
}

function criarCardVideo(video, mostrarPlayer = true) {
  const card = document.createElement('div');
  card.className = 'card';

  const midia = mostrarPlayer
    ? (video.videoUrl
        ? `<video class="video-player" controls loop playsinline preload="metadata" src="${video.videoUrl}"></video>`
        : `<div class="video-placeholder">▶️ ${video.titulo || 'Vídeo'}</div>`)
    : '';

  const emblemaTexto = video.emblema || video.badge || '';

  card.innerHTML = `
    ${emblemaTexto ? `<span class="badge">${emblemaTexto}</span>` : ''}
    <h3>${video.titulo || ''}</h3>
    <p>${video.descricao || ''}</p>
    ${midia}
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
    const resp = await fetch('./videos.json', { cache: 'no-store' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);

    const dados = await resp.json();
    listaVideos = Array.isArray(dados) ? dados : [];

    ordenarTodos('asc');

    if (listaRec) {
      listaRec.innerHTML = '';
      listaVideos
        .filter((v) => v.recente)
        .sort((a, b) => Number(b.id) - Number(a.id))
        .forEach((v) => listaRec.appendChild(criarCardVideo(v, false)));
    }

    if (listaFav) {
      listaFav.innerHTML = '';
      listaVideos
        .filter((v) => v.favorito)
        .sort((a, b) => Number(b.id) - Number(a.id))
        .forEach((v) => listaFav.appendChild(criarCardVideo(v, false)));
    }
  } catch (erro) {
    console.error('Erro ao carregar videos.json:', erro);
    if (listaTodos) {
      listaTodos.innerHTML = `
        <div class="card">
          <h3>Erro ao carregar vídeos</h3>
          <p>Detalhe: ${erro.message}. Verifique se o <strong>videos.json</strong> existe na pasta e está com JSON válido.</p>
        </div>
      `;
    }
  }
}

async function carregarSurpresas() {
  const listaSurp = document.getElementById('lista-surp');
  if (!listaSurp) return;

  try {
    const resp = await fetch('./surpresas.json', { cache: 'no-store' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);

    const surpresas = await resp.json();
    listaSurp.innerHTML = '';

    (Array.isArray(surpresas) ? surpresas : []).forEach((item) => {
      const box = document.createElement('div');
      box.className = 'surp-box';
      const idSecreta = `surpresa-secreta-${item.id}`;

      const linkHtml = item.linkAcao
        ? `<br><a class="link-surpresa" href="${item.linkAcao}" target="_blank" rel="noopener noreferrer">${item.textoLink || 'Abrir link'}</a>`
        : '';

      box.innerHTML = `
        <h3>${item.titulo || ''}</h3>
        <p>${item.chamada || ''}</p>
        <button type="button" class="btn-acao" onclick="mostrarSurpresa('${idSecreta}')">${item.textoBotao || 'Abrir'}</button>
        <div id="${idSecreta}" class="surpresa-secreta">
          <strong>Recado secreto:</strong> ${item.recadoSecreto || ''}
          ${linkHtml}
        </div>
      `;
      listaSurp.appendChild(box);
    });
  } catch (erro) {
    console.error('Erro ao carregar surpresas.json:', erro);
    listaSurp.innerHTML = `
      <div class="card">
        <p>Não foi possível carregar <strong>surpresas.json</strong>: ${erro.message}</p>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  configurarPlayExclusivo();
  carregarVideos();
  carregarSurpresas();

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
