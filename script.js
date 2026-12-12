let listaVideos = [];

const VIDEOS_PADRAO = [
  {
    id: 1,
    titulo: "✨Cada momento ao seu lado✨",
    emblema: "Capítulo 01",
    src: "01.mp4",
    citacao: "",
    descricao: "Um compilado de momentos que guardo com todo o amor do mundo. De qualquer jeito, em qualquer lugar: é sempre você.",
    data: "",
    recente: false,
    favorito: true
  },
  {
    id: 2,
    titulo: "Em cada clique: você📸❤️",
    emblema: "Capítulo 02",
    src: "02.mp4",
    citacao: "",
    descricao: "Cada foto guarda um pedacinho da nossa história, do nosso jeito e da nossa conexão. Entre olhares, sorrisos e dias simples, você continua sendo o meu lugar favorito no mundo.",
    data: "",
    recente: false,
    favorito: false
  },
  {
    id: 3,
    titulo: "Um grande plost twist do meu coração.🥹❤️",
    emblema: "Mais atual",
    src: "03.mp4",
    citacao: "",
    descricao: "Às vezes achamos que sabemos o que queremos, até que chega alguém que muda tudo sem pedir licença. Onde estavas toda a minha vida? Hoje não imagino os meus dias sem ti.",
    data: "",
    recente: true,
    favorito: true
  }
];

function abrirAba(idPagina, botaoClicado) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));

  const pagina = document.getElementById(idPagina);
  if (pagina) pagina.classList.add("active");
  if (botaoClicado) botaoClicado.classList.add("active");
}

function ordenarTodos(direcao) {
  const listaTodos = document.getElementById("lista-todos");
  if (!listaTodos) return;

  listaTodos.innerHTML = "";

  const ordenados = [...listaVideos].sort((a, b) =>
    direcao === "asc" ? Number(a.id) - Number(b.id) : Number(b.id) - Number(a.id)
  );

  ordenados.forEach((v) => listaTodos.appendChild(criarCardVideo(v, true)));
}

function rolarPagina(direcao) {
  if (direcao === "up") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (direcao === "down") {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  }
}

function mostrarSurpresa(idBox) {
  const box = document.getElementById(idBox);
  if (!box) return;
  box.style.display = box.style.display === "block" ? "none" : "block";
}

function criarCardVideo(video, mostrarPlayer = true) {
  const card = document.createElement("div");
  card.className = "card";

  const caminhoVideo = video.src || video.videoUrl || "";
  const midia = mostrarPlayer
    ? (caminhoVideo
        ? `<video class="video-player" controls loop playsinline preload="metadata" src="${caminhoVideo}"></video>`
        : `<div class="video-placeholder">▶️ ${video.titulo || "Vídeo"}</div>`)
    : "";

  const emblemaTexto = video.emblema || video.badge || "";
  const citacaoHtml = video.citacao ? `<p class="citacao"><em>"${video.citacao}"</em></p>` : "";
  const dataHtml = video.data ? `<p class="data-video"><small>${video.data}</small></p>` : "";

  card.innerHTML = `
    ${emblemaTexto ? `<span class="badge">${emblemaTexto}</span>` : ""}
    <h3>${video.titulo || ""}</h3>
    ${citacaoHtml}
    <p>${video.descricao || ""}</p>
    ${dataHtml}
    ${midia}
  `;
  return card;
}

function configurarPlayExclusivo() {
  document.addEventListener("play", (evento) => {
    const videoAtual = evento.target;
    if (!videoAtual || videoAtual.tagName !== "VIDEO") return;

    videoAtual.loop = true;

    document.querySelectorAll("video").forEach((outroVideo) => {
      if (outroVideo !== videoAtual && !outroVideo.paused) {
        outroVideo.pause();
        outroVideo.currentTime = 0;
      }
    });
  }, true);
}

function renderizarListasDeVideos() {
  ordenarTodos("asc");

  const listaRec = document.getElementById("lista-rec");
  if (listaRec) {
    listaRec.innerHTML = "";
    listaVideos
      .filter((v) => Boolean(v.recente))
      .sort((a, b) => Number(b.id) - Number(a.id))
      .forEach((v) => listaRec.appendChild(criarCardVideo(v, false)));
  }

  const listaFav = document.getElementById("lista-fav");
  if (listaFav) {
    listaFav.innerHTML = "";
    listaVideos
      .filter((v) => Boolean(v.favorito))
      .sort((a, b) => Number(b.id) - Number(a.id))
      .forEach((v) => listaFav.appendChild(criarCardVideo(v, false)));
  }
}

async function carregarVideos() {
  try {
    const resp = await fetch(`./videos.json?v=${Date.now()}`, { cache: "no-store" });
    if (!resp.ok) throw new Error("HTTP " + resp.status);

    const dados = await resp.json();
    listaVideos = Array.isArray(dados) && dados.length > 0 ? dados : VIDEOS_PADRAO;
  } catch (erro) {
    console.warn("Usando lista padrão:", erro);
    listaVideos = VIDEOS_PADRAO;
  }

  renderizarListasDeVideos();
}

async function carregarSurpresas() {
  const listaSurp = document.getElementById("lista-surp");
  if (!listaSurp) return;

  try {
    const resp = await fetch(`./surpresas.json?v=${Date.now()}`, { cache: "no-store" });
    if (!resp.ok) throw new Error("HTTP " + resp.status);

    const surpresas = await resp.json();
    listaSurp.innerHTML = "";

    (Array.isArray(surpresas) ? surpresas : []).forEach((item) => {
      const box = document.createElement("div");
      box.className = "surp-box";
      const idSecreta = `surpresa-secreta-${item.id}`;

      const linkHtml = item.linkAcao
        ? `<br><a class="link-surpresa" href="${item.linkAcao}" target="_blank" rel="noopener noreferrer">${item.textoLink || "Abrir link"}</a>`
        : "";

      box.innerHTML = `
        <h3>${item.titulo || ""}</h3>
        <p>${item.chamada || ""}</p>
        <button type="button" class="btn-acao" onclick="mostrarSurpresa('${idSecreta}')">${item.textoBotao || "Abrir"}</button>
        <div id="${idSecreta}" class="surpresa-secreta">
          <strong>Recado secreto:</strong> ${item.recadoSecreto || ""}
          ${linkHtml}
        </div>
      `;
      listaSurp.appendChild(box);
    });
  } catch (erro) {
    console.warn("Erro ao carregar surpresas.json:", erro);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  configurarPlayExclusivo();
  carregarVideos();
  carregarSurpresas();

  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
});
