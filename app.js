function abrirAba(idPagina, botaoClicado) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(idPagina).classList.add('active');
  botaoClicado.classList.add('active');
}

function inverterOrdem(idLista) {
  const lista = document.getElementById(idLista);
  const itens = Array.from(lista.children);
  itens.reverse().forEach(item => lista.appendChild(item));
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
        ? `<video class="video-player" controls src="${video.videoUrl}"></video>`
        : `<div class="video-placeholder">▶ ${video.titulo}</div>`)
    : '';

  card.innerHTML = `
    <span class="badge">${video.badge}</span>
    <h3>${video.titulo}</h3>
    <p>${video.descricao}</p>
    ${midia}
  `;
  return card;
}

async function carregarVideos() {
  try {
    const resp = await fetch('videos.json');
    const videos = await resp.json();

    const listaTodos = document.getElementById('lista-todos');
    const listaRec = document.getElementById('lista-rec');
    const listaFav = document.getElementById('lista-fav');

    // TODOS (mais atual para o primeiro)
    [...videos].sort((a, b) => b.id - a.id).forEach(v => {
      listaTodos.appendChild(criarCardVideo(v, true));
    });

    // REC (últimos adicionados)
    videos.filter(v => v.recente).sort((a, b) => b.id - a.id).forEach(v => {
      listaRec.appendChild(criarCardVideo(v, false));
    });

    // FAV (favoritos do último para o primeiro)
    videos.filter(v => v.favorito).sort((a, b) => b.id - a.id).forEach(v => {
      listaFav.appendChild(criarCardVideo(v, false));
    });
  } catch (erro) {
    console.error('Erro ao carregar videos.json:', erro);
  }
}

async function carregarSurpresas() {
  try {
    const resp = await fetch('surpresas.json');
    const surpresas = await resp.json();
    const listaSurp = document.getElementById('lista-surp');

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
  }
}

document.addEventListener('DOMContentLoaded', () => {
  carregarVideos();
  carregarSurpresas();
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}


