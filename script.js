document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".top-tab");
  const panels = document.querySelectorAll(".tab-panel");

  const imgPerfil = document.getElementById("img-perfil");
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

  // Tenta capturar um frame real do vídeo como capa
  function capturarFrameDoVideo(videoSrc, imgEl) {
    if (!videoSrc) {
      imgEl.src = fallbackCapa;
      return;
    }

    const tempVideo = document.createElement("video");
    tempVideo.muted = true;
    tempVideo.playsInline = true;
    tempVideo.preload = "auto";
    tempVideo.src = videoSrc;

    let finalizado = false;
    const fail = () => {
      if (finalizado) return;
      finalizado = true;
      imgEl.src = fallbackCapa;
    };

    const timer = setTimeout(fail, 5000);

    tempVideo.addEventListener("error", fail, { once: true });

    tempVideo.addEventListener(
      "loadeddata",
      () => {
        if (finalizado) return;
        const duracao = Number.isFinite(tempVideo.duration) && tempVideo.duration > 0 ? tempVideo.duration : 2;
        tempVideo.currentTime = Math.min(0.8, duracao * 0.1);
      },
      { once: true }
    );

    tempVideo.addEventListener(
      "seeked",
      () => {
        if (finalizado) return;
        try {
          const w = tempVideo.videoWidth || 640;
          const h = tempVideo.videoHeight || 360;
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(tempVideo, 0, 0, w, h);
          const url = canvas.toDataURL("image/jpeg", 0.85);
          clearTimeout(timer);
          finalizado = true;
          imgEl.src = url && url.length > 100 ? url : fallbackCapa;
        } catch {
          clearTimeout(timer);
          fail();
        }
      },
      { once: true }
    );
  }

  // Prioriza capa informada no JSON ou arquivo cap-X.jpg; se não existir, pega frame do vídeo
  function aplicarCapaDoVideo(imgEl, item, index) {
    imgEl.src = fallbackCapa;
    const candidato = item.capa || item.poster || item.thumb || `./cap-${item.id || index + 1}.jpg`;

    const probe = new Image();
    probe.onload = () => {
      imgEl.src = candidato;
    };
    probe.onerror = () => {
      capturarFrameDoVideo(item.src, imgEl);
    };
    probe.src = candidato;
  }

  if (imgPerfil) {
    imgPerfil.onerror = () => {
      imgPerfil.onerror = null;
      imgPerfil.src = fallbackCapa;
    };
    imgPerfil.src = "./perfil.jpg";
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

  // Player sem legenda
  function openPlayer(item) {
    modalBadge.textContent = item.emblema || "Capítulo";
    modalTitle.textContent = item.titulo || "Sem título";
    modalDesc.textContent = item.descricao || "";

    if (item.capa || item.poster || item.thumb) {
      videoEl.poster = item.capa || item.poster || item.thumb;
    } else {
      videoEl.removeAttribute("poster");
    }

    videoEl.src = item.src || "";
    videoEl.load();
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    videoEl.play().catch(() => {});
  }

  closePlayerBtn.addEventListener("click", () => {
    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.load();
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  });

  // Carrega videos.json: lista do 1 ao último, e destaque maior = último colocado
  fetch("./videos.json")
    .then((res) => {
      if (!res.ok) throw new Error("Falha ao carregar videos.json");
      return res.json();
    })
    .then((videos) => {
      if (!Array.isArray(videos) || videos.length === 0) return;

      if (usCount) usCount.textContent = String(videos.length);

      const ultimoIndex = videos.length - 1;
      const ultimo = videos[ultimoIndex];

      featuredBadge.textContent = ultimo.emblema || "Mais atual";
      featuredKicker.textContent = ultimo.recente ? "EM ALTA • MAIS ATUAL" : "EM ALTA • ÚLTIMO CAPÍTULO";
      featuredTitle.textContent = ultimo.titulo || "";
      featuredDesc.textContent = ultimo.descricao || "";
      aplicarCapaDoVideo(featuredPoster, ultimo, ultimoIndex);

      featuredTrigger.onclick = () => openPlayer(ultimo);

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
        aplicarCapaDoVideo(tile.querySelector("img"), vid, idx);
        tile.addEventListener("click", () => openPlayer(vid));
        videosShowcase.appendChild(tile);

        const mem = document.createElement("article");
        mem.className = "memory-card";
        mem.innerHTML = `
          <span class="m-badge">${vid.emblema || ""}</span>
          <h3>${vid.titulo || ""}</h3>
          <p>${vid.descricao || ""}</p>
        `;
        memoriesShowcase.appendChild(mem);
      });
    })
    .catch(() => {});

  // Carrega surpresas.json
  fetch("./surpresas.json")
    .then((res) => {
      if (!res.ok) throw new Error("Falha ao carregar surpresas.json");
      return res.json();
    })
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
