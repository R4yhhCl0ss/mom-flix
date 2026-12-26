const CACHE_VERSION = "v=44";

const FALLBACK_MEDIA = [
  {
    id: "ep1",
    type: "video",
    kind: "EPISÓDIO",
    title: "✨Cada momento ao seu lado✨",
    description: "Um compilado de momentos que guardo com todo o amor do mundo. De qualquer jeito, em qualquer lugar: é sempre você.",
    thumb: "capa.jpg",
    src: "01.mp4"
  },
  {
    id: "ep2",
    type: "video",
    kind: "EPISÓDIO",
    title: "Em cada clique: você📸❤️",
    description: "Cada foto guarda um pedacinho da nossa história, do nosso jeito e da nossa conexão. Entre olhares, sorrisos e dias simples, você continua sendo o meu lugar favorito no mundo.",
    thumb: "capa.jpg",
    src: "02.mp4"
  },
  {
    id: "ep3",
    type: "video",
    kind: "EPISÓDIO",
    title: "Um grande plot twist do meu coração.🥹❤️",
    description: "Às vezes achamos que sabemos o que queremos, até que chega alguém que muda tudo sem pedir licença. Onde estavas toda a minha vida? Hoje não imagino os meus dias sem ti.",
    thumb: "capa.jpg",
    src: "03.mp4"
  },
  {
    id: "ep4",
    type: "video",
    kind: "EPISÓDIO",
    title: "💭Primeiro e último pensamento💭",
    description: "Se eu amo? Você é literalmente o meu primeiro pensamento quando acordo e o último antes de dormir.",
    thumb: "capa.jpg",
    src: "04.mp4"
  },
  {
    id: "ep5",
    type: "video",
    kind: "EPISÓDIO",
    title: "🤍Só tu🤍",
    description: "Depois que eu te encontrei, o resto perdeu a graça. Nosso filme favorito é a vida real.",
    thumb: "capa.jpg",
    src: "05.mp4"
  },
  {
    id: "ep6",
    type: "video",
    kind: "EPISÓDIO",
    title: "🥂Minha maior sorte🥂",
    description: "Minha melhor escolha, minha maior certeza e minha maior felicidade, tudo isso em uma só pessoa.",
    thumb: "capa.jpg",
    src: "06.mp4"
  },
  {
    id: "ep7",
    type: "video",
    kind: "EPISÓDIO",
    title: "🤍A vida toda🤍",
    description: "Esta noite sonhei contigo — e quero que seja assim a vida toda, Felipe.",
    thumb: "capa.jpg",
    src: "07.mp4"
  },
  {
    id: "ep8",
    type: "video",
    kind: "EPISÓDIO",
    title: "🌹Valeu a pena esperar🌹",
    description: "Entre tantas fotos e momentos, o teu sorriso continua a ser o meu lugar favorito. Te amo, meu ruivinho.",
    thumb: "capa.jpg",
    src: "08.mp4"
  },
  {
    id: "ep9",
    type: "video",
    kind: "EPISÓDIO",
    title: "📓Memórias inesquecíveis📓",
    description: "Nem sempre é perfeito, mas sempre é verdadeiro — e é isso que torna tudo tão especial.",
    thumb: "capa.jpg",
    src: "09.mp4"
  }
];

const SURPRISE_FALLBACK = [
  {
    image: "Egg01.jpg",
    text: "👑 Carta Lendária desbloqueada! Entre todas as conquistas do jogo, tu continuas a ser a minha maior sorte. Obrigada por cada plano e por fazer tudo valer a pena ao teu lado. 💙💚"
  },
  {
    image: "Egg02.jpg",
    text: "👑 Carta Lendária #2: “Você e eu... para sempre.” Onde quer que a vida leve a gente, o meu lugar favorito continua a ser ao teu lado. 💙💚"
  },
  {
    image: "Egg03.jpg",
    text: "👑 Carta Lendária #3: Conexão Eterna ativada. No meio de qualquer tempestade, tu continuas a ser a paz do meu coração e o meu para sempre. 💙💚"
  },
  {
    image: "Egg04.jpg",
    text: "👑 Carta Lendária #4: “Pra sempre.” Transformas os meus dias, acalmas o meu coração e fazes tudo ter mais sentido. Que seja sempre contigo. 💙💚"
  },
  {
    image: "epEgg05.jpg",
    text: "O meu lugar favorito é bem ao teu lado. Obrigada por me acalmar e ser o meu pra sempre. 💙💚"
  }
];

