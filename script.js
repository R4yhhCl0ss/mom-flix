// Data de início do relacionamento: 22/09/2025 (AAAA, MÊS-1, DIA)
const DATA_INICIO = new Date(2025, 8, 22, 0, 0, 0);

// Lista padrão de vídeos (01.mp4 a 17.mp4); tenta carregar videos.json se existir
let VIDEOS = Array.from({ length: 17 }, (_, i) => {
    const num = String(i + 1).padStart(2, "0");
    return {
        id: `v${num}`,
        titulo: `Capítulo ${num}`,
        descricao: i < 2 ? "Últimos adicionados" : "Momentos especiais",
        arquivo: `${num}.mp4`,
        recente: i >= 14
    };
});

// Surpresas do Easter Egg (fallback com os arquivos do repo; tenta carregar surprises.json se existir)
let EASTER_EGGS = [
    { img: "Egg01.jpg", texto: "Aviso oficial da Rayssa: você tem direito a um abraço bem apertado hoje. 💙💚" },
    { img: "Egg02.jpg", texto: "Nosso cantinho favorito continua crescendo. Te amo demais, Felipe! ♾️" },
    { img: "Egg03.jpg", texto: "Se bater saudade de novo, o MOMOFLIX tá sempre aqui — e eu também. 😘" },
    { img: "Egg04.jpg", texto: "Um lembrete rápido: você é o meu lugar favorito no mundo. 💚" },
    { img: "Egg05.jpg", texto: "Qualquer hora é boa pra gente rever nossas histórias. 💙" }
];

let favoritos = JSON.parse(localStorage.getItem("momoflix_favoritos") || "[]");
let videoAtivo = null;
let bloqueioEventoVideo = false;

function pausarTodosExceto(videoAtual) {
    bloqueioEventoVideo = true;
    document.querySelectorAll("video").forEach(v => {
        if (v !== videoAtual && !v.paused) {
            v.pause();
        }
    });
    bloqueioEventoVideo = false;
}

function configurarVideos() {
    document.querySelectorAll("video").forEach(video => {
        video.loop = true;
        video.setAttribute("loop", "");
        video.playsInline = true;
        video.setAttribute("playsinline", "");

        if (video.dataset.momoPlayerReady === "1") return;
        video.dataset.momoPlayerReady = "1";

        video.addEventListener("play", () => {
            if (bloqueioEventoVideo) return;
            pausarTodosExceto(video);
            videoAtivo = video;
        });

        video.addEventListener("pause", () => {
            if (bloqueioEventoVideo) return;
            if (videoAtivo === video && video.paused) {
                videoAtivo = null;
            }
        });

        // Garantia extra de looping infinito em WebViews/tablets
        video.addEventListener("ended", () => {
            video.currentTime = 0;
            video.play().catch(() => {});
        });
    });
}

function mudarAba(nomeAba, botao) {
    pausarTodosExceto(null);
    videoAtivo = null;

    document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));
    document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));

    const alvo = document.getElementById(`aba-${nomeAba}`);
    if (alvo) alvo.classList.add("active");
    if (botao) botao.classList.add("active");

    if (nomeAba === "recentes") renderizarRecentes();
    if (nomeAba === "favoritos") renderizarFavoritos();
}

function criarCardVideo(video, idx = 0) {
    const id = video.id || `v${idx + 1}`;
    const arquivo = video.arquivo || video.url || video.src || `${String(idx + 1).padStart(2, "0")}.mp4`;
    const titulo = video.titulo || video.title || `Capítulo ${String(idx + 1).padStart(2, "0")}`;
    const descricao = video.descricao || video.description || "Momentos especiais";
    const isFav = favoritos.includes(id);

    const card = document.createElement("div");
    card.className = "video-card";
    card.innerHTML = `
        <video src="${arquivo}" controls preload="metadata" loop playsinline></video>
        <div class="video-info">
            <div>
                <h3>${titulo}</h3>
                <p>${descricao}</p>
            </div>
            <button class="btn-fav ${isFav ? "ativo" : ""}" onclick="toggleFavorito('${id}')">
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
    lista.forEach((v, i) => container.appendChild(criarCardVideo(v, i)));
    configurarVideos();
}

function renderizarRecentes() {
    const container = document.getElementById("recent-container");
    const recentes = VIDEOS.filter(v => v.recente);
    const lista = recentes.length ? recentes : VIDEOS.slice(-3).reverse();
    container.innerHTML = "";
    if (!lista.length) {
        container.innerHTML = `<p class="vazio-msg">Nenhum vídeo recente ainda.</p>`;
        return;
    }
    lista.forEach((v, i) => container.appendChild(criarCardVideo(v, i)));
    configurarVideos();
}

function renderizarFavoritos() {
    const container = document.getElementById("favoritos-container");
    const favs = VIDEOS.filter((v, i) => favoritos.includes(v.id || `v${i + 1}`));
    container.innerHTML = "";
    if (!favs.length) {
        container.innerHTML = `<p class="vazio-msg">Você ainda não favoritou nenhum vídeo.</p>`;
        return;
    }
    favs.forEach((v, i) => container.appendChild(criarCardVideo(v, i)));
    configurarVideos();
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
        (v.titulo || "").toLowerCase().includes(termo) ||
        (v.descricao || "").toLowerCase().includes(termo)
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
    if (img) img.src = item.img || item.imagem || "Egg01.jpg";
    if (texto) texto.textContent = item.texto || item.mensagem || "Surpresa!";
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

async function carregarJSONsOpcionais() {
    try {
        const resVideos = await fetch("videos.json", { cache: "no-store" });
        if (resVideos.ok) {
            const dados = await resVideos.json();
            if (Array.isArray(dados) && dados.length) {
                VIDEOS = dados;
                renderizarVideos();
            }
        }
    } catch (_) {}

    try {
        const resEgg = await fetch("surprises.json", { cache: "no-store" });
        if (resEgg.ok) {
            const dados = await resEgg.json();
            if (Array.isArray(dados) && dados.length) {
                EASTER_EGGS = dados;
            }
        }
    } catch (_) {}
}

renderizarVideos();
atualizarCronometro();
setInterval(atualizarCronometro, 60000);
carregarJSONsOpcionais();
