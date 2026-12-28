/* ============================================================================
   MOMÔFLIX — script.js (v=439)
   Guia rápido pra manter o PWA sem dor de cabeça:
   - Episódios e fotos vêm de: videos.json
   - Cartas secretas (Easter Egg) vêm de: surprises.json
   - Foto oficial do avatar no Suporte: SuporteOficial.jpg
   - WhatsApp do Suporte: +5551996381984
   - Se mexer em arquivo no GitHub Pages e o celular mostrar versão velha,
     suba o número do CACHE_VERSION (ex.: "v=440").
   ============================================================================ */

const CACHE_VERSION = "v=439"; // DICA: Suba esse número quando atualizar arquivos no GitHub.
const SUPPORT_PHOTO_SRC = "SuporteOficial.jpg"; // DICA: Nome exato da foto do avatar no Suporte.
const WHATSAPP_NUMBER = "5551996381984"; // DICA: Número sem + nem espaços para o link wa.me.

// DICA: Só entra em cena se o videos.json falhar ou estiver vazio.
const FALLBACK_MEDIA = [
  { id: "v1", kind: "EPISÓDIO", title: "✨ Cada momento ao seu lado ✨", type: "video", src: "01.mp4", thumb: "capa.jpg", description: "Um episódio só nosso." },
  { id: "v2", kind: "EPISÓDIO", title: "Em cada clique: você 💗", type: "video", src: "02.mp4", thumb: "capa.jpg", description: "Mais um capítulo favorito." },
  { id: "v3", kind: "EPISÓDIO", title: "Um grande plot twist do meu coração. 🥹❤️", type: "video", src: "03.mp4", thumb: "capa.jpg", description: "A melhor surpresa." }
];