const STORAGE_KEYS = {
  likes: "momoflix_likes_v1",
  favorites: "momoflix_favorites_v1",
  recent: "momoflix_recent_v1"
};

let mediaItems = [...FALLBACK_MEDIA];
let surprises = [...SURPRISE_FALLBACK];
let currentTab = "videos";
let searchQuery = "";
let surpriseBag = [];
let lastSurpriseKey = "";

const tabs = Array.from(document.querySelectorAll(".tab"));
const searchBox = document.getElementById("searchBox");
const listTitle = document.getElementById("listTitle");
const itemCount = document.getElementById("itemCount");
const mediaList = document.getElementById("mediaList");
const emptyState = document.getElementById("emptyState");
const contentSection = document.getElementById("contentSection");
const supportSection = document.getElementById("supportSection");

const hero = document.querySelector(".hero");
const heroPhoto = document.getElementById("heroPhoto");
const supportPhoto = document.getElementById("supportPhoto");

const surpriseBtn = document.getElementById("surpriseBtn");
const surpriseBox = document.getElementById("surpriseBox");
const surprisePhoto = document.getElementById("surprisePhoto");
const surpriseMessage = document.getElementById("surpriseMessage");
const nextSurpriseBtn = document.getElementById("nextSurpriseBtn");
const closeSurpriseBtn = document.getElementById("closeSurpriseBtn");

const playerModal = document.getElementById("playerModal");
const playerTitle = document.getElementById("playerTitle");
const closePlayerBtn = document.getElementById("closePlayerBtn");
const videoPlayer = document.getElementById("videoPlayer");
const photoPlayer = document.getElementById("photoPlayer");
const modalCaption = document.getElementById("modalCaption");

function readStorageArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorageArray(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function withVersion(url) {
  if (!url) return "";
  return url.includes("?") ? `${url}&${CACHE_VERSION}` : `${url}?${CACHE_VERSION}`;
}

function normalizeMediaItem(item, index = 0) {
  return {
    id: item.id || `ep${index + 1}`,
    type: item.type || "video",
    kind: item.kind || "EPISÓDIO",
    title: item.title || item.título || "Sem título",
    description: item.description || item.descrição || "Momento especial do MOMÔFLIX.",
    thumb: item.thumb || item.image || item.polegar || "capa.jpg",
    src: item.src || item.url || ""
  };
}

function openPhotoModal(src, title, caption = "") {
  videoPlayer.pause();
  videoPlayer.removeAttribute("src");
  videoPlayer.hidden = true;
  photoPlayer.classList.remove("is-zoomed");
  photoPlayer.src = withVersion(src);
  photoPlayer.alt = title || "Imagem";
  photoPlayer.hidden = false;

  if (modalCaption) {
    modalCaption.textContent = caption || "";
    modalCaption.hidden = !caption;
  }

  playerTitle.textContent = title || "Visualização";
  playerModal.hidden = false;
}

function openVideoModal(item) {
  const normalized = normalizeMediaItem(item);
  photoPlayer.hidden = true;
  photoPlayer.removeAttribute("src");
  photoPlayer.classList.remove("is-zoomed");
  if (modalCaption) {
    modalCaption.textContent = "";
    modalCaption.hidden = true;
  }
  videoPlayer.hidden = false;
  videoPlayer.src = withVersion(normalized.src);
  videoPlayer.play().catch(() => {});
  playerTitle.textContent = normalized.title || "Episódio";
  playerModal.hidden = false;

  const recent = readStorageArray(STORAGE_KEYS.recent).filter((id) => id !== normalized.id);
  recent.unshift(normalized.id);
  writeStorageArray(STORAGE_KEYS.recent, recent.slice(0, 20));
}

function closeModal() {
  playerModal.hidden = true;
  videoPlayer.pause();
  videoPlayer.removeAttribute("src");
  photoPlayer.removeAttribute("src");
  photoPlayer.classList.remove("is-zoomed");
  if (modalCaption) {
    modalCaption.textContent = "";
    modalCaption.hidden = true;
  }
}

function toggleListItem(storageKey, id) {
  const current = readStorageArray(storageKey);
  const exists = current.includes(id);
  const updated = exists ? current.filter((item) => item !== id) : [id, ...current];
  writeStorageArray(storageKey, updated);
  renderMediaList();
}

function getFilteredItems() {
  const favorites = readStorageArray(STORAGE_KEYS.favorites);
  const recent = readStorageArray(STORAGE_KEYS.recent);
  let list = mediaItems.map((item, idx) => normalizeMediaItem(item, idx));

  if (currentTab === "favorites") {
    list = list.filter((item) => favorites.includes(item.id));
  } else if (currentTab === "recent") {
    const orderMap = new Map(recent.map((id, idx) => [id, idx]));
    list = list
      .filter((item) => orderMap.has(item.id))
      .sort((a, b) => orderMap.get(a.id) - orderMap.get(b.id));
  }

  if (searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q)
    );
  }
  return list;
}

