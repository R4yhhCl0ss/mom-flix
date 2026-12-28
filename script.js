const CACHE_VERSION = "v=43";

const FALLBACK_MEDIA = [
  {
    id: "v1",
    kind: "EPISÓDIO",
    title: "✨ Cada momento ao seu lado ✨",
    type: "video",
    src: "01.mp4",
    thumb: "capa.jpg",
    description: "Um episódio só nosso."
  },
  {
    id: "v2",
    kind: "EPISÓDIO",
    title: "Em cada clique: você 💗",
    type: "video",
    src: "02.mp4",
    thumb: "capa.jpg",
    description: "Mais um capítulo favorito."
  },
  {
    id: "v3",
    kind: "EPISÓDIO",
    title: "Um grande plot twist do meu coração. 🥹❤️",
    type: "video",
    src: "03.mp4",
    thumb: "capa.jpg",
    description: "A melhor surpresa."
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

let mediaItems = [];
let surprises = [];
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
const playerBox = document.querySelector(".player-box");
const playerTitle = document.getElementById("playerTitle");
const closePlayerBtn = document.getElementById("closePlayerBtn");
const videoPlayer = document.getElementById("videoPlayer");
const photoPlayer = document.getElementById("photoPlayer");
const modalCaption = document.getElementById("modalCaption");
const modalEggActions = document.getElementById("modalEggActions");
const modalNextEggBtn = document.getElementById("modalNextEggBtn");
const modalCloseEggBtn = document.getElementById("modalCloseEggBtn");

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

function buildImageCandidates(src) {
  if (!src) return [];
  const clean = src.split("?")[0];
  const lastSlash = clean.lastIndexOf("/");
  const dir = lastSlash >= 0 ? clean.slice(0, lastSlash + 1) : "";
  const file = lastSlash >= 0 ? clean.slice(lastSlash + 1) : clean;
  const dot = file.lastIndexOf(".");
  const base = dot >= 0 ? file.slice(0, dot) : file;
  const ext = dot >= 0 ? file.slice(dot) : "";

  const candidates = [
    clean,
    `${dir}${file.toLowerCase()}`,
    `${dir}${base.replace(/^ep/i, "")}${ext}`,
    `${dir}${base.replace(/^ep/i, "").toLowerCase()}${ext}`,
    `${dir}egg${base.replace(/\D+/g, "")}${ext.toLowerCase()}`,
    `${dir}Egg${base.replace(/\D+/g, "")}${ext}`
  ];
  return Array.from(new Set(candidates.filter(Boolean)));
}

function loadImageWithFallback(imgEl, src, onSuccess, onFail) {
  const candidates = buildImageCandidates(src);
  if (!candidates.length) {
    onFail?.("");
    return;
  }
  let idx = 0;
  const tryNext = () => {
    if (idx >= candidates.length) {
      onFail?.(src);
      return;
    }
    const current = candidates[idx++];
    imgEl.onload = () => {
      imgEl.dataset.resolvedSrc = current;
      onSuccess?.(current);
    };
    imgEl.onerror = tryNext;
    imgEl.src = withVersion(current);
  };
  tryNext();
}

function openPhotoModal(src, title, caption = "", isEasterEgg = false) {
  videoPlayer.pause();
  videoPlayer.removeAttribute("src");
  videoPlayer.hidden = true;

  photoPlayer.classList.remove("is-zoomed");
  photoPlayer.alt = title || "Imagem";
  photoPlayer.hidden = false;

  if (modalCaption) {
    modalCaption.textContent = caption || "";
    modalCaption.hidden = !caption;
  }

  if (modalEggActions) {
    modalEggActions.hidden = !isEasterEgg;
  }

  if (playerBox) {
    playerBox.classList.toggle("is-poster-modal", Boolean(isEasterEgg));
  }

  playerTitle.textContent = title || "Visualização";
  playerModal.hidden = false;

  loadImageWithFallback(
    photoPlayer,
    src,
    () => {
      photoPlayer.hidden = false;
    },
    () => {
      photoPlayer.hidden = true;
      if (modalCaption) {
        const base = caption || title || "Imagem";
        modalCaption.textContent = `${base}\n[Não achei a imagem: ${src}]`;
        modalCaption.hidden = false;
      }
    }
  );
}

function openVideoModal(item) {
  photoPlayer.hidden = true;
  photoPlayer.removeAttribute("src");
  photoPlayer.classList.remove("is-zoomed");
  if (modalCaption) {
    modalCaption.textContent = "";
    modalCaption.hidden = true;
  }
  if (modalEggActions) {
    modalEggActions.hidden = true;
  }
  if (playerBox) {
    playerBox.classList.remove("is-poster-modal");
  }

  videoPlayer.hidden = false;
  videoPlayer.src = withVersion(item.src);
  videoPlayer.play().catch(() => {});
  playerTitle.textContent = item.title || "Episódio";
  playerModal.hidden = false;

  const recent = readStorageArray(STORAGE_KEYS.recent).filter((id) => id !== item.id);
  recent.unshift(item.id);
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
  if (modalEggActions) {
    modalEggActions.hidden = true;
  }
  if (playerBox) {
    playerBox.classList.remove("is-poster-modal");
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
  let list = [...mediaItems];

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
        (item.title || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        (item.kind || "").toLowerCase().includes(q)
    );
  }
  return list;
}

function renderMediaList() {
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
    const thumbSrc = withVersion(item.thumb || "capa.jpg");

    card.innerHTML = `
      <img class="thumb" src="${thumbSrc}" alt="${item.title || "Episódio"}">
      <div class="media-info">
        <span class="kind">${item.kind || "EPISÓDIO"}</span>
        <h3>${item.title || "Sem título"}</h3>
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
          <p>${item.description || "Momento especial do MOMÔFLIX."}</p>
        </div>
      </div>
      <button type="button" class="play" aria-label="Reproduzir">▶</button>
    `;

    card.addEventListener("click", (ev) => {
      if (ev.target.closest(".play") || ev.target.closest(".open-btn")) {
        ev.stopPropagation();
        if (item.type === "photo") openPhotoModal(item.src || item.thumb, item.title, item.description || "", false);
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
  contentSection.hidden = isSupport;
  supportSection.hidden = !isSupport;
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
    if (openInModal) {
      openPhotoModal("", "Carta Lendária", message, true);
    }
    return;
  }

  loadImageWithFallback(
    surprisePhoto,
    imgSrc,
    () => {
      surprisePhoto.hidden = false;
    },
    () => {
      surprisePhoto.hidden = true;
      surpriseMessage.textContent = `${message}\n[Não achei a imagem: ${imgSrc}]`;
    }
  );

  if (openInModal) {
    openPhotoModal(imgSrc, "Carta Lendária", message, true);
  }
}

async function loadMediaJson() {
  try {
    const res = await fetch(withVersion("videos.json"), { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data) && data.length) {
      mediaItems = data;
      return;
    }
  } catch {}
  mediaItems = FALLBACK_MEDIA;
}

async function loadSurprisesJson() {
  for (const file of ["surprises.json", "Surprise.json"]) {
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
  surprises = SURPRISE_FALLBACK;
  surpriseBag = [];
}

tabs.forEach((btn) => btn.addEventListener("click", () => setActiveTab(btn.dataset.tab)));
searchBox.addEventListener("input", (e) => {
  searchQuery = e.target.value || "";
  renderMediaList();
});

if (hero) {
  hero.addEventListener("click", (e) => {
    if (e.target.closest(".round-icon")) return;
    const src = heroPhoto ? heroPhoto.getAttribute("src") || "capa.jpg" : "capa.jpg";
    openPhotoModal(src.split("?")[0], "Capa do MOMÔFLIX", "", false);
  });
}

if (supportPhoto) {
  loadImageWithFallback(
    supportPhoto,
    "Suporte01.jpg",
    () => {
      supportPhoto.hidden = false;
    },
    () => {
      supportPhoto.hidden = false;
    }
  );
  supportPhoto.addEventListener("click", () => {
    const resolved = supportPhoto.dataset.resolvedSrc || "Suporte01.jpg";
    openPhotoModal(resolved, "Seu amô • Suporte", "", false);
  });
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

if (modalNextEggBtn) {
  modalNextEggBtn.addEventListener("click", () => {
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

if (modalCloseEggBtn) {
  modalCloseEggBtn.addEventListener("click", closeModal);
}

if (surprisePhoto) {
  surprisePhoto.addEventListener("click", () => {
    const resolved = surprisePhoto.dataset.resolvedSrc || (surprisePhoto.getAttribute("src") || "").split("?")[0];
    if (resolved) openPhotoModal(resolved, "Carta Lendária", surpriseMessage.textContent, true);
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

(async function init() {
  await Promise.all([loadMediaJson(), loadSurprisesJson()]);
  renderMediaList();
})();