// DICA: Só entra em cena se o surprises.json falhar ou estiver vazio.
const SURPRISE_FALLBACK = [
  { image: "Egg01.jpg", text: "👑 Carta Lendária desbloqueada! Entre todas as conquistas do jogo, tu continuas a ser a minha maior sorte. 💙💚" },
  { image: "Egg02.jpg", text: "👑 Carta Lendária #2: “Você e eu... para sempre.” 💙💚" },
  { image: "Egg03.jpg", text: "👑 Carta Lendária #3: Conexão Eterna ativada. 💙💚" },
  { image: "Egg04.jpg", text: "👑 Carta Lendária #4: “Pra sempre.” 💙💚" },
  { image: "Egg05.jpg", text: "O meu lugar favorito é bem ao teu lado. 💙💚" }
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
let activeEggState = null;
let activeInlineVideo = null;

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
const whatsappBtn = document.querySelector(".whatsapp-btn");

const scrollButtons = Array.from(document.querySelectorAll(".nav-arrow"));

const surpriseBtn = document.getElementById("surpriseBtn");
const surpriseBox = document.getElementById("surpriseBox");
const surprisePhoto = document.getElementById("surprisePhoto");
const surpriseMessage = document.getElementById("surpriseMessage");
const nextSurpriseBtn = document.getElementById("nextSurpriseBtn");
const closeSurpriseBtn = document.getElementById("closeSurpriseBtn");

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
  if (clean === SUPPORT_PHOTO_SRC) return [SUPPORT_PHOTO_SRC];

  const lastSlash = clean.lastIndexOf("/");
  const dir = lastSlash >= 0 ? clean.slice(0, lastSlash + 1) : "";
  const file = lastSlash >= 0 ? clean.slice(lastSlash + 1) : clean;
  const dot = file.lastIndexOf(".");
  const base = dot >= 0 ? file.slice(0, dot) : file;
  const ext = dot >= 0 ? file.slice(dot) : "";
  const digits = base.replace(/\D+/g, "");

  return Array.from(new Set([
    clean,
    `${dir}${file.toLowerCase()}`,
    `${dir}${base.replace(/^ep/i, "")}${ext}`,
    `${dir}${base.replace(/^ep/i, "").toLowerCase()}${ext}`,
    digits ? `${dir}Egg${digits}.jpg` : "",
    digits ? `${dir}egg${digits}.jpg` : "",
    digits ? `${dir}epEgg${digits}.jpg` : ""
  ].filter(Boolean)));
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

function toggleImageZoom(imgEl, scale = 1.65) {
  if (!imgEl) return;
  const zoomed = imgEl.dataset.zoomed === "true";
  if (zoomed) {
    imgEl.dataset.zoomed = "false";
    imgEl.classList.remove("is-zoomed");
    imgEl.style.transform = "";
    imgEl.style.transformOrigin = "";
    imgEl.style.zIndex = "";
    imgEl.style.position = "";
  } else {
    imgEl.dataset.zoomed = "true";
    imgEl.classList.add("is-zoomed");
    imgEl.style.position = "relative";
    imgEl.style.zIndex = "20";
    imgEl.style.transition = "transform 0.2s ease";
    imgEl.style.transformOrigin = "center center";
    imgEl.style.transform = `scale(${scale})`;
  }
}

function stopActiveVideo(resetTime = true) {
  if (!activeInlineVideo) return;
  try {
    activeInlineVideo.pause();
    if (resetTime && activeInlineVideo.readyState > 0) {
      activeInlineVideo.currentTime = 0;
    }
  } catch {}
  activeInlineVideo = null;
}

function isPhotoItem(item) {
  if (item?.type === "photo") return true;
  const src = (item?.src || "").toLowerCase();
  return /\.(jpg|jpeg|png|webp|gif)(\?|$)/.test(src);
}

// DICA: Numera episódios automaticamente conforme a ordem do videos.json (01, 02, 03...).
function getEpisodeLabel(item, episodeNumber) {
  const rawKind = (item?.kind || "").trim();
  if (isPhotoItem(item)) return rawKind || "FOTO";
  if (/\d/.test(rawKind)) return rawKind;
  const num = String(episodeNumber).padStart(2, "0");
  return rawKind ? `${rawKind} ${num}` : `EPISÓDIO ${num}`;
}

function toggleInlineVideo(card, item, safeId) {
  let playerWrap = card.querySelector(".inline-player-wrap");
  let videoEl = card.querySelector("video.inline-video");

  // Se o mesmo vídeo já está aberto, alterna pausar/tocar mantendo o loop.
  if (videoEl && playerWrap && !playerWrap.hidden && videoEl.dataset.src === item.src) {
    if (videoEl.paused) {
      activeInlineVideo = videoEl;
      videoEl.loop = true;
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
    return;
  }

  // Para e reseta qualquer outro vídeo antes de abrir o novo.
  stopActiveVideo(true);
  document.querySelectorAll(".inline-player-wrap").forEach((wrap) => {
    const v = wrap.querySelector("video");
    if (v) {
      v.pause();
      v.removeAttribute("src");
      v.dataset.src = "";
    }
    wrap.hidden = true;
  });

  if (!playerWrap) {
    playerWrap = document.createElement("div");
    playerWrap.className = "inline-player-wrap";
    playerWrap.style.cssText = "width:100%;margin-top:10px;text-align:center;";
    playerWrap.innerHTML = `
      <video class="inline-video" controls playsinline preload="metadata" loop style="display:block;width:100%;max-height:70vh;margin:0 auto;border-radius:14px;background:#03151b;"></video>
      <p class="inline-error" style="display:none;margin:8px 0 0;color:#fca5a5;font-size:0.88rem;"></p>
      <p class="inline-caption" style="margin:10px 0 0;color:#cde8ee;font-size:0.95rem;text-align:center;">${item.description || "Momento especial do MOMÔFLIX."}</p>
    `;
    card.appendChild(playerWrap);
    videoEl = playerWrap.querySelector("video.inline-video");
  }

  const errorEl = playerWrap.querySelector(".inline-error");
  if (errorEl) {
    errorEl.style.display = "none";
    errorEl.textContent = "";
  }

  videoEl.onerror = () => {
    if (errorEl) {
      errorEl.style.display = "block";
      errorEl.textContent = `Não consegui carregar o vídeo: ${item.src}`;
    }
  };

  videoEl.loop = true;
  videoEl.dataset.src = item.src;
  videoEl.src = withVersion(item.src);
  playerWrap.hidden = false;
  card.classList.add("is-expanded");
  activeInlineVideo = videoEl;

  const playPromise = videoEl.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {});
  }

  const recent = readStorageArray(STORAGE_KEYS.recent).filter((id) => id !== safeId);
  recent.unshift(safeId);
  writeStorageArray(STORAGE_KEYS.recent, recent.slice(0, 20));
}

function toggleInlinePhoto(card, item, safeId) {
  let photoWrap = card.querySelector(".inline-photo-wrap");

  if (!photoWrap) {
    photoWrap = document.createElement("div");
    photoWrap.className = "inline-photo-wrap";
    photoWrap.style.cssText = "width:100%;margin-top:10px;text-align:center;";
    photoWrap.innerHTML = `
      <img class="inline-photo" alt="${item.title || "Foto"}" style="display:block;width:100%;max-height:70vh;object-fit:contain;margin:0 auto;border-radius:14px;background:#03151b;cursor:zoom-in;" />
      <p class="inline-caption" style="margin:10px 0 0;color:#cde8ee;font-size:0.95rem;text-align:center;">${item.description || "Momento especial do MOMÔFLIX."}</p>
    `;
    const imgEl = photoWrap.querySelector("img.inline-photo");
    loadImageWithFallback(imgEl, item.src || item.thumb, () => {}, () => {});
    imgEl.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleImageZoom(imgEl, 1.65);
    });
    card.appendChild(photoWrap);
    card.classList.add("is-expanded");
  } else {
    const imgEl = photoWrap.querySelector("img.inline-photo");
    toggleImageZoom(imgEl, 1.65);
  }

  const recent = readStorageArray(STORAGE_KEYS.recent).filter((id) => id !== safeId);
  recent.unshift(safeId);
  writeStorageArray(STORAGE_KEYS.recent, recent.slice(0, 20));
}

