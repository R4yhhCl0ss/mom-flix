// Ajuste a data de início do relacionamento (AAAA, MÊS-1, DIA)
const DATA_INICIO = new Date(2025, 0, 1, 0, 0, 0);

// Lista de vídeos (troque pelos seus arquivos reais ou carregue do videos.json)
const VIDEOS = [
    { id: "v1", titulo: "Capítulo 01", descricao: "Nosso começo", arquivo: "01.mp4", recente: true },
    { id: "v2", titulo: "Capítulo 02", descricao: "Momentos especiais", arquivo: "02.mp4", recente: true },
    { id: "v3", titulo: "Capítulo 03", descricao: "Sempre juntos", arquivo: "03.mp4", recente: false }
];

let favoritos = JSON.parse(localStorage.getItem("momoflix_favoritos") || "[]");

function mudarAba(nomeAba, botao) {
    document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));
    document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));

    const alvo = document.getElementById(`aba-${nomeAba}`);
    if (alvo) alvo.classList.add("active");
    if (botao) botao.classList.add("active");

    if (nomeAba === "recentes") renderizarRecentes();
    if (nomeAba === "favoritos") renderizarFavoritos();
}

function criarCardVideo(video) {
    const isFav = favoritos.includes(video.id);
    const card = document.createElement("div");
    card.className = "video-card";
    card.innerHTML = `
        <video src="${video.arquivo}" controls preload="metadata"></video>
        <div class="video-info">
            <div>
                <h3>${video.titulo}</h3>
                <p>${video.descricao}</p>
            </div>
            <button class="btn-fav ${isFav ? "ativo" : ""}" onclick="toggleFavorito('${video.id}')">
                ${isFav ? "❤️" : "🤍"}
            </button>
        </div>
    `;
    return card;
}

function renderizarVideos(lista = VIDEOS) {
    const container = document.getElementById("feed-container");
    container.innerHTML = "";
    if (!lista.length) {
        container.innerHTML = `<p class="vazio-msg">Nenhum momento encontrado.</p>`;
        return;
    }
    lista.forEach(v => container.appendChild(criarCardVideo(v)));
}

function renderizarRecentes() {
    const container = document.getElementById("recent-container");
    const recentes = VIDEOS.filter(v => v.recente);
    container.innerHTML = "";
    if (!recentes.length) {
        container.innerHTML = `<p class="vazio-msg">Nenhum vídeo recente ainda.</p>`;
        return;
    }
    recentes.forEach(v => container.appendChild(criarCardVideo(v)));
}

function renderizarFavoritos() {
    const container = document.getElementById("favoritos-container");
    const favs = VIDEOS.filter(v => favoritos.includes(v.id));
    container.innerHTML = "";
    if (!favs.length) {
        container.innerHTML = `<p class="vazio-msg">Você ainda não favoritou nenhum vídeo.</p>`;
        return;
    }
    favs.forEach(v => container.appendChild(criarCardVideo(v)));
}

function toggleFavorito(id) {
    if (favoritos.includes(id)) {
        favoritos = favoritos.filter(item => item !== id);
    } else {
        favoritos.push(id);
    }
    localStorage.setItem("momoflix_favoritos", JSON.stringify(favoritos));

    const termo = document.getElementById("inputBusca")?.value || "";
    filtrarVideos(termo);
    renderizarRecentes();
    renderizarFavoritos();
}

function filtrarVideos(valorForcado) {
    const input = document.getElementById("inputBusca");
    const termo = (valorForcado ?? input?.value ?? "").toLowerCase().trim();
    const filtrados = VIDEOS.filter(v =>
        v.titulo.toLowerCase().includes(termo) ||
        v.descricao.toLowerCase().includes(termo)
    );
    renderizarVideos(filtrados);
}

function verificarEnter(event) {
    if (event.key === "Enter") filtrarVideos();
}

function atualizarCronometro() {
    const el = document.getElementById("contador-tempo");
    if (!el) return;

    const agora = new Date();
    const diff = Math.max(0, agora - DATA_INICIO);

    const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutos = Math.floor((diff / (1000 * 60)) % 60);
    const segundos = Math.floor((diff / 1000) % 60);

    el.innerHTML = `
        <div class="tempo-box"><strong>${dias}</strong><span>Dias</span></div>
        <div class="tempo-box"><strong>${horas}</strong><span>Horas</span></div>
        <div class="tempo-box"><strong>${minutos}</strong><span>Min</span></div>
        <div class="tempo-box"><strong>${segundos}</strong><span>Seg</span></div>
    `;
}

function voltarAoTopo() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function irAoFim() {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}

function abrirFotoGrande(src) {
    const modal = document.getElementById("modalFoto");
    const img = document.getElementById("imgModal");
    if (!modal || !img) return;
    img.src = src;
    modal.classList.add("aberto");
}

function fecharFotoGrande() {
    const modal = document.getElementById("modalFoto");
    if (modal) modal.classList.remove("aberto");
}

renderizarVideos();
atualizarCronometro();
setInterval(atualizarCronometro, 1000);
