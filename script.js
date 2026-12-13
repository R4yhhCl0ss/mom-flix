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

  const readSet = key => {
    try {
      return new Set(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch {
      return new Set();
    }
  };

  const readArray = key => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  };

  let liked = readSet("momoflix_liked");
  let favorites = readSet("momoflix_favorites");
  let recent = readArray("momoflix_recent");
  let currentTab = "videos";
  let items = [...FALLBACK_ITEMS];

  function save() {
    try {
      localStorage.setItem("momoflix_liked", JSON.stringify([...liked]));
      localStorage.setItem("momoflix_favorites", JSON.stringify([...favorites]));
      localStorage.setItem("momoflix_recent", JSON.stringify(recent));
    } catch {}
  }

  function toggleSet(set, id, event) {
    event.stopPropagation(); // Impede de abrir/fechar o vídeo ao curtir
    if (set.has(id)) {
      set.delete(id);
    } else {
      set.add(id);
    }
    save();
    render();
  }

  function playItem(item, event) {
    if (event) event.stopPropagation(); // Impede de abrir/fechar ao clicar no play
    if (item.type === "photo") {
      window.open(item.image, "_blank");
      return;
    }
    if (!item.url) {
      alert("Adicione o link do vídeo no campo url deste episódio.");
      return;
    }
    recent = [item.id, ...recent.filter(x => x !== item.id)];
    save();
    window.open(item.url, "_blank");
  }

  function buildCard(item) {
    const isLiked = liked.has(item.id);
    const isFav = favorites.has(item.id);
    const el = document.createElement("article");
    el.className = "media-card collapsable";
    el.dataset.id = item.id;

    el.innerHTML = `
      <img class="thumb" src="${item.image}" alt="${item.title}">
      <div class="media-info">
        <span class="kind">${item.type === "photo" ? "FOTO" : "EPISÓDIO"}</span>
        <h3>${item.title}</h3>
        <div class="expanded-details">
          <p>${item.description}</p>
          <div class="actions">
            <button type="button" class="action ${isLiked ? "active" : ""}" data-action="like">${isLiked ? "♥ Curtido" : "♡ Curtir"}</button>
            <button type="button" class="action ${isFav ? "active" : ""}" data-action="favorite">${isFav ? "▣ Favoritado" : "♧ Favoritar"}</button>
          </div>
        </div>
      </div>
      <button type="button" class="play" aria-label="${item.type === "photo" ? "Abrir foto" : "Assistir"}">${item.type === "photo" ? "⌕" : "▶"}</button>
    `;

    // Clique no cartão expande/recolhe a legenda
    el.addEventListener("click", () => {
      el.classList.toggle("is-expanded");
    });

    el.querySelector('[data-action="like"]').addEventListener("click", (e) => toggleSet(liked, item.id, e));
    el.querySelector('[data-action="favorite"]').addEventListener("click", (e) => toggleSet(favorites, item.id, e));
    el.querySelector(".play").addEventListener("click", (e) => playItem(item, e));
    el.querySelector(".thumb").addEventListener("click", (e) => playItem(item, e));
    return el;
  }

  function render() {
    const mediaList = document.getElementById("mediaList");
    const emptyState = document.getElementById("emptyState");
    const itemCount = document.getElementById("itemCount");
    const listTitle = document.getElementById("listTitle");
    const contentSection = document.getElementById("contentSection");
    const supportSection = document.getElementById("supportSection");
    const searchBox = document.getElementById("searchBox");

    if (!contentSection || !supportSection || !mediaList) return;

    if (currentTab === "support") {
      contentSection.classList.add("hidden");
      supportSection.style.display = "block";
      return;
    }

    supportSection.style.display = "none";
    contentSection.classList.remove("hidden");

    let shown = [...items];
    if (currentTab === "favorites") {
      shown = shown.filter(x => favorites.has(x.id));
    } else if (currentTab === "recent") {
      shown = recent.map(id => items.find(x => x.id === id)).filter(Boolean);
    }

    const query = searchBox ? searchBox.value.trim().toLowerCase() : "";
    if (query) {
      shown = shown.filter(x => ((x.title || "") + " " + (x.description || "")).toLowerCase().includes(query));
    }

    if (listTitle) {
      listTitle.textContent =
        currentTab === "favorites"
          ? "Seus favoritos"
          : currentTab === "recent"
            ? "Assistidos recentemente"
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
        currentTab = btn.dataset.tab;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    const searchBox = document.getElementById("searchBox");
    if (searchBox) {
      searchBox.addEventListener("input", render);
    }

    render();

    fetch("videos.json?v=3", { cache: "no-store" })
      .then(res => (res.ok ? res.json() : Promise.reject(new Error("HTTP " + res.status))))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          items = data;
          render();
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
