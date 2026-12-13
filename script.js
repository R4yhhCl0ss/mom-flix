document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".top-tab");
  const panels = document.querySelectorAll(".tab-panel");

  const imgPerfil = document.getElementById("img-perfil");
  const featuredTrigger = document.getElementById("featured-trigger");
  const featuredFrame = document.getElementById("featured-frame");
  const featuredBadge = document.getElementById("featured-badge");
  const featuredKicker = document.getElementById("featured-kicker");
  const featuredTitle = document.getElementById("featured-title");
  const featuredDesc = document.getElementById("featured-desc");

  const videosShowcase = document.getElementById("videos-showcase");
  const recentShowcase = document.getElementById("recent-showcase");
  const favoritesShowcase = document.getElementById("favorites-showcase");

  const modal = document.getElementById("player-modal");
  const closePlayerBtn = document.getElementById("close-player");
  const videoEl = document.getElementById("video-element");
  const modalBadge = document.getElementById("modal-badge");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalSheet = modal ? modal.querySelector(".modal-sheet") : null;

  const STORAGE_KEY = "momoflix_interacoes_v1";
  let videosCache = [];
  let activeVideo = null;

  const fallbackCapa =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0b3b36"/>
            <stop offset="100%" stop-color="#09263a"/>
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#g)"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#2ee59d" font-family="sans-serif" font-size="30" font-weight="bold">MOMOFLIX 💚💙</text>
      </svg>`
    );

  function aplicarCapaVideoSemQuebra(container, item, fallbackIndex = 0) {
    container.innerHTML = "";

    const vidCapa = document.createElement("video");
    vidCapa.src = item.src || "";
    vidCapa.muted = true;
    vidCapa.playsInline = true;
    vidCapa.preload = "metadata";
    vidCapa.controls = false;
    vidCapa.disablePictureInPicture = true;
    vidCapa.style.width = "100%";
    vidCapa.style.height = "100%";
    vidCapa.style.objectFit = "cover";
    vidCapa.style.display = "block";
    vidCapa.style.pointerEvents = "none";

    vidCapa.addEventListener(
      "loadedmetadata",
      () => {
        try {
          const dur = Number.isFinite(vidCapa.duration) && vidCapa.duration > 0 ? vidCapa.duration : 2;
          vidCapa.currentTime = Math.min(0.6, dur * 0.1);
        } catch {}
      },
      { once: true }
    );

    vidCapa.addEventListener(
      "seeked",
      () => {
        try {
          vidCapa.pause();
        } catch {}
      },
      { once: true }
    );

    container.appendChild(vidCapa);

    const imgOpcional = document.createElement("img");
    imgOpcional.alt = "";
    imgOpcional.style.position = "absolute";
    imgOpcional.style.inset = "0";
    imgOpcional.style.width = "100%";
    imgOpcional.style.height = "100%";
    imgOpcional.style.objectFit = "cover";
    imgOpcional.style.pointerEvents = "none";
    imgOpcional.style.display = "none";

    const fotoCandidata = item.capa || item.poster || item.thumb || `./cap-${item.id || fallbackIndex + 1}.jpg`;
    imgOpcional.onload = () => {
      imgOpcional.style.display = "block";
    };
    imgOpcional.onerror = () => {
      imgOpcional.remove();
    };
    imgOpcional.src = fotoCandidata;
    container.appendChild(imgOpcional);
  }

  function carregarEstadoSalvo() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function salvarEstado(estado) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch {}
  }

  function chaveVideo(item, idx) {
    return String(item.id ?? item.src ?? idx);
  }

  function estaCurtido(item, idx) {
    const estado = carregarEstadoSalvo();
    const key = chaveVideo(item, idx);
    if (estado[key] && typeof estado[key].curtido === "boolean") {
      return estado[key].curtido;
    }
    return Boolean(item.curtido);
  }

  function estaFavoritado(item, idx) {
    const estado = carregarEstadoSalvo();
    const key = chaveVideo(item, idx);
    if (estado[key] && typeof estado[key].favorito === "boolean") {
      return estado[key].favorito;
    }
    return Boolean(item.favorito);
  }

  function alternarCurtir(item, idx) {
    const estado = carregarEstadoSalvo();
    const key = chaveVideo(item, idx);
    const atual = estaCurtido(item, idx);
    estado[key] = { ...(estado[key] || {}), curtido: !atual };
    salvarEstado(estado);
    renderizarTudo();
  }

  function alternarFavorito(item, idx) {
    const estado = carregarEstadoSalvo();
    const key = chaveVideo(item, idx);
    const atual = estaFavoritado(item, idx);
    estado[key] = { ...(estado[key] || {}), favorito: !atual };
    salvarEstado(estado);
    renderizarTudo();
  }

  function criarBotoesAcao(item, idx) {
    const curtido = estaCurtido(item, idx);
    const favoritado = estaFavoritado(item, idx);

    const row = document.createElement("div");
    row.className = "card-actions";

    const btnCurtir = document.createElement("button");
    btnCurtir.type = "button";
    btnCurtir.className = `action-chip-btn ${curtido ? "liked" : ""}`;
    btnCurtir.innerHTML = `<span>${curtido ? "💙" : "🤍"}</span><span>${curtido ? "Curtido" : "Curtir"}</span>`;
    btnCurtir.addEventListener("click", (e) => {
      e.stopPropagation();
      alternarCurtir(item, idx);
    });

    const btnFav = document.createElement("button");
    btnFav.type = "button";
    btnFav.className = `action-chip-btn ${favoritado ? "favorited" : ""}`;
    btnFav.innerHTML = `<span>${favoritado ? "⭐" : "☆"}</span><span>${favoritado ? "Favorito" : "Favoritar"}</span>`;
    btnFav.addEventListener("click", (e) => {
      e.stopPropagation();
      alternarFavorito(item, idx);
    });

    row.appendChild(btnCurtir);
    row.appendChild(btnFav);
    return row;
  }

  function atualizarBotoesModal() {
    if (!modalSheet || !activeVideo) return;
    let modalActions = modalSheet.querySelector(".modal-actions-row");
    if (!modalActions) {
      modalActions = document.createElement("div");
      modalActions.className = "modal-actions-row";
      modalSheet.appendChild(modalActions);
    }
    const idx = videosCache.findIndex((v, i) => chaveVideo(v, i) === chaveVideo(activeVideo, i));
    modalActions.innerHTML = "";
    modalActions.appendChild(criarBotoesAcao(activeVideo, idx >= 0 ? idx : 0));
  }

  if (imgPerfil) {
    imgPerfil.onerror = () => {
      imgPerfil.onerror = null;
      imgPerfil.src = fallbackCapa;
    };
    imgPerfil.src = "./perfil.jpg";
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      tabs.forEach((t) => t.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      const painel = document.getElementById(targetId);
      if (painel) painel.classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  const upBtn = document.getElementById("scroll-up-btn");
  const downBtn = document.getElementById("scroll-down-btn");
  const floatBtn = document.getElementById("floating-down");

  if (upBtn) upBtn.addEventListener("click", () => window.scrollBy({ top: -320, behavior: "smooth" }));
  if (downBtn) downBtn.addEventListener("click", () => window.scrollBy({ top: 320, behavior: "smooth" }));
  if (floatBtn) floatBtn.addEventListener("click", () => window.scrollBy({ top: 420, behavior: "smooth" }));

  function openPlayer(item) {
    activeVideo = item;
    modalBadge.textContent = item.emblema || "Capítulo";
    modalTitle.textContent = item.titulo || "Sem título";
    modalDesc.textContent = item.descricao || "";

    atualizarBotoesModal();

    videoEl.removeAttribute("poster");
    videoEl.src = item.src || "";
    videoEl.load();
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    videoEl.play().catch(() => {});
  }

  if (closePlayerBtn) {
    closePlayerBtn.addEventListener("click", () => {
      videoEl.pause();
      videoEl.removeAttribute("src");
      videoEl.load();
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      activeVideo = null;
    });
  }

  function criarCardCapitulo(vid, idx) {
    const tile = document.createElement("article");
    tile.className = "chapter-tile";

    const thumbBox = document.createElement("div");
    thumbBox.className = "tile-thumb";
    aplicarCapaVideoSemQuebra(thumbBox, vid, idx);

    const playBadge = document.createElement("span");
    playBadge.className = "tile-play";
    playBadge.textContent = "▶";
    thumbBox.appendChild(playBadge);

    const bodyBox = document.createElement("div");
    bodyBox.className = "tile-body";
    bodyBox.innerHTML = `
      <div class="tile-top-line">
        <span class="tile-tag">${vid.emblema || `Capítulo ${String(idx + 1).padStart(2, "0")}`}</span>
        ${estaFavoritado(vid, idx) ? '<span class="tile-fav">⭐</span>' : ""}
      </div>
      <h3 class="tile-title">${vid.titulo || ""}</h3>
      <p class="tile-sub">${vid.descricao || ""}</p>
    `;

    bodyBox.appendChild(criarBotoesAcao(vid, idx));

    tile.appendChild(thumbBox);
    tile.appendChild(bodyBox);
    tile.addEventListener("click", () => openPlayer(vid));
    return tile;
  }

  function renderizarTudo() {
    if (!Array.isArray(videosCache) || videosCache.length === 0) return;

    const ultimoIndex = videosCache.length - 1;
    const ultimo = videosCache[ultimoIndex];

    if (featuredBadge) featuredBadge.textContent = ultimo.emblema || "Mais atual";
    if (featuredKicker) {
      featuredKicker.textContent = ultimo.recente ? "EM ALTA • MAIS ATUAL" : "EM ALTA • ÚLTIMO CAPÍTULO";
    }
    if (featuredTitle) featuredTitle.textContent = ultimo.titulo || "";
    if (featuredDesc) featuredDesc.textContent = ultimo.descricao || "";

    if (featuredFrame) {
      let bgHolder = featuredFrame.querySelector(".featured-bg-holder");
      if (!bgHolder) {
        bgHolder = document.createElement("div");
        bgHolder.className = "featured-bg-holder";
        bgHolder.style.position = "absolute";
        bgHolder.style.inset = "0";
        featuredFrame.insertBefore(bgHolder, featuredFrame.firstChild);
        aplicarCapaVideoSemQuebra(bgHolder, ultimo, ultimoIndex);
      }

      const antigoDestaqueAcoes = featuredFrame.querySelector(".featured-actions-overlay");
      if (antigoDestaqueAcoes) antigoDestaqueAcoes.remove();

      const overlayActions = criarBotoesAcao(ultimo, ultimoIndex);
      overlayActions.classList.add("featured-actions-overlay");
      overlayActions.style.position = "absolute";
      overlayActions.style.top = "12px";
      overlayActions.style.right = "12px";
      overlayActions.style.marginTop = "0";
      overlayActions.style.zIndex = "5";
      featuredFrame.appendChild(overlayActions);
    }

    if (featuredTrigger) {
      featuredTrigger.onclick = () => openPlayer(ultimo);
    }

    if (videosShowcase) videosShowcase.innerHTML = "";
    if (recentShowcase) recentShowcase.innerHTML = "";
    if (favoritesShowcase) favoritesShowcase.innerHTML = "";

    videosCache.forEach((vid, idx) => {
      if (videosShowcase) videosShowcase.appendChild(criarCardCapitulo(vid, idx));

      if (vid.recente && recentShowcase) {
        recentShowcase.appendChild(criarCardCapitulo(vid, idx));
      }

      if (estaFavoritado(vid, idx) && favoritesShowcase) {
        favoritesShowcase.appendChild(criarCardCapitulo(vid, idx));
      }
    });

    if (recentShowcase && recentShowcase.children.length === 0) {
      recentShowcase.appendChild(criarCardCapitulo(ultimo, ultimoIndex));
    }

    if (favoritesShowcase && favoritesShowcase.children.length === 0) {
      favoritesShowcase.innerHTML = `<p class="us-note">Nenhum capítulo favoritado ainda. Toque em <strong>Favoritar</strong> em qualquer vídeo!</p>`;
    }

    atualizarBotoesModal();
  }

  fetch("./videos.json")
    .then((res) => {
      if (!res.ok) throw new Error("Falha ao carregar videos.json");
      return res.json();
    })
    .then((videos) => {
      if (!Array.isArray(videos) || videos.length === 0) return;
      videosCache = videos;
      renderizarTudo();
    })
    .catch(() => {});
});
