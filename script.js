document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".top-tab");
  const panels = document.querySelectorAll(".tab-panel");

  const featuredTrigger = document.getElementById("featured-trigger");
  const featuredPoster = document.getElementById("featured-poster");
  const featuredBadge = document.getElementById("featured-badge");
  const featuredKicker = document.getElementById("featured-kicker");
  const featuredTitle = document.getElementById("featured-title");
  const featuredDesc = document.getElementById("featured-desc");

  const videosShowcase = document.getElementById("videos-showcase");
  const surprisesShowcase = document.getElementById("surprises-showcase");
  const memoriesShowcase = document.getElementById("memories-showcase");
  const usCount = document.getElementById("us-count");

  const modal = document.getElementById("player-modal");
  const closePlayerBtn = document.getElementById("close-player");
  const videoEl = document.getElementById("video-element");
  const modalBadge = document.getElementById("modal-badge");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const subtitleBanner = document.getElementById("subtitle-banner");
  const toggleSubBtn = document.getElementById("toggle-subtitle");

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

  function setSafeImage(img, primarySrc, secondarySrc) {
    img.onerror = () => {
      if (secondarySrc && img.dataset.triedSecondary !== "1") {
        img.dataset.triedSecondary = "1";
        img.src = secondarySrc;
      } else {
        img.onerror = null;
        img.src = fallbackCapa;
      }
    };
    img.src = primarySrc;
  }

  function capaDoCapitulo(item, index) {
    return item.capa || `./cap-${item.id || index + 1}.jpg`;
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
  document.getElementById("scroll-up-btn").addEventListener("click", () => {
    window.scrollBy({ top: -320, behavior: "smooth" });
  });
  document.getElementById("scroll-down-btn").addEventListener("click", () => {
    window.scrollBy({ top: 320, behavior: "smooth" });
  });
  document.getElementById("floating-down").addEventListener("click", () => {
    window.scrollBy({ top: 420, behavior: "smooth" });
  });

  // Player e legenda (usa citacao ou descricao do videos.json)
  let activeVideo = null;
  let ccEnabled = true;

  function openPlayer(item) {
    activeVideo = item;
    modalBadge.textContent = item.emblema || "Capítulo";
    modalTitle.textContent = item.titulo || "Sem título";
    modalDesc.textContent = item.descricao || "";

    const legendaTexto = (item.citacao && item.citacao.trim()) || item.descricao || "";
    if (ccEnabled && legendaTexto) {
      subtitleBanner.textContent = legendaTexto;
      subtitleBanner.classList.remove("hidden");
    } else {
      subtitleBanner.textContent = "";
      subtitleBanner.classList.add("hidden");
    }

    videoEl.src = item.src || "";
    videoEl.load();
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    videoEl.play().catch(() => {});
  }

  toggleSubBtn.addEventListener("click", () => {
    ccEnabled = !ccEnabled;
    toggleSubBtn.textContent = ccEnabled ? "CC Legenda: ON" : "CC Legenda: OFF";
    toggleSubBtn.classList.toggle("active", ccEnabled);
    if (!activeVideo) return;
    const legendaTexto = (activeVideo.citacao && activeVideo.citacao.trim()) || activeVideo.descricao || "";
    if (ccEnabled && legendaTexto) {
      subtitleBanner.textContent = legendaTexto;
      subtitleBanner.classList.remove("hidden");
    } else {
      subtitleBanner.classList.add("hidden");
    }
  });

  closePlayerBtn.addEventListener("click", () => {
    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.load();
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    activeVideo = null;
  });

  // Carrega videos.json mantendo a ordem do 1 ao último, e colocando o ÚLTIMO no destaque maior
  fetch("./videos.json")
    .then((res) => (res.ok ? res.json() : []))
    .then((videos) => {
      if (!Array.isArray(videos) || videos.length === 0) return;

      if (usCount) usCount.textContent = String(videos.length);

      const ultimo = videos[videos.length - 1];
      featuredBadge.textContent = ultimo.emblema || "Último colocado";
      featuredKicker.textContent = ultimo.recente ? "EM ALTA • MAIS ATUAL" : "EM ALTA • ÚLTIMO CAPÍTULO";
      featuredTitle.textContent = ultimo.titulo || "";
      featuredDesc.textContent = ultimo.descricao || "";
      setSafeImage(featuredPoster, capaDoCapitulo(ultimo, videos.length - 1), "./capa-destaque.jpg");
      featuredTrigger.addEventListener("click", () => openPlayer(ultimo));

      videosShowcase.innerHTML = "";
      memoriesShowcase.innerHTML = "";

      videos.forEach((vid, idx) => {
        const tile = document.createElement("article");
        tile.className = "chapter-tile";
        tile.innerHTML = `
          <div class="tile-thumb">
            <img alt="${vid.titulo || ""}" />
            <span class="tile-play">▶</span>
          </div>
          <div class="tile-body">
            <div class="tile-top-line">
              <span class="tile-tag">${vid.emblema || `Capítulo ${String(idx + 1).padStart(2, "0")}`}</span>
              ${vid.favorito ? '<span class="tile-fav">💚</span>' : ""}
            </div>
            <h3 class="tile-title">${vid.titulo || ""}</h3>
            <p class="tile-sub">${vid.descricao || ""}</p>
          </div>
        `;
        setSafeImage(tile.querySelector("img"), capaDoCapitulo(vid, idx), "./capa-destaque.jpg");
        tile.addEventListener("click", () => openPlayer(vid));
        videosShowcase.appendChild(tile);

        const mem = document.createElement("article");
        mem.className = "memory-card";
        const textoMemoria = (vid.citacao && vid.citacao.trim()) || vid.descricao || "";
        mem.innerHTML = `
          <span class="m-badge">${vid.emblema || ""}</span>
          <h3>${vid.titulo || ""}</h3>
          <p>${textoMemoria}</p>
        `;
        memoriesShowcase.appendChild(mem);
      });
    })
    .catch(() => {});

  // Carrega surpresas.json
  fetch("./surpresas.json")
    .then((res) => (res.ok ? res.json() : []))
    .then((surpresas) => {
      if (!Array.isArray(surpresas) || surpresas.length === 0) return;
      surprisesShowcase.innerHTML = "";

      surpresas.forEach((item) => {
        const box = document.createElement("article");
        box.className = "surprise-box";
        const linkHtml = item.linkAcao
          ? `<a class="s-link" href="${item.linkAcao}" target="_blank" rel="noopener noreferrer">${item.textoLink || "Abrir link"}</a>`
          : "";
        box.innerHTML = `
          <h3>${item.titulo || ""}</h3>
          <p class="s-call">${item.chamada || ""}</p>
          <button type="button" class="s-btn">${item.textoBotao || "Abrir Surpresa"}</button>
          <div class="s-secret">
            <div>${item.recadoSecreto || ""}</div>
            ${linkHtml}
          </div>
        `;
        box.querySelector(".s-btn").addEventListener("click", () => {
          box.classList.toggle("open");
        });
        surprisesShowcase.appendChild(box);
      });
    })
    .catch(() => {});
});
