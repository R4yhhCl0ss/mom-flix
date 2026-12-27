// Data de início do relacionamento: 22/09/2025 (AAAA, MÊS-1, DIA)
const DATA_INICIO = new Date(2025, 8, 22, 0, 0, 0);

// Lista de vídeos (troque pelos seus arquivos reais ou carregue do videos.json)
const VIDEOS = [
    { id: "v1", titulo: "Capítulo 01", descricao: "Nosso começo", arquivo: "01.mp4", recente: true },
    { id: "v2", titulo: "Capítulo 02", descricao: "Momentos especiais", arquivo: "02.mp4", recente: true },
    { id: "v3", titulo: "Capítulo 03", descricao: "Sempre juntos", arquivo: "03.mp4", recente: false }
];

// Surpresas do Easter Egg
const EASTER_EGGS = [
    { img: "SuporteOficial.png", texto: "Aviso oficial da Rayssa: você tem direito a um abraço bem apertado hoje. 💙💚" },
    { img: "capa.jpg", texto: "Nosso cantinho favorito continua crescendo. Te amo demais, Felipe! ♾️" },
    { img: "sinais.png", texto: "Se bater saudade de novo, o MOMOFLIX tá sempre aqui — e eu também. 😘" }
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

function calcularAnosMesesDias(inicio, fim) {
    if (fim <= inicio) return { anos: 0, meses: 0, dias: 0 };

    let anos = fim.getFullYear() - inicio.getFullYear();
    let meses = fim.getMonth() - inicio.getMonth();
    let dias = fim.getDate() - inicio.getDate();

    if (dias < 0) {
        const ultimoDiaMesAnterior = new Date(fim.getFullYear(), fim.getMonth(), 0).getDate();
        dias += ultimoDiaMesAnterior;
        meses -= 1;
    }

    if (meses < 0) {
        meses += 12;
        anos -= 1;
    }

    return {
        anos: Math.max(0, anos),
        meses: Math.max(0, meses),
        dias: Math.max(0, dias)
    };
}

function atualizarCronometro() {
    const el = document.getElementById("contador-tempo");
    if (!el) return;

    const { anos, meses, dias } = calcularAnosMesesDias(DATA_INICIO, new Date());

    el.innerHTML = `
        <div class="tempo-box"><strong>${anos}</strong><span>${anos === 1 ? "Ano" : "Anos"}</span></div>
        <div class="tempo-box"><strong>${meses}</strong><span>${meses === 1 ? "Mês" : "Meses"}</span></div>
        <div class="tempo-box"><strong>${dias}</strong><span>${dias === 1 ? "Dia" : "Dias"}</span></div>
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

function sortearEasterEgg() {
    const item = EASTER_EGGS[Math.floor(Math.random() * EASTER_EGGS.length)];
    const img = document.getElementById("imgEasterEgg");
    const texto = document.getElementById("textoEasterEgg");
    if (img) img.src = item.img;
    if (texto) texto.textContent = item.texto;
}

function abrirEasterEgg() {
    sortearEasterEgg();
    const modal = document.getElementById("modalEasterEgg");
    if (modal) modal.classList.add("aberto");
}

function fecharEasterEgg() {
    const modal = document.getElementById("modalEasterEgg");
    if (modal) modal.classList.remove("aberto");
}

function fecharEasterEggFora(event) {
    if (event.target.id === "modalEasterEgg") fecharEasterEgg();
}

renderizarVideos();
atualizarCronometro();
setInterval(atualizarCronometro, 60000);
