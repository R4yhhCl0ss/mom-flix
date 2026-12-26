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

  function normalizeTab(tab) {
    if (tab === "video") return "videos";
    return tab || "videos";
  }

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
      photo.src = "";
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
    const modal = document.
