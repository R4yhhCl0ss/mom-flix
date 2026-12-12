let listaVideos = [];

function abrirAba(idPagina, botaoClicado) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(idPagina).classList.add('active');
  botaoClicado.classList.add('active');
}

function ordenarTodos(direcao) {
  const listaTodos = document.getElementById('lista-todos');
  listaTodos.innerHTML = '';

  const ordenados = [...listaVideos].sort((a, b) =>
    direcao === 'asc' ? a.id - b.id : b.id - a.id
  );

  ordenados.forEach(v => listaTodos.appendChild(criarCardVideo(v, true)));
}

function mostrarSurpresa(idBox) {
  const box = document.getElementById(idBox);
  box.style.display = box.style.display === 'block' ? 'none' : 'block';
}

function criarCardVideo(video, mostrarPlayer = true) {
  const card = document.createElement('div');
  card.className = 'card';

  const midia = mostrarPlayer
    ? (video.videoUrl
        ? `<video class="video-player" controls preload="metadata" src="${video.videoUrl}"></video>`
        : `<div class="video-placeholder">▶️ ${video.titulo}</div>`)
    : '';

  const emblemaTexto = video.emblema || video.badge || '';

  card.innerHTML = `
    ${emblemaTexto ? `<span class="badge">${emblemaTexto}</span>` : ''}
    <h3>${video.titulo}</h3>
    <p>${video.descricao}</p>
    ${midia}
  `;
  return card;
}

async function carregarVideos() {
  try {
    const resp = await fetch('videos.json');
    if (!resp.ok) throw new Error('Erro HTTP ' + resp.status);
    listaVideos = await resp.json();

    ordenarTodos('desc');

    const listaRec = document.getElementById('lista-rec');
    listaRec.innerHTML = '';
    listaVideos
      .filter(v => v.recente)
      .sort((a, b) => b.id - a.id)
      .forEach(v => listaRec.appendChild(criarCardVideo(v, false)));

    const listaFav = document.getElementById('lista-fav');
    listaFav.innerHTML = '';
    listaVideos
      .filter(v => v.favorito)
      .sort((a, b) => b.id - a.id)
      .forEach(v => listaFav.appendChild(criarCardVideo(v, false)));
  } catch (erro) {
    console.error('Erro ao carregar videos.json:', erro);
    document.getElementById('lista-todos').innerHTML =
      `<div class="card"><p>Não foi possível carregar <strong>videos.json</strong>: ${erro.message}</p></div>`;
  }
}