function toggleListItem(storageKey, id) {
  const current = readStorageArray(storageKey);
  const updated = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
  writeStorageArray(storageKey, updated);
  renderMediaList();
}

function getItemId(item, index) {
  return item.id || item.src || `item-${index}`;
}

function getFilteredItems() {
  const favorites = readStorageArray(STORAGE_KEYS.favorites);
  let videoCounter = 0;

  const indexed = mediaItems.map((item, index) => {
    const isPhoto = isPhotoItem(item);
    if (!isPhoto) videoCounter += 1;
    return {
      item,
      safeId: getItemId(item, index),
      index,
      kindLabel: getEpisodeLabel(item, videoCounter)
    };
  });

  if (currentTab === "favorites") {
    return indexed.filter(({ safeId }) => favorites.includes(safeId));
  }

  if (currentTab === "recent") {
    return indexed.slice(-3).reverse();
  }

  if (searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    return indexed.filter(({ item, kindLabel }) =>
      (item.title || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      kindLabel.toLowerCase().includes(q)
    );
  }

  return indexed;
}

function renderMediaList() {
  stopActiveVideo(true);
  const likes = readStorageArray(STORAGE_KEYS.likes);
  const favorites = readStorageArray(STORAGE_KEYS.favorites);
  const list = getFilteredItems();

  const titles = {
    videos: "Episódios e fotos",
    recent: "Recentes (3 últimos adicionados)",
    favorites: "Favoritos",
    support: "Suporte"
  };

  listTitle.textContent = titles[currentTab] || "Episódios e fotos";
  itemCount.textContent = `${list.length} ${list.length === 1 ? "item" : "itens"}`;
  mediaList.innerHTML = "";
  mediaList.style.display = "flex";
  mediaList.style.flexDirection = "column";
  mediaList.style.alignItems = "center";
  mediaList.style.gap = "14px";

  if (!list.length) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  list.forEach(({ item, safeId, kindLabel }) => {
    const card = document.createElement("article");
    card.className = "media-card";
    card.style.width = "100%";
    card.style.maxWidth = "680px";
    card.style.flexWrap = "wrap";

    const isLiked = likes.includes(safeId);
    const isFav = favorites.includes(safeId);
    const thumbSrc = withVersion(item.thumb || "capa.jpg");

    card.innerHTML = `
      <img class="thumb" src="${thumbSrc}" alt="${item.title || "Episódio"}" style="cursor:zoom-in;">
      <div class="media-info">
        <span class="kind">${kindLabel}</span>
        <h3>${item.title || "Sem título"}</h3>
        <div class="actions">
          <button type="button" class="action like-btn ${isLiked ? "active" : ""}">${isLiked ? "👍 Curtido" : "👍 Curtir"}</button>
          <button type="button" class="action fav-btn ${isFav ? "active" : ""}">${isFav ? "♥ Favoritado" : "♡ Favoritar"}</button>
          <button type="button" class="action open-btn">Abrir</button>
        </div>
        <div class="expanded-details"><p>${item.description || "Momento especial do MOMÔFLIX."}</p></div>
      </div>
      <button type="button" class="play" aria-label="Reproduzir">▶</button>
    `;

    const thumbImg = card.querySelector("img.thumb");
    thumbImg?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleImageZoom(thumbImg, 2.2);
    });

    card.addEventListener("click", (ev) => {
      if (ev.target.closest(".inline-player-wrap") || ev.target.closest(".inline-photo-wrap")) return;
      if (ev.target.closest(".play") || ev.target.closest(".open-btn")) {
        ev.stopPropagation();
        if (isPhotoItem(item)) {
          toggleInlinePhoto(card, item, safeId);
        } else {
          toggleInlineVideo(card, item, safeId);
        }
        return;
      }
      if (ev.target.closest(".like-btn")) { ev.stopPropagation(); toggleListItem(STORAGE_KEYS.likes, safeId); return; }
      if (ev.target.closest(".fav-btn")) { ev.stopPropagation(); toggleListItem(STORAGE_KEYS.favorites, safeId); return; }
      card.classList.toggle("is-expanded");
    });

    mediaList.appendChild(card);
  });
}

