document.addEventListener("DOMContentLoaded", () => {
  const heroTrigger = document.getElementById("hero-player-trigger");
  const heroThumb = document.getElementById("hero-thumb");
  const heroTitle = document.getElementById("hero-title");
  const heroMeta = document.getElementById("hero-meta");
  const profileImg = document.getElementById("profile-img");
  const episodesContainer = document.getElementById("episodes-container");
  const surprisesContainer = document.getElementById("surprises-container");
  const memoriesContainer = document.getElementById("memories-container");
  const totalChaptersEl = document.getElementById("total-chapters");

  const videoModal = document.getElementById("video-modal");
  const closeModalBtn = document.getElementById("close-modal");
  const videoPlayer = document.getElementById("main-video-player");
  const modalChapter = document.getElementById("modal-chapter");
  const modalTitle = document.getElementById("modal-title");
  const modalDescription = document.getElementById("modal-description");
  const subtitleBox = document.getElementById("custom-subtitle-box");
  const toggleSubsBtn = document.getElementById("toggle-subs-btn");

  const videos = Array.isArray(window.listaVideos) ? window.listaVideos : [];
  const surpresas = Array.isArray(window.listaSurpresas) ? window.listaSurpresas : [];

  // Garante que o modal começa fechado
  videoModal.classList.remove("open");

  let currentVideo = null;
  let subtitlesEnabled = true;

  // Imagem de reserva em SVG caso uma foto externa não carregue
  const fallbackImg =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
        <rect width="600" height="360" fill="#0d2336"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#2ee59d" font-family="sans-serif" font-size="24">MOMOFLIX 💚💙</text>
      </svg>`
    );

  function aplicarImagemSegura(imgEl, url) {
    imgEl.onerror = () => {
      imgEl.onerror = null;
      imgEl.src = fallbackImg;
    };
    imgEl.src = url || fallbackImg;
  }

  // 1. DESTAQUE PRINCIPAL = ÚLTIMO VÍDEO COLOCADO
  if (videos.length > 0) {
    const ultimoVideo = videos[videos.length - 1];
    aplicarImagemSegura(profileImg, ultimoVideo.capa);
    aplicarImagemSegura(heroThumb, ultimoVideo.capa);
    heroTitle.textContent = `EM ALTA: ${ultimoVideo.titulo}`;
    heroMeta.textContent = `${ultimoVideo.capitulo} • ${ultimoVideo.duracao}`;
    totalChaptersEl.textContent = videos.length;

    heroTrigger.addEventListener("click", () => openVideoModal(ultimoVideo));
  } else {
    aplicarImagemSegura(profileImg, fallbackImg);
    aplicarImagemSegura(heroThumb, fallbackImg);
    heroTitle.textContent = "EM ALTA: Sem vídeos ainda";
    heroMeta.textContent = "Adicione itens no videos.js";
  }

  // 2. LISTA DE VÍDEOS = ORDEM CRESCENTE (1 AO ÚLTIMO, DE CIMA PARA BAIXO)
  episodesContainer.innerHTML = "";
  memoriesContainer.innerHTML = "";

  videos.forEach((video, index) => {
    const card = document.createElement("article");
    card.className = "episode-card";

    card.innerHTML = `
      <div class="ep-thumb-box">
        <img alt="${video.titulo}" />
        <div class="ep-play-mini">▶</div>
        <span class="ep-duration">${video.duracao || "00:00"}</span>
      </div>
      <div class="ep-details">
        <span class="ep-chapter">${video.capitulo}</span>
        <h3 class="ep-title">${video.titulo}</h3>
        <span class="ep-heart">${index % 2 === 0 ? "❤️" : "💚"}</span>
      </div>
    `;

    aplicarImagemSegura(card.querySelector("img"), video.capa);
    card.addEventListener("click", () => openVideoModal(video));
    episodesContainer.appendChild(card);

    const memItem = document.createElement("div");
    memItem.className = "memory-item";
    memItem.innerHTML = `
      <img alt="${video.titulo}" />
      <span>${video.capitulo}: ${video.titulo}</span>
    `;
    aplicarImagemSegura(memItem.querySelector("img"), video.capa);
    memoriesContainer.appendChild(memItem);
  });

  // 3. RENDERIZAR SURPRESAS
  surprisesContainer.innerHTML = "";
  surpresas.forEach((item) => {
    const card = document.createElement("div");
    card.className = "surprise-card";
    card.innerHTML = `
      <div class="surprise-header">
        <span>${item.titulo}</span>
        <span>🔓</span>
      </div>
      <div class="surprise-body">
        ${item.mensagem}
      </div>
    `;
    card.addEventListener("click", () => {
      card.classList.toggle("opened");
    });
    surprisesContainer.appendChild(card);
  });

  // 4. SETINHAS DE SUBIR E DESCER O ECRÃ
  document.getElementById("btn-scroll-up").addEventListener("click", () => {
    window.scrollBy({ top: -320, behavior: "smooth" });
  });

  document.getElementById("btn-scroll-down").addEventListener("click", () => {
    window.scrollBy({ top: 320, behavior: "smooth" });
  });

  document.getElementById("floating-down-btn").addEventListener("click", () => {
    window.scrollBy({ top: 450, behavior: "smooth" });
  });

  // 5. ABRIR PLAYER E SINCRONIZAR LEGENDAS
  function openVideoModal(video) {
    currentVideo = video;
    modalChapter.textContent = video.capitulo;
    modalTitle.textContent = video.titulo;
    modalDescription.textContent = video.descricao || "";
    subtitleBox.textContent = "";
    subtitleBox.classList.add("hidden");

    if (video.videoUrl) {
      videoPlayer.src = video.videoUrl;
      videoPlayer.load();
      videoPlayer.play().catch(() => {});
    }

    videoModal.classList.add("open");
  }

  videoPlayer.addEventListener("timeupdate", () => {
    if (!currentVideo || !Array.isArray(currentVideo.legendas) || !subtitlesEnabled) {
      subtitleBox.classList.add("hidden");
      return;
    }

    const tempoAtual = videoPlayer.currentTime;
    const legendaAtual = currentVideo.legendas.find(
      (leg) => tempoAtual >= leg.inicio && tempoAtual <= leg.fim
    );

    if (legendaAtual) {
      subtitleBox.textContent = legendaAtual.texto;
      subtitleBox.classList.remove("hidden");
    } else {
      subtitleBox.classList.add("hidden");
    }
  });

  toggleSubsBtn.addEventListener("click", () => {
    subtitlesEnabled = !subtitlesEnabled;
    toggleSubsBtn.textContent = subtitlesEnabled ? "CC Legendas: ON" : "CC Legendas: OFF";
    toggleSubsBtn.classList.toggle("active", subtitlesEnabled);
    if (!subtitlesEnabled) {
      subtitleBox.classList.add("hidden");
    }
  });

  closeModalBtn.addEventListener("click", () => {
    videoPlayer.pause();
    videoPlayer.removeAttribute("src");
    videoPlayer.load();
    videoModal.classList.remove("open");
  });

  // 6. NAVEGAÇÃO ENTRE ABAS INFERIORES
  const navItems = document.querySelectorAll(".nav-item");
  const tabContents = document.querySelectorAll(".tab-content");

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");

      navItems.forEach((item) => item.classList.remove("active"));
      tabContents.forEach((tab) => tab.classList.remove("active"));

      btn.classList.add("active");
      document.getElementById(targetId).classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // Fechar banner "Instalar MOMOFLIX"
  const installBanner = document.getElementById("install-banner");
  const closeInstall = document.getElementById("close-install");
  if (closeInstall && installBanner) {
    closeInstall.addEventListener("click", () => {
      installBanner.classList.add("hidden");
    });
  }
});
