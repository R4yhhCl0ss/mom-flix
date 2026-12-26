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

  const STORAGE_KEYS = {
    liked: "momoflix_liked",
    favorites: "momoflix_favorites",
    recent: "momoflix_recent"
  };

  function readSet(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "[]");
      return new Set(Array.isArray(raw) ? raw : []);
    } catch {
      return new Set();
    }
  }

  function readArray(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function normalizeTab(tab) {
    if (!tab) return "videos";
    const t = String(tab).toLowerCase();
    if (t === "video" || t === "videos") return "videos";
    if (t === "recent" || t === "recentes") return "recent";
    if (t === "favorites" || t === "favoritos") return "favorites";
    if (t === "support" || t === "suporte") return "support";
    return "videos";
  }

  function escapeAttr(val) {
    return
