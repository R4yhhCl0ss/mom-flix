document.addEventListener("DOMContentLoaded", () => {
  // Elementos principais
  const heroTrigger = document.getElementById("hero-player-trigger");
  const heroThumb = document.getElementById("hero-thumb");
  const heroTitle = document.getElementById("hero-title");
  const heroMeta = document.getElementById("hero-meta");
  const episodesContainer = document.getElementById("episodes-container");
  const surprisesContainer = document.getElementById("surprises-container");
  const memoriesContainer = document.getElementById("memories-container");
  const totalChaptersEl = document.getElementById("total-chapters");

  // Modal & Player
  const videoModal = document.getElementById("video-modal");
  const closeModalBtn = document.getElementById("close-modal");
  const videoPlayer = document.getElementById("main-video-player");
  const modalChapter = document.getElementById("modal-chapter");
  const modalTitle = document.getElementById("modal-title");
  const modalDescription = document.getElementById("modal-description");
  const subtitleBox = document.getElementById("custom-subtitle-box");
  const toggleSubsBtn = document.getElementById("toggle-subs-btn");

  let currentVideo = null;
  let subtitlesEnabled = true;

  // 1. DESTAQUE PRINCIPAL = ÚLTIMO VÍDEO COLOCADO
  if (listaVideos && listaVideos.length > 0) {
    const ultimoVideo = listaVideos[listaVideos.length - 1];

    heroThumb.src = ultimoVideo.capa;
    heroTitle.textContent = `EM ALTA: ${ultimoVideo.titulo}`;
    heroMeta.textContent = `${ultimoVideo.capitulo} • ${ultimoVideo.duracao}`;

    heroTrigger.addEventListener("click", () => openVideoModal(ultimoVideo));
    totalChaptersEl.textContent = listaVideos.length;
  }

  // 2. LISTA DE VÍDEOS = ORDEM CRESCENTE (1 AO ÚLTIMO, DE CIMA PARA BAIXO)
  listaVideos.forEach((video, index) => {
    const card = document.createElement("article");
    card.className = "episode-card";

    card.innerHTML = `
      <div class="ep-thumb-box">
        <img src="${video.capa}" alt="${video.titulo}" />
        <div class="ep-play-mini">▶</div>
        <span class="ep-duration">${video.duracao}</span>
      </div>
      <div class="ep-details">
        <span class="ep-chapter">${video.capitulo}</span>
        <h3 class="ep-title">${video.titulo}</h3>
        <span class="ep-heart">${index % 2 === 0 ? "❤️" : "💚"}</span>
      </div>
    `;

    card.addEventListener("click", () => openVideoModal(video));
    episodesContainer.appendChild(card);

    // Preenche também a aba Memórias
    const memItem = document.createElement("div");
    memItem.className = "memory-item";
    memItem.innerHTML = `
      <img src="${video.capa}" alt="${video.titulo}" />
      <span>${video.capitulo}: ${video.titulo}</span>
    `;
    memoriesContainer.appendChild(memItem);
  });

  // 3. RENDERIZAR SURPRESAS
  listaSurpresas.forEach((item) => {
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

  // 4. SETINHAS DE SUBIR E DESCER A TELA
  const btnScrollUp = document.getElementById("btn-scroll-up");
  const btnScrollDown = document.getElementById("btn-scroll-down");
  const floatingDownBtn = document.getElementById("floating-down-btn");

  btnScrollUp.addEventListener("click", () => {
    window.scrollBy({ top: -320, behavior: "smooth" });
  });

  btnScrollDown.addEventListener("click", () => {
    window.scrollBy({ top: 320, behavior: "smooth" });
  });

  floatingDownBtn.addEventListener("click", () => {
    window.scrollBy({ top: 450, behavior: "smooth" });
  });

  // 5. ABRIR PLAYER E SINCRONIZAR LEGENDAS
  function openVideoModal(video) {
    currentVideo = video;
    modalChapter.textContent = video.capitulo;
    modalTitle.textContent = video.titulo;
    modalDescription.textContent = video.descricao;
    videoPlayer.src = video.videoUrl;
    subtitleBox.textContent = "";
    subtitleBox.classList.add("hidden");

    videoModal.classList.add("open");
    videoPlayer.play().catch(() => {});
  }

  videoPlayer.addEventListener("timeupdate", () => {
    if (!currentVideo || !currentVideo.legendas || !subtitlesEnabled) {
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
    videoPlayer.src = "";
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
  if (closeInstall) {
    closeInstall.addEventListener("click", () => {
      installBanner.classList.add("hidden");
    });
  }
});
