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

  if (imgPerfil) {
    imgPerfil.onerror = () => {
      imgPerfil.onerror = null;
      imgPerfil.src = fallbackCapa;
    };
    imgPerfil.src = "./perfil.jpg";
  }

  function criarMidiaCapa(item, index) {
    const holder = document.createElement("div");
    holder.style.position = "relative";
    holder.style.width = "100%";
    holder.style.height = "100%";

    const img = document.createElement("img");
    img.alt = item.titulo || "Capa do vídeo";
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";
    img.style.display = "block";

    const candidato = item.capa || item.poster || item.thumb || `./cap-${item.id || index + 1}.jpg`;
    img.onerror = () => {
      img.onerror = null;
      img.src = fallbackCapa;
    };
    img.src = candidato;

    holder.appendChild(img);

    if (item.src) {
      const vid = document.createElement("video");
      vid.src = item.src;
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = "metadata";
      vid.controls = false;
      vid.disablePictureInPicture = true;
      vid.style.position = "absolute";
      vid.style.inset = "0";
      vid.style.width = "100%";
      vid.style.height = "100%";
      vid.style.objectFit = "cover";
      vid.style.pointerEvents = "none";
      vid.style.opacity = "0";
      vid.style.transition = "opacity 0.2s ease";

      const mostrarFrame = () => {
        vid.style.opacity = "1";
      };

      vid.addEventListener(
        "loadedmetadata",
        () => {
          try {
            const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 2;
            vid.currentTime = Math.min(0.6, dur * 0.1);
          } catch {
            mostrarFrame();
          }
        },
        { once: true }
      );

      vid.addEventListener("seeked", mostrarFrame, { once: true });
      vid.addEventListener("loadeddata", mostrarFrame, { once: true });

      holder.appendChild(vid);
    }

    return holder;
  }

  // Troca de abas no topo
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      tabs.forEach((t) => t.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(targetId).classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // Setinhas subir / descer
  const upBtn = document.getElementById("scroll-up-btn");
  const downBtn = document.getElementById("scroll-down-btn");
  const floatBtn = document.getElementById("floating-down");

  if (upBtn) upBtn.addEventListener("click", () => window.scrollBy({ top: -320, behavior: "smooth" }));
  if (downBtn) downBtn.addEventListener("click", () => window.scrollBy({ top: 320, behavior: "smooth" }));
  if (floatBtn) floatBtn.addEventListener("click", () => window.scrollBy({ top: 420, behavior: "smooth" }));

  // Player sem legenda
  function openPlayer(item) {
    modalBadge.textContent = item.emblema || "Capítulo";
    modalTitle.textContent = item.titulo || "Sem título";
    modalDesc.textContent = item.descricao || "";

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
    });
  }

  function criarCardCapitulo(vid, idx) {
    const tile = document.createElement("article");
    tile.className = "chapter-tile";

    const thumbBox = document.createElement("div");
    thumbBox.className = "tile-thumb";
    thumbBox.appendChild(criarMidiaCapa(vid, idx));

    const playBadge = document.createElement("span");
    playBadge.className = "tile-play";
    playBadge.textContent = "▶";
    thumbBox.appendChild(playBadge);

    const bodyBox = document.createElement("div");
    bodyBox.className = "tile-body";
    bodyBox.innerHTML = `
      <div class="tile-top-line">
        <span class="tile-tag">${vid.emblema || `Capítulo ${String(idx + 1).padStart(2, "0")}`}</span>
        ${vid.favorito ? '<span class="tile-fav">💚</span>' : ""}
      </div>
      <h3 class="tile-title">${vid.titulo || ""}</h3>
      <p class="tile-sub">${vid.descricao || ""}</p>
    `;

    tile.appendChild(thumbBox);
    tile.appendChild(bodyBox);
    tile.addEventListener("click", () => openPlayer(vid));
    return tile;
  }

  // Carrega videos.json: lista do 1 ao último, e destaque maior = último colocado
  fetch("./videos.json")
    .then((res) => {
      if (!res.ok) throw new Error("Falha ao carregar videos.json");
      return res.json();
    })
    .then((videos) => {
      if (!Array.isArray(videos) || videos.length === 0) return;

      const ultimoIndex = videos.length - 1;
      const ultimo = videos[ultimoIndex];

      if (featuredBadge) featuredBadge.textContent = ultimo.emblema || "Mais atual";
      if (featuredKicker) {
        featuredKicker.textContent = ultimo.recente ? "EM ALTA • MAIS ATUAL" : "EM ALTA • ÚLTIMO CAPÍTULO";
      }
      if (featuredTitle) featuredTitle.textContent = ultimo.titulo || "";
      if (featuredDesc) featuredDesc.textContent = ultimo.descricao || "";

      if (featuredFrame) {
        const antigoBg = featuredFrame.querySelector(".featured-bg-holder");
        if (antigoBg) antigoBg.remove();

        const bgHolder = criarMidiaCapa(ultimo, ultimoIndex);
        bgHolder.className = "featured-bg-holder";
        bgHolder.style.position = "absolute";
        bgHolder.style.inset = "0";
        featuredFrame.insertBefore(bgHolder, featuredFrame.firstChild);
      }

      if (featuredTrigger) {
        featuredTrigger.onclick = () => openPlayer(ultimo);
      }

      if (videosShowcase) videosShowcase.innerHTML = "";
      if (recentShowcase) recentShowcase.innerHTML = "";
      if (favoritesShowcase) favoritesShowcase.innerHTML = "";

      videos.forEach((vid, idx) => {
        if (videosShowcase) videosShowcase.appendChild(criarCardCapitulo(vid, idx));

        if (vid.recente && recentShowcase) {
          recentShowcase.appendChild(criarCardCapitulo(vid, idx));
        }

        if (vid.favorito && favoritesShowcase) {
          favoritesShowcase.appendChild(criarCardCapitulo(vid, idx));
        }
      });

      if (recentShowcase && recentShowcase.children.length === 0) {
        recentShowcase.appendChild(criarCardCapitulo(ultimo, ultimoIndex));
      }
    })
    .catch(() => {});
});
