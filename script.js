/* ============================================================================
   MOMÔFLIX — script.js (v=437)
   Guia rápido pra manter o PWA sem dor de cabeça:
   - Episódios e fotos vêm de: videos.json
   - Cartas secretas (Easter Egg) vêm de: surprises.json
   - Foto oficial do avatar no Suporte: SuporteOficial.jpg
   - Se mexer em arquivo no GitHub Pages e o celular mostrar versão velha,
     suba o número do CACHE_VERSION (ex.: "v=438").
   ============================================================================ */

const CACHE_VERSION = "v=437"; // DICA: Suba esse número quando atualizar arquivos no GitHub.
const SUPPORT_PHOTO_SRC = "SuporteOficial.jpg"; // DICA: Nome exato da foto do avatar no Suporte.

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
let activeInlineVideo = null; // Guarda o <video> que está tocando no feed pra pausar/reiniciar ao trocar.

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

const scrollButtons = Array.from(document.querySelectorAll(".nav-arrows .nav-arrow"));

const surpriseBtn = document.getElementById("surpriseBtn");
const surpriseBox = document.getElementById("surpriseBox");
const surprisePhoto = document.getElementById("surprisePhoto");
const surpriseMessage = document.getElementById("surpriseMessage");
const nextSurpriseBtn = document.getElementById("nextSurpriseBtn");
const closeSurpriseBtn = document.getElementById("closeSurpriseBtn");

// Seção criada no fim da página para abrir imagens grandes rolando para baixo (sem modal em cima).
let bottomShowcase = document.getElementById("bottomShowcase");
let bottomShowcaseTitle = null;
let bottomShowcasePhoto = null;
let bottomShowcaseCaption = null;
let bottomShowcaseEggActions = null;
let bottomShowcaseNextBtn = null;
let bottomShowcaseCloseBtn = null;

