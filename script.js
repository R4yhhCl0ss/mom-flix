/* ============================================================================
   MOMÔFLIX — script.js (v=439)
   Guia rápido pra manter o PWA sem dor de cabeça:
   - Episódios e fotos vêm de: videos.json (aceita "url" ou "src", "image" ou "thumb")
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
  { id: "v1", kind: "EPISÓDIO", title: "✨ Cada momento ao seu lado ✨", type: "video", url: "01.mp4", image: "capa.jpg", description: "Um episódio só nosso." },
  { id: "v2", kind: "EPISÓDIO", title: "Em cada clique: você 💗", type: "video", url: "02.mp4", image: "capa.jpg", description: "Mais um capítulo favorito." },
  { id: "v3", kind: "EPISÓDIO", title: "Um grande plot twist do meu coração. 🥹❤️", type: "video", url: "03.mp4", image: "capa.jpg", description: "A melhor surpresa." }
];

// DICA: Só entra em cena se o surprises.json falhar ou estiver vazio.
const SURPRISE_FALLBACK = [
  { image: "Egg01.jpg", text: "👑 Carta Lendária desbloqueada! Entre todas as conquistas do jogo, tu continuas a ser a minha maior sorte. 💙💚" },
  { image: "Egg02.jpg", text: "👑 Carta Lendária #2: “Você e eu... para sempre.” 💙💚" },
  { image: "Egg03.jpg", text: "👑 Carta Lendária #3: Conexão Eterna ativada. 💙💚" },
  { image: "Egg04.jpg", text: "👑 Carta Lendária #4: “Pra sempre.” 💙💚" },
  { image: "epEgg05.jpg", text: "O meu lugar favorito é bem ao teu lado. 💙💚" }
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

// Painel grande usado APENAS para abrir a carta do Easter Egg (sem zoom, só tamanho grande + texto embaixo).
let eggViewer = document.getElementById("eggViewer");
let eggViewerTitle = null;
let eggViewerPhoto = null;
let eggViewerCaption = null;
let eggViewerNextBtn = null;
let eggViewerCloseBtn = null;

function ensureEggViewer() {
  if (eggViewer) return;
  eggViewer = document.createElement("div");
  eggViewer.id = "eggViewer";
  eggViewer.hidden = true;
  eggViewer.style.cssText = [
    "position:fixed",
    "inset:0",
    "z-index:80",
    "background:rgba(2,12,16,0.92)",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    "padding:14px",
    "overflow-y:auto"
  ].join(";");

  eggViewer.innerHTML = `
    <div style="width:min(96vw,720px);max-height:94dvh;overflow-y:auto;background:#051c24;border:2px solid rgba(52,211,153,0.65);border-radius:18px;padding:16px;box-shadow:0 0 36px rgba(14,165,233,0.3);text-align:center;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;">
        <strong id="eggViewerTitle" style="color:#e9f6f8;font-size:1rem;">Carta Lendária</strong>
        <button id="eggViewerCloseTop" type="button" class="player-close" aria-label="Fechar">✕</button>
      </div>
      <img id="eggViewerPhoto" alt="Carta Lendária" style="display:block;width:100%;max-height:68dvh;object-fit:contain;border-radius:14px;background:#03151b;margin:0 auto;" />
      <p id="eggViewerCaption" class="modal-caption" style="margin-top:12px;" hidden></p>
      <div class="modal-egg-actions" style="margin-top:12px;">
        <button id="eggViewerNextBtn" type="button" class="surprise-next">✨ Outra Surpresa</button>
        <button id="eggViewerCloseBtn" type="button" class="surprise-close">Fechar</button>
      </div>
    </div>
  `;

  document.body.appendChild(eggViewer);

  eggViewerTitle = document.getElementById("eggViewerTitle");
  eggViewerPhoto = document.getElementById("eggViewerPhoto");
  eggViewerCaption = document.getElementById("eggViewerCaption");
  eggViewerNextBtn = document.getElementById("eggViewerNextBtn");
  eggViewerCloseBtn = document.getElementById("eggViewerCloseBtn");
  const closeTop = document.getElementById("eggViewerCloseTop");

  eggViewer.addEventListener("click", (e) => {
    if (e.target === eggViewer) closeEggViewer();
  });
  closeTop?.addEventListener("click", closeEggViewer);
  eggViewerCloseBtn?.addEventListener("click", closeEggViewer);
  eggViewerNextBtn?.addEventListener("click", () => {
    if (currentTab === "support") triggerEasterEgg();
  });
}

function openEggViewer(src, title, caption) {
  ensureEggViewer();
  if (!eggViewer || !eggViewerPhoto) return;

  if (eggViewerTitle) eggViewerTitle.textContent = title || "Carta Lendária";
  if (eggViewerCaption) {
    eggViewerCaption.textContent = caption || "";
    eggViewerCaption.hidden = !caption;
  }

  eggViewer.hidden = false;
  if (src) {
    loadImageWithFallback(
      eggViewerPhoto,
      src,
      () => { eggViewerPhoto.hidden = false; },
      () => { eggViewerPhoto.hidden = true; }
    );
  } else {
    eggViewerPhoto.hidden = true;
    eggViewerPhoto.removeAttribute("src");
  }
}

// Fecha o painel grande e deixa a imagem aparecendo atrás no Suporte SEM os escritos embaixo.
function closeEggViewer() {
  if (eggViewer) eggViewer.hidden = true;
  if (currentTab === "support" && activeEggState?.src && surpriseBox && surprisePhoto) {
    surpriseBox.hidden = false;
    surpriseBtn?.setAttribute("aria-expanded", "true");
    if (surpriseMessage) {
      surpriseMessage.textContent = "";
      surpriseMessage.hidden = true;
    }
    loadImageWithFallback(
      surprisePhoto,
      activeEggState.src,
      () => { surprisePhoto.hidden = false; },
      () => { surprisePhoto.hidden = true; }
    );
  }
}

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

function getMediaSrc(item) {
  return item?.src || item?.url || item?.video || item?.file || "";
}

function getMediaThumb(item) {
  return item?.thumb || item?.image || item?.poster || "capa.jpg";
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

// DICA: Cresce a imagem de verdade (sem zoom/scale) ao clicar; clicar de novo volta ao tamanho normal.
function toggleGrowImage(imgEl, mode = "photo") {
  if (!imgEl) return;
  const expanded = imgEl.dataset.grown === "true";

  if (!expanded) {
    imgEl.dataset.prevStyle = imgEl.getAttribute("style") || "";
    imgEl.dataset.grown = "true";

    if (mode === "avatar") {
      imgEl.style.width = "240px";
      imgEl.style.height = "240px";
      imgEl.style.maxWidth = "85vw";
      imgEl.style.maxHeight = "85vw";
    } else if (mode === "hero") {
      imgEl.style.height = "380px";
      imgEl.style.maxHeight = "65vh";
    } else {
      imgEl.style.width = "100%";
      imgEl.style.maxWidth = "100%";
      imgEl.style.height = "auto";
      imgEl.style.maxHeight = "82vh";
      imgEl.style.objectFit = "contain";
    }
  } else {
    imgEl.dataset.grown = "false";
    imgEl.setAttribute("style", imgEl.dataset.prevStyle || "");
    if (mode === "avatar") imgEl.style.cursor = "pointer";
    if (mode === "hero") imgEl.style.cursor = "pointer";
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
  const src = getMediaSrc(item).toLowerCase();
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
  const videoSrc = getMediaSrc(item);
  let playerWrap = card.querySelector(".inline-player-wrap");
  let videoEl = card.querySelector("video.inline-video");

  if (videoEl && playerWrap && !playerWrap.hidden && videoEl.dataset.src === videoSrc) {
    if (videoEl.paused) {
      activeInlineVideo = videoEl;
      videoEl.loop = true;
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
    return;
  }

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
      errorEl.textContent = `Não consegui carregar o vídeo: ${videoSrc}`;
    }
  };

  videoEl.loop = true;
  videoEl.dataset.src = videoSrc;
  videoEl.src = withVersion(videoSrc);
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
  const photoSrc = getMediaSrc(item) || getMediaThumb(item);
  let photoWrap = card.querySelector(".inline-photo-wrap");

  if (!photoWrap) {
    photoWrap = document.createElement("div");
    photoWrap.className = "inline-photo-wrap";
    photoWrap.style.cssText = "width:100%;margin-top:10px;text-align:center;";
    photoWrap.innerHTML = `
      <img class="inline-photo" alt="${item.title || "Foto"}" style="display:block;width:100%;max-height:70vh;object-fit:contain;margin:0 auto;border-radius:14px;background:#03151b;cursor:pointer;" />
      <p class="inline-caption" style="margin:10px 0 0;color:#cde8ee;font-size:0.95rem;text-align:center;">${item.description || "Momento especial do MOMÔFLIX."}</p>
    `;
    const imgEl = photoWrap.querySelector("img.inline-photo");
    loadImageWithFallback(imgEl, photoSrc, () => {}, () => {});
    imgEl.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleGrowImage(imgEl, "photo");
    });
    card.appendChild(photoWrap);
    card.classList.add("is-expanded");
  } else {
    const imgEl = photoWrap.querySelector("img.inline-photo");
    toggleGrowImage(imgEl, "photo");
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
  return item.id || getMediaSrc(item) || `item-${index}`;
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
    const thumbSrc = withVersion(getMediaThumb(item));

    card.innerHTML = `
      <img class="thumb" src="${thumbSrc}" alt="${item.title || "Episódio"}" style="cursor:pointer;">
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
      toggleGrowImage(thumbImg, "photo");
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

  if (surprisePhoto && imgSrc) {
    loadImageWithFallback(
      surprisePhoto,
      imgSrc,
      () => { surprisePhoto.hidden = false; },
      () => { surprisePhoto.hidden = true; }
    );
  }

  // Abre grande (sem zoom) com a escrita embaixo.
  openEggViewer(imgSrc, "Carta Lendária", message);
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
  heroPhoto.style.cursor = "pointer";
  heroPhoto.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleGrowImage(heroPhoto, "hero");
  });
}

if (supportPhoto) {
  supportPhoto.src = withVersion(SUPPORT_PHOTO_SRC);
  supportPhoto.dataset.resolvedSrc = SUPPORT_PHOTO_SRC;
  supportPhoto.hidden = false;
  supportPhoto.style.cursor = "pointer";
  supportPhoto.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleGrowImage(supportPhoto, "avatar");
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
  });
}

// Nos Easter Eggs: clicar na foto abre grande (sem zoom), e ao fechar ela continua atrás sem texto.
if (surprisePhoto) {
  surprisePhoto.style.cursor = "pointer";
  surprisePhoto.addEventListener("click", (e) => {
    if (currentTab !== "support") return;
    e.stopPropagation();
    if (activeEggState) {
      openEggViewer(activeEggState.src, activeEggState.title, activeEggState.caption);
    } else {
      const src = surprisePhoto.dataset.resolvedSrc || SUPPORT_PHOTO_SRC;
      openEggViewer(src, "Carta Lendária", surpriseMessage?.textContent || "");
    }
  });
}

(async function init() {
  await Promise.all([loadMediaJson(), loadSurprisesJson()]);
  renderMediaList();
})();