function renderMediaList() {
  if (!mediaList || !listTitle || !itemCount || !emptyState) return;

  const likes = readStorageArray(STORAGE_KEYS.likes);
  const favorites = readStorageArray(STORAGE_KEYS.favorites);
  const list = getFilteredItems();

  const titles = {
    videos: "Episódios e fotos",
    recent: "Assistidos recentemente",
    favorites: "Favoritos",
    support: "Suporte"
  };

  listTitle.textContent = titles[currentTab] || "Episódios e fotos";
  itemCount.textContent = `${list.length} ${list.length === 1 ? "item" : "itens"}`;
  mediaList.innerHTML = "";

  if (!list.length) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  list.forEach((item) => {
    const card = document.createElement("article");
    card.className = "media-card";
    const isLiked = likes.includes(item.id);
    const isFav = favorites.includes(item.id);
    const thumbSrc = withVersion(item.thumb);

    card.innerHTML = `
      <img class="thumb" src="${thumbSrc}" alt="${item.title}">
      <div class="media-info">
        <span class="kind">${item.kind}</span>
        <h3>${item.title}</h3>
        <div class="actions">
          <button type="button" class="action like-btn ${isLiked ? "active" : ""}">
            ${isLiked ? "👍 Curtido" : "👍 Curtir"}
          </button>
          <button type="button" class="action fav-btn ${isFav ? "active" : ""}">
            ${isFav ? "♥ Favoritado" : "♡ Favoritar"}
          </button>
          <button type="button" class="action open-btn">Abrir</button>
        </div>
        <div class="expanded-details">
          <p>${item.description}</p>
        </div>
      </div>
      <button type="button" class="play" aria-label="Reproduzir">▶</button>
    `;

    card.addEventListener("click", (ev) => {
      if (ev.target.closest(".play") || ev.target.closest(".open-btn")) {
        ev.stopPropagation();
        if (item.type === "photo") openPhotoModal(item.src || item.thumb, item.title, item.description);
        else openVideoModal(item);
        return;
      }
      if (ev.target.closest(".like-btn")) {
        ev.stopPropagation();
        toggleListItem(STORAGE_KEYS.likes, item.id);
        return;
      }
      if (ev.target.closest(".fav-btn")) {
        ev.stopPropagation();
        toggleListItem(STORAGE_KEYS.favorites, item.id);
        return;
      }
      card.classList.toggle("is-expanded");
    });

    mediaList.appendChild(card);
  });
}

function setActiveTab(tabName) {
  currentTab = tabName;
  tabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tabName));
  const isSupport = tabName === "support";
  if (contentSection) contentSection.hidden = isSupport;
  if (supportSection) supportSection.hidden = !isSupport;
  if (!isSupport) renderMediaList();
}

function getSurprisePool() {
  return surprises.length ? surprises : SURPRISE_FALLBACK;
}

function refillSurpriseBag(length) {
  surpriseBag = Array.from({ length }, (_, idx) => idx);
  for (let i = surpriseBag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [surpriseBag[i], surpriseBag[j]] = [surpriseBag[j], surpriseBag[i]];
  }
}