function setActiveTab(tabName) {
  stopActiveVideo(true);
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

function triggerEasterEgg() {
  if (currentTab !== "support") return;
  const item = pickRandomSurpriseItem();
  if (!item) return;

  const imgSrc = item.image || item.photo || "";
  const message = item.text || item.message || "";
  activeEggState = { src: imgSrc, title: "Carta Lendária", caption: message };

  if (surpriseBox) {
    surpriseBox.hidden = false;
    surpriseBtn?.setAttribute("aria-expanded", "true");
  }

  if (surprisePhoto) {
    surprisePhoto.dataset.zoomed = "false";
    surprisePhoto.style.transform = "";
    if (imgSrc) {
      loadImageWithFallback(
        surprisePhoto,
        imgSrc,
        () => { surprisePhoto.hidden = false; },
        () => { surprisePhoto.hidden = true; }
      );
    } else {
      surprisePhoto.hidden = true;
      surprisePhoto.removeAttribute("src");
    }
  }

  if (surpriseMessage) {
    surpriseMessage.textContent = message;
    surpriseMessage.hidden = !message;
  }
}

function extractArrayFromJson(data) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    for (const key of ["items", "episodes", "videos", "surprises", "data"]) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  return [];
}

async function loadMediaJson() {
  try {
    const res = await fetch(withVersion("videos.json"), { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = extractArrayFromJson(data);
    if (list.length) {
      mediaItems = list;
      return;
    }
  } catch (err) {
    console.warn("Falha ao ler videos.json:", err);
  }
  mediaItems = FALLBACK_MEDIA;
}

async function loadSurprisesJson() {
  for (const file of ["surprises.json", "Surprise.json"]) {
    try {
      const res = await fetch(withVersion(file), { cache: "no-store" });
      if (!res.ok) continue;
      const data = await res.json();
      const list = extractArrayFromJson(data);
      if (list.length) {
        surprises = list;
        surpriseBag = [];
        return;
      }
    } catch (err) {
      console.warn(`Falha ao ler ${file}:`, err);
    }
  }
  surprises = SURPRISE_FALLBACK;
  surpriseBag = [];
}

function scrollPageTo(y) {
  try {
    window.scrollTo({ top: y, behavior: "smooth" });
  } catch {
    window.scrollTo(0, y);
  }
  document.documentElement.scrollTop = y;
  document.body.scrollTop = y;
}

scrollButtons.forEach((btn, idx) => {
  const label = (btn.textContent || "").trim();
  const isUp = label.includes("↑") || label.includes("▲") || idx === 0;
  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    if (isUp) {
      scrollPageTo(0);
    } else {
      const bottom = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight
      );
      scrollPageTo(bottom);
    }
  });
});

if (whatsappBtn) {
  const msg = encodeURIComponent("Oi, amô! Vim pelo MOMÔFLIX 💙💚");
  whatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
  whatsappBtn.target = "_blank";
  whatsappBtn.rel = "noopener noreferrer";
}

tabs.forEach((btn) => btn.addEventListener("click", () => setActiveTab(btn.dataset.tab)));
searchBox.addEventListener("input", (e) => {
  searchQuery = e.target.value || "";
  renderMediaList();
});

if (hero && heroPhoto) {
  heroPhoto.style.cursor = "zoom-in";
  heroPhoto.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleImageZoom(heroPhoto, 1.35);
  });
}

if (supportPhoto) {
  supportPhoto.src = withVersion(SUPPORT_PHOTO_SRC);
  supportPhoto.dataset.resolvedSrc = SUPPORT_PHOTO_SRC;
  supportPhoto.hidden = false;
  supportPhoto.style.cursor = "zoom-in";
  supportPhoto.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleImageZoom(supportPhoto, 1.75);
  });
}

if (surpriseBtn) surpriseBtn.addEventListener("click", triggerEasterEgg);
if (nextSurpriseBtn) nextSurpriseBtn.addEventListener("click", triggerEasterEgg);

if (closeSurpriseBtn && surpriseBox) {
  closeSurpriseBtn.addEventListener("click", () => {
    surpriseBox.hidden = true;
    surpriseBtn?.setAttribute("aria-expanded", "false");
    if (surpriseMessage) {
      surpriseMessage.textContent = "";
      surpriseMessage.hidden = true;
    }
    if (surprisePhoto) {
      surprisePhoto.dataset.zoomed = "false";
      surprisePhoto.style.transform = "";
    }
  });
}

if (surprisePhoto) {
  surprisePhoto.addEventListener("click", (e) => {
    if (currentTab !== "support") return;
    e.stopPropagation();
    toggleImageZoom(surprisePhoto, 1.65);
  });
}

(async function init() {
  await Promise.all([loadMediaJson(), loadSurprisesJson()]);
  renderMediaList();
})();
