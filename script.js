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

  function playItem(item, event) {
    if (event) event.stopPropagation();
    if (item.type === "photo") {
      window.open(item.image, "_blank");
      return;
    }
    if (!item.url) return;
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
            <button type="button" class="action ${isFav ? "active