function pickRandomSurpriseItem() {
  const pool = getSurprisePool();
  if (!pool.length) return null;
  if (pool.length === 1) return pool[0];
  if (!surpriseBag.length) refillSurpriseBag(pool.length);

  let idx = surpriseBag.pop();
  const candidate = pool[idx];
  const candidateKey = `${candidate.image || candidate.photo || ""}::${candidate.text || candidate.message || ""}`;

  if (candidateKey === lastSurpriseKey && surpriseBag.length > 0) {
    const altIdx = surpriseBag.pop();
    surpriseBag.push(idx);
    idx = altIdx;
  }

  const chosen = pool[idx];
  lastSurpriseKey = `${chosen.image || chosen.photo || ""}::${chosen.text || chosen.message || ""}`;
  return chosen;
}

function showRandomSurprise(openInModal = true) {
  const item = pickRandomSurpriseItem();
  if (!item) return;

  const imgSrc = item.image || item.photo || "";
  const message = item.text || item.message || "";

  surpriseMessage.textContent = message;

  if (!imgSrc) {
    surprisePhoto.hidden = true;
    surprisePhoto.removeAttribute("src");
    if (openInModal) openPhotoModal("", "Carta Lendária", message);
    return;
  }

  surprisePhoto.onload = () => {
    surprisePhoto.hidden = false;
  };
  surprisePhoto.onerror = () => {
    surprisePhoto.hidden = true;
    surpriseMessage.textContent = `${message}\n[Não achei a imagem: ${imgSrc}]`;
  };
  surprisePhoto.src = withVersion(imgSrc);

  if (openInModal) openPhotoModal(imgSrc, "Carta Lendária", message);
}

async function loadMediaJson() {
  for (const file of ["videos.json", "Video.json"]) {
    try {
      const res = await fetch(withVersion(file), { cache: "no-store" });
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        mediaItems = data;
        return;
      }
    } catch {}
  }
}

async function loadSurprisesJson() {
  for (const file of ["Surprise.json", "surprises.json"]) {
    try {
      const res = await fetch(withVersion(file), { cache: "no-store" });
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        surprises = data;
        surpriseBag = [];
        return;
      }
    } catch {}
  }
}

tabs.forEach((btn) => btn.addEventListener("click", () => setActiveTab(btn.dataset.tab)));
searchBox?.addEventListener("input", (e) => {
  searchQuery = e.target.value || "";
  renderMediaList();
});

if (hero) {
  hero.addEventListener("click", (e) => {
    if (e.target.closest(".gold-egg-btn")) return;
    const src = heroPhoto ? heroPhoto.getAttribute("src") || "capa.jpg" : "capa.jpg";
    openPhotoModal(src.split("?")[0], "Capa do MOMÔFLIX");
  });
}

if (supportPhoto) {
  supportPhoto.addEventListener("click", () => openPhotoModal("Suporte01.jpg", "Seu amô • Suporte"));
}

if (surpriseBtn && surpriseBox) {
  surpriseBtn.addEventListener("click", () => {
    surpriseBox.hidden = false;
    surpriseBtn.setAttribute("aria-expanded", "true");
    showRandomSurprise(true);
  });
}

if (nextSurpriseBtn) {
  nextSurpriseBtn.addEventListener("click", () => {
    surpriseBox.hidden = false;
    surpriseBtn?.setAttribute("aria-expanded", "true");
    showRandomSurprise(true);
  });
}

if (closeSurpriseBtn && surpriseBox) {
  closeSurpriseBtn.addEventListener("click", () => {
    surpriseBox.hidden = true;
    surpriseBtn?.setAttribute("aria-expanded", "false");
  });
}

if (surprisePhoto) {
  surprisePhoto.addEventListener("click", () => {
    const src = surprisePhoto.getAttribute("src");
    if (src) openPhotoModal(src.split("?")[0], "Carta Lendária", surpriseMessage.textContent);
  });
}

if (closePlayerBtn) closePlayerBtn.addEventListener("click", closeModal);
if (playerModal) {
  playerModal.addEventListener("click", (e) => {
    if (e.target === playerModal) closeModal();
  });
}
if (photoPlayer) {
  photoPlayer.addEventListener("click", () => photoPlayer.classList.toggle("is-zoomed"));
}

renderMediaList();
Promise.allSettled([loadMediaJson(), loadSurprisesJson()]).then(() => {
  renderMediaList();
});
