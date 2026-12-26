(function () {
  const FALLBACK_ITEMS = [
    {
      id: "ep1",
      type: "video",
      title: "✨Cada momento ao seu lado✨",
      description: "Um compilado de momentos que guardo com todo o amor do mundo. De qualquer jeito, em qualquer lugar: é sempre você.",
      image: "capa.jpg",
      url: "01.mp4"
    },
    {
      id: "ep2",
      type: "video",
      title: "Em cada clique: você📸❤️",
      description: "Cada foto guarda um pedacinho da nossa história, do nosso jeito e da nossa conexão. Entre olhares, sorrisos e dias simples, você continua sendo o meu lugar favorito no mundo.",
      image: "capa.jpg",
      url: "02.mp4"
    },
    {
      id: "ep3",
      type: "video",
      title: "Um grande plost twist do meu coração.🥹❤️",
      description: "Às vezes achamos que sabemos o que queremos, até que chega alguém que muda tudo sem pedir licença. Onde estavas toda a minha vida? Hoje não imagino os meus dias sem ti.",
      image: "capa.jpg",
      url: "03.mp4"
    }
  ];

  const FALLBACK_EGGS = [
    {
      image: "egg1.jpg",
      text: "Easter egg #1: Achou mesmo que ia passar batido? Te amo demais, meu amor! 💚💙"
    },
    {
      image: "egg2.jpg",
      text: "Easter egg #2: Vale oficial de um dia de preguiça, comida boa e nós dois juntinhos. ✨"
    },
    {
      image: "egg3.jpg",
      text: "Easter egg #3: Você é o plot twist mais bonito que já aconteceu na minha vida. ❤️"
    }
  ];

  const readSet = key => {
    try { return new Set(JSON.parse(localStorage.getItem(key) || "[]")); }
    catch { return new Set(); }
  };

  const readArray = key => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(data) ? data : [];
    } catch { return []; }
  };

  let liked = readSet("momoflix_liked");
  let favorites = readSet("momoflix_favorites");
  let recent = readArray("momoflix_recent");
  let currentTab = "videos";
  let items = [...FALLBACK_ITEMS];
  let easterEggs = [...FALLBACK_EGGS];
  let eggIndex = 0;

  function save() {
    try {
      localStorage.setItem("momoflix_liked", JSON.stringify([...liked]));
      localStorage.setItem("momoflix_favorites", JSON.stringify([...favorites]));
      localStorage.setItem("momoflix_recent", JSON.stringify(recent));
    } catch {}
  }

  function toggleSet(set, id, event) {
    if (event) event.stopPropagation();
    if (set.has(id)) set.delete(id);
    else set.add(id);
    save();
    render();
  }

  function closePlayer() {
    const modal = document.getElementById("playerModal");
    const video = document.getElementById("videoPlayer");
    const photo = document.getElementById("photoPlayer");
    if (video) {
      video.pause();
      video.loop = false;
      video.removeAttribute("src");
      video.load();
    }
    if (photo) {
      photo.style.display = "none";
      photo.removeAttribute("src");
    }
    if (modal) modal.setAttribute("hidden", "");
  }

  function openPhoto(src, label) {
    const modal = document.getElementById("playerModal");
    const video = document.getElementById("videoPlayer");
    const photo = document.getElementById("photoPlayer");
    const title = document.getElementById("playerTitle");

    if (title) title.textContent = label || "Foto";
    if (video) {
      video.pause();
      video.loop = false;
      video.removeAttribute("src");
      video.load();
      video.style.display = "none";
    }
    if (photo && src) {
      photo.src = src;
      photo.alt = label || "Foto";
      photo.style.display = "block";
    }
    if (modal) modal.removeAttribute("hidden");
  }

  function playItem(item, event) {
    if (event) event.stopPropagation();
    const modal = document.getElementById("playerModal");
    const video = document.getElementById("videoPlayer");
    const photo = document.getElementById("photoPlayer");
    const title = document.getElementById("playerTitle");

    if (item.type === "photo") {
      openPhoto(item.image, item.title || "Foto");
      return;
    }

    if (!item.url) return;
    recent = [item.id, ...recent.filter(x => x !== item.id)];
    save();

    if (title) title.textContent = item.title || "Episódio";
    if (photo) {
      photo.style.display = "none";
      photo.removeAttribute("src");
    }
    if (video) {
      video.style.display = "block";
      video.loop = true;
      video.src = item.url;
      video.load();
      video.play().catch(() => {});
    }
    if (modal) modal.removeAttribute("hidden");
  }

  function buildCard(item) {
    const isLiked = liked.has(item.id);
    const isFav = favorites.has(item.id);
    const el = document.createElement("article");
    el.className = "media-card collapsable";
    el.dataset.id = item.id;

    el.innerHTML = `
      <img class="thumb" src="${item.image || "capa.jpg"}" alt="${item.title || ""}">
      <div class="media-info">
        <span class="kind">${item.type === "photo" ? "FOTO" : "EPISÓDIO"}</span>
        <h3>${item.title || ""}</h3>
        <div class="expanded-details">
          <p>${item.description || ""}</p>
          <div class="actions">
            <button type="button" class="action ${isLiked ? "active" : ""}" data-action="like">${isLiked ? "♥ Curtido" : "♡ Curtir"}</button>
            <button type="button" class="action ${isFav ? "active" : ""}" data-action="favorite">${isFav ? "▣ Favoritado" : "♧ Favoritar"}</button>
          </div>
        </div>
      </div>
      <button type="button" class="play" aria-label="${item.type === "photo" ? "Abrir foto" : "Assistir"}">${item.type === "photo" ? "⌕" : "▶"}</button>
    `;

    el.addEventListener("click", () => {
      el.classList.toggle("is-expanded");
    });

    const likeBtn = el.querySelector('[data-action="like"]');
    const favBtn = el.querySelector('[data-action="favorite"]');
    const playBtn = el.querySelector(".play");
    const thumb = el.querySelector(".thumb");

    if (likeBtn) likeBtn.addEventListener("click", e => toggleSet(liked, item.id, e));
    if (favBtn) favBtn.addEventListener("click", e => toggleSet(favorites, item.id, e));
    if (playBtn) playBtn.addEventListener("click", e => playItem(item, e));
    if (thumb) thumb.addEventListener("click", e => playItem(item, e));
    return el;
  }

  function showEgg(index) {
    const photo = document.getElementById("surprisePhoto");
    const msg = document.getElementById("surpriseMessage");
    if (!easterEggs.length) return;
    const safeIndex = ((index % easterEggs.length) + easterEggs.length) % easterEggs.length;
    const current = easterEggs[safeIndex];
    if (!current) return;

    if (photo) {
      if (current.image) {
        photo.style.display = "block";
        photo.src = `${current.image}?v=25`;
        photo.alt = current.text || "Easter egg";
      } else {
        photo.style.display = "none";
      }
    }
    if (msg) {
      msg.textContent = current.text || "";
    }
  }

  function setupSurprise() {
    const btn = document.getElementById("surpriseBtn");
    const box = document.getElementById("surpriseBox");
    const nextBtn = document.getElementById("nextSurpriseBtn");

    if (!btn || !box) return;

    btn.addEventListener("click", () => {
      const willOpen = box.hasAttribute("hidden");
      if (willOpen) {
        box.removeAttribute("hidden");
        btn.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        showEgg(eggIndex);
      } else {
        box.setAttribute("hidden", "");
        btn.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        eggIndex = (eggIndex + 1) % easterEggs.length;
        showEgg(eggIndex);
      });
    }
  }

  function render() {
    const mediaList = document.getElementById("mediaList");
    const emptyState = document.getElementById("emptyState");
    const itemCount = document.getElementById("itemCount");
    const listTitle = document.getElementById("listTitle");
    const contentSection = document.getElementById("contentSection");
    const supportSection = document.getElementById("supportSection");
    const searchBox = document.getElementById("searchBox");

    if (!mediaList) return;

    const tab = currentTab === "video" ? "videos" : currentTab;

    if (tab === "support") {
      if (contentSection) contentSection.setAttribute("hidden", "");
      if (supportSection) supportSection.removeAttribute("hidden");
      return;
    }

    if (supportSection) supportSection.setAttribute("hidden", "");
    if (contentSection) contentSection.removeAttribute("hidden");

    const source = Array.isArray(items) && items.length ? items : FALLBACK_ITEMS;
    let shown = [...source];

    if (tab === "favorites") {
      shown = shown.filter(x => favorites.has(x.id));
    } else if (tab === "recent") {
      const onlyVideos = source.filter(x => x.type === "video" || (!x.type && x.url));
      shown = (onlyVideos.length ? onlyVideos : source).slice(-3).reverse();
    }

    const query = searchBox ? searchBox.value.trim().toLowerCase() : "";
    if (query) {
      shown = shown.filter(x => ((x.title || "") + " " + (x.description || "")).toLowerCase().includes(query));
    }

    if (listTitle) {
      listTitle.textContent =
        tab === "favorites"
          ? "Seus favoritos"
          : tab === "recent"
            ? "Adicionados recentemente"
            : "Episódios e fotos";
    }

    if (itemCount) {
      itemCount.textContent = `${shown.length} ${shown.length === 1 ? "item" : "itens"}`;
    }

    mediaList.innerHTML = "";
    shown.forEach(item => mediaList.appendChild(buildCard(item)));

    if (emptyState) {
      emptyState.style.display = shown.length ? "none" : "block";
    }
  }

  function init() {
    document.querySelectorAll(".tab").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === btn));
        currentTab = btn.dataset.tab || "videos";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    const searchBox = document.getElementById("searchBox");
    if (searchBox) searchBox.addEventListener("input", render);

    const supportPhoto = document.getElementById("supportPhoto");
    if (supportPhoto) {
      supportPhoto.addEventListener("click", () => {
        openPhoto(supportPhoto.currentSrc || supportPhoto.src || "Suporte01.jpg?v=25", "Foto de seu amô");
      });
    }

    const closeBtn = document.getElementById("closePlayerBtn");
    const modal = document.getElementById("playerModal");
    if (closeBtn) closeBtn.addEventListener("click", closePlayer);
    if (modal) {
      modal.addEventListener("click", e => {
        if (e.target === modal) closePlayer();
      });
    }

    setupSurprise();
    render();

    fetch("videos.json?v=" + Date.now(), { cache: "no-store" })
      .then(res => (res.ok ? res.json() : Promise.reject(new Error("HTTP " + res.status))))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          items = data;
          render();
        }
      })
      .catch(() => {
        render();
      });

    fetch("surprises.json?v=" + Date.now(), { cache: "no-store" })
      .then(res => (res.ok ? res.json() : Promise.reject(new Error("HTTP " + res.status))))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          easterEggs = data;
          eggIndex = 0;
          const box = document.getElementById("surpriseBox");
          if (box && !box.hasAttribute("hidden")) {
            showEgg(eggIndex);
          }
        }
      })
      .catch(() => {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