async function carregarSurpresas() {
  try {
    const resp = await fetch('surpresas.json');
    if (!resp.ok) throw new Error('Erro HTTP ' + resp.status);
    const surpresas = await resp.json();
    const listaSurp = document.getElementById('lista-surp');
    listaSurp.innerHTML = '';

    surpresas.forEach(item => {
      const box = document.createElement('div');
      box.className = 'surp-box';
      const idSecreta = `surpresa-secreta-${item.id}`;

      const linkHtml = item.linkAcao
        ? `<br><a class="link-surpresa" href="${item.linkAcao}" target="_blank" rel="noopener">${item.textoLink || 'Abrir link'}</a>`
        : '';

      box.innerHTML = `
        <h3>${item.titulo}</h3>
        <p>${item.chamada}</p>
        <button class="btn-acao" onclick="mostrarSurpresa('${idSecreta}')">${item.textoBotao}</button>
        <div id="${idSecreta}" class="surpresa-secreta">
          <strong>Recado secreto:</strong> ${item.recadoSecreto}
          ${linkHtml}
        </div>
      `;
      listaSurp.appendChild(box);
    });
  } catch (erro) {
    console.error('Erro ao carregar surpresas.json:', erro);
    document.getElementById('lista-surp').innerHTML =
      `<div class="card"><p>Não foi possível carregar <strong>surpresas.json</strong>: ${erro.message}</p></div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  carregarVideos();
  carregarSurpresas();
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
let listaVideos = [];

function abrirAba(idPagina, botaoClicado) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(idPagina).classList.add('active');
  botaoClicado.classList.add('active');
}

function ordenarTodos(direcao) {
  const listaTodos = document.getElementById('lista-todos');
  listaTodos.innerHTML = '';

  const ordenados = [...listaVideos].sort((a, b) =>
    direcao === 'asc' ? a.id - b.id : b.id - a.id
  );

  ordenados.forEach(v => listaTodos.appendChild(criarCardVideo(v, true)));
}

function mostrarSurpresa(idBox) {
  const box = document.getElementById(idBox);
  box.style.display = box.style.display === 'block' ? 'none' : 'block';
}

function criarCardVideo(video, mostrarPlayer = true) {
  const card = document.createElement('div');
  card.className = 'card';

  const midia = mostrarPlayer
    ? (video.videoUrl
        ? `<video class="video-player" controls loop playsinline preload="metadata" src="${video.videoUrl}"></video>`
        : `<div class="video-placeholder">▶️ ${video.titulo}</div>`)
    : '';

  const emblemaTexto = video.emblema || video.badge || '';

  card.innerHTML = `
    ${emblemaTexto ? `<span class="badge">${emblemaTexto}</span>` : ''}
    <h3>${video.titulo}</h3>
    <p>${video.descricao}</p>
    ${midia}
  `;
  return card;
}

function configurarPlayExclusivo() {
  document.addEventListener('play', (evento) => {
    const videoAtual = evento.target;
    if (!videoAtual || videoAtual.tagName !== 'VIDEO') return;

    // Garante que o vídeo que recebeu play fique em loop sozinho
    videoAtual.loop = true;

    // A partir do play desse vídeo, para qualquer outro vídeo que esteja rodando
    document.querySelectorAll('video').forEach((outroVideo) => {
      if (outroVideo !== videoAtual && !outroVideo.paused) {
        outroVideo.pause();
        outroVideo.currentTime = 0;
      }
    });
  }, true);
}

async function carregarVideos() {
  try {
    const resp = await fetch('videos.json');
    if (!resp.ok) throw new Error('Erro HTTP ' + resp.status);
    listaVideos = await resp.json();

    ordenarTodos('desc');

    const listaRec = document.getElementById('lista-rec');
    listaRec.innerHTML = '';
    listaVideos
      .filter(v => v.recente)
      .sort((a, b) => b.id - a.id)
      .forEach(v => listaRec.appendChild(criarCardVideo(v, false)));

    const listaFav = document.getElementById('lista-fav');
    listaFav.innerHTML = '';
    listaVideos
      .filter(v => v.favorito)
      .sort((a, b) => b.id - a.id)
      .forEach(v => listaFav.appendChild(criarCardVideo(v, false)));
  } catch (erro) {
    console.error('Erro ao carregar videos.json:', erro);
    document.getElementById('lista-todos').innerHTML =
      `<div class="card"><p>Não foi possível carregar <strong>videos.json</strong>: ${erro.message}</p></div>`;
  }
}

async function carregarSurpresas() {
  try {
    const resp = await fetch('surpresas.json');
    if (!resp.ok) throw new Error('Erro HTTP ' + resp.status);
    const surpresas = await resp.json();
    const listaSurp = document.getElementById('lista-surp');
    listaSurp.innerHTML = '';

    surpresas.forEach(item => {
      const box = document.createElement('div');
      box.className = 'surp-box';
      const idSecreta = `surpresa-secreta-${item.id}`;

      const linkHtml = item.linkAcao
        ? `<br><a class="link-surpresa" href="${item.linkAcao}" target="_blank" rel="noopener">${item.textoLink || 'Abrir link'}</a>`
        : '';

      box.innerHTML = `
        <h3>${item.titulo}</h3>
        <p>${item.chamada}</p>
        <button class="btn-acao" onclick="mostrarSurpresa('${idSecreta}')">${item.textoBotao}</button>
        <div id="${idSecreta}" class="surpresa-secreta">
          <strong>Recado secreto:</strong> ${item.recadoSecreto}
          ${linkHtml}
        </div>
      `;
      listaSurp.appendChild(box);
    });
  } catch (erro) {
    console.error('Erro ao carregar surpresas.json:', erro);
    document.getElementById('lista-surp').innerHTML =
      `<div class="card"><p>Não foi possível carregar <strong>surpresas.json</strong>: ${erro.message}</p></div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  configurarPlayExclusivo();
  carregarVideos();
  carregarSurpresas();
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