function ensureBottomShowcase() {
  if (bottomShowcase) return;
  const page = document.querySelector(".page") || document.body;
  const footer = document.querySelector("footer");

  bottomShowcase = document.createElement("section");
  bottomShowcase.id = "bottomShowcase";
  bottomShowcase.className = "bottom-showcase";
  bottomShowcase.hidden = true;
  bottomShowcase.style.cssText = [
    "margin-top: 20px",
    "padding: 16px",
    "border-radius: 18px",
    "background: #07222b",
    "border: 1px solid rgba(52, 211, 153, 0.35)",
    "text-align: center"
  ].join(";");

  bottomShowcase.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;">
      <h3 id="bottomShowcaseTitle" style="margin:0;font-size:1rem;color:#e9f6f8;">Visualização</h3>
      <button id="bottomShowcaseCloseBtn" type="button" class="surprise-close" style="width:auto;padding:8px 14px;">Fechar</button>
    </div>
    <img id="bottomShowcasePhoto" alt="Imagem ampliada" style="display:block;width:100%;max-height:78vh;object-fit:contain;border-radius:14px;background:#03151b;margin:0 auto;" />
    <p id="bottomShowcaseCaption" class="modal-caption" style="margin-top:12px;" hidden></p>
    <div id="bottomShowcaseEggActions" class="modal-egg-actions" style="margin-top:12px;" hidden>
      <button id="bottomShowcaseNextBtn" type="button" class="surprise-next">✨ Outra Surpresa</button>
      <button id="bottomShowcaseEggCloseBtn" type="button" class="surprise-close">Fechar</button>
    </div>
  `;

  if (footer && footer.parentNode === page) {
    page.insertBefore(bottomShowcase, footer);
  } else {
    page.appendChild(bottomShowcase);
  }

  bottomShowcaseTitle = document.getElementById("bottomShowcaseTitle");
  bottomShowcasePhoto = document.getElementById("bottomShowcasePhoto");
  bottomShowcaseCaption = document.getElementById("bottomShowcaseCaption");
  bottomShowcaseEggActions = document.getElementById("bottomShowcaseEggActions");
  bottomShowcaseNextBtn = document.getElementById("bottomShowcaseNextBtn");
  bottomShowcaseCloseBtn = document.getElementById("bottomShowcaseCloseBtn");
  const eggCloseBtn = document.getElementById("bottomShowcaseEggCloseBtn");

  bottomShowcaseCloseBtn?.addEventListener("click", closeBottomShowcase);
  eggCloseBtn?.addEventListener("click", closeBottomShowcase);
  bottomShowcaseNextBtn?.addEventListener("click", () => {
    if (currentTab === "support") triggerEasterEgg();
  });
}

function closeBottomShowcase() {
  if (!bottomShowcase) return;
  const wasEgg = Boolean(bottomShowcase.dataset.isEgg === "true");
  bottomShowcase.hidden = true;
  bottomShowcase.dataset.isEgg = "false";

  if (wasEgg && currentTab === "support" && activeEggState?.src && surpriseBox && surprisePhoto) {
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

function openAtBottom(src, title, caption = "", isEasterEgg = false) {
  ensureBottomShowcase();
  if (!bottomShowcase || !bottomShowcasePhoto) return;

  bottomShowcase.dataset.isEgg = isEasterEgg ? "true" : "false";
  if (bottomShowcaseTitle) bottomShowcaseTitle.textContent = title || "Visualização";

  if (bottomShowcaseCaption) {
    bottomShowcaseCaption.textContent = caption || "";
    bottomShowcaseCaption.hidden = !caption;
  }

  if (bottomShowcaseEggActions) {
    bottomShowcaseEggActions.hidden = !isEasterEgg;
    bottomShowcaseEggActions.style.display = isEasterEgg ? "grid" : "none";
  }

  bottomShowcase.hidden = false;

  if (!src) {
    bottomShowcasePhoto.hidden = true;
  } else {
    loadImageWithFallback(
      bottomShowcasePhoto,
      src,
      () => { bottomShowcasePhoto.hidden = false; },
      () => {
        bottomShowcasePhoto.hidden = true;
        if (bottomShowcaseCaption) {
          bottomShowcaseCaption.textContent = `${caption || title || "Imagem"}\n[Não achei a imagem: ${src}]`;
          bottomShowcaseCaption.hidden = false;
        }
      }
    );
  }

  bottomShowcase.scrollIntoView({ behavior: "smooth", block: "start" });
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

function stopActiveVideo(resetTime = true) {
  if (!activeInlineVideo) return;
  try {
    activeInlineVideo.pause();
    if (resetTime) activeInlineVideo.currentTime = 0;
  } catch {}
  activeInlineVideo = null;
}

function toggleInlineVideo(card, item, safeId) {
  let playerWrap = card.querySelector(".inline-player-wrap");
  const existingVideo = card.querySelector("video.inline-video");

  // Se o mesmo vídeo já está aberto, alterna pausar/tocar sem perder o loop.
  if (existingVideo && playerWrap && !playerWrap.hidden) {
    if (existingVideo.paused) {
      stopActiveVideo(true);
      existingVideo.loop = true;
      activeInlineVideo = existingVideo;
      existingVideo.play().catch(() => {});
    } else {
      existingVideo.pause();
    }
    return;
  }

  // Para e reseta qualquer outro vídeo antes de abrir o novo.
  stopActiveVideo(true);
  document.querySelectorAll(".inline-player-wrap").forEach((wrap) => {
    const v = wrap.querySelector("video");
    if (v) {
      v.pause();
      v.currentTime = 0;
      v.removeAttribute("src");
      v.load();
    }
    wrap.hidden = true;
  });

  if (!playerWrap) {
    playerWrap = document.createElement("div");
    playerWrap.className = "inline-player-wrap";
    playerWrap.style.cssText = "width:100%;margin-top:10px;text-align:center;";
    playerWrap.innerHTML = `
      <video class="inline-video" controls playsinline loop style="display:block;width:100%;max-height:70vh;margin:0 auto;border-radius:14px;background:#03151b;"></video>
      <p class="inline-caption" style="margin:10px 0 0;color:#cde8ee;font-size:0.95rem;text-align:center;">${item.description || "Momento especial do MOMÔFLIX."}</p>
    `;
    card.appendChild(playerWrap);
  }

  const videoEl = playerWrap.querySelector("video.inline-video");
  videoEl.loop = true;
  videoEl.currentTime = 0;
  videoEl.src = withVersion(item.src);
  videoEl.load();
  playerWrap.hidden = false;
  card.classList.add("is-expanded");
  activeInlineVideo = videoEl;
  videoEl.play().catch(() => {});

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
  const indexed = mediaItems.map((item, index) => ({ item, safeId: getItemId(item, index), index }));

  if (currentTab === "favorites") {
    return indexed.filter(({ safeId }) => favorites.includes(safeId));
  }

  // Em "Recente", mostra os 3 últimos adicionados no videos.json.
  if (currentTab === "recent") {
    return indexed.slice(-3).reverse();
  }

  if (searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    return indexed.filter(({ item }) =>
      (item.title || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      (item.kind || "").toLowerCase().includes(q)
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

  list.forEach(({ item, safeId }) => {
    const card = document.createElement("article");
    card.className = "media-card";
    card.style.width = "100%";
    card.style.maxWidth = "680px";
    card.style.flexWrap = "wrap";

    const isLiked = likes.includes(safeId);
    const isFav = favorites.includes(safeId);
    const thumbSrc = withVersion(item.thumb || "capa.jpg");

    card.innerHTML = `
      <img class="thumb" src="${thumbSrc}" alt="${item.title || "Episódio"}">
      <div class="media-info">
        <span class="kind">${item.kind || "EPISÓDIO"}</span>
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

    card.addEventListener("click", (ev) => {
      if (ev.target.closest(".inline-player-wrap")) return;
      if (ev.target.closest(".play") || ev.target.closest(".open-btn")) {
        ev.stopPropagation();
        if (item.type === "photo") {
          openAtBottom(item.src || item.thumb, item.title, item.description || "", false);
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
  if (surpriseMessage) {
    surpriseMessage.textContent = "";
    surpriseMessage.hidden = true;
  }

  if (imgSrc && surprisePhoto) {
    loadImageWithFallback(
      surprisePhoto,
      imgSrc,
      () => { surprisePhoto.hidden = false; },
      () => { surprisePhoto.hidden = true; }
    );
  }

  // Abre grande lá embaixo, rolando a tela até lá, com a escrita embaixo.
  openAtBottom(imgSrc, "Carta Lendária", message, true);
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

scrollButtons.forEach((btn) => {
  const label = (btn.textContent || "").trim();
  if (label.includes("↑")) {
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  } else if (label.includes("↓")) {
    btn.addEventListener("click", () => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
  }
});

tabs.forEach((btn) => btn.addEventListener("click", () => setActiveTab(btn.dataset.tab)));
searchBox.addEventListener("input", (e) => {
  searchQuery = e.target.value || "";
  renderMediaList();
});

if (hero) {
  hero.addEventListener("click", (e) => {
    if (e.target.closest(".round-icon")) return;
    const src = heroPhoto ? heroPhoto.getAttribute("src") || "capa.jpg" : "capa.jpg";
    openAtBottom(src.split("?")[0], "Capa do MOMÔFLIX", "", false);
  });
}

if (supportPhoto) {
  supportPhoto.src = withVersion(SUPPORT_PHOTO_SRC);
  supportPhoto.dataset.resolvedSrc = SUPPORT_PHOTO_SRC;
  supportPhoto.hidden = false;
  supportPhoto.addEventListener("click", () => {
    const resolved = supportPhoto.dataset.resolvedSrc || SUPPORT_PHOTO_SRC;
    openAtBottom(resolved, "Seu amô • Suporte", "", false);
  });
}

if (surpriseBtn) surpriseBtn.addEventListener("click", triggerEasterEgg);
if (nextSurpriseBtn) nextSurpriseBtn.addEventListener("click", triggerEasterEgg);

if (closeSurpriseBtn && surpriseBox) {
  closeSurpriseBtn.addEventListener("click", () => {
    surpriseBox.hidden = true;
    surpriseBtn?.setAttribute("aria-expanded", "false");
  });
}

if (surprisePhoto) {
  surprisePhoto.addEventListener("click", () => {
    if (currentTab !== "support" || !activeEggState) return;
    openAtBottom(activeEggState.src, activeEggState.title, activeEggState.caption, true);
  });
}

(async function init() {
  await Promise.all([loadMediaJson(), loadSurprisesJson()]);
  renderMediaList();
})();
