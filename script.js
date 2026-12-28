/* ============================================================================
   MOMÔFLIX — script.js (v=436)
   Guia rápido pra manter o PWA sem dor de cabeça:
   - Episódios e fotos vêm de: videos.json
   - Cartas secretas (Easter Egg) vêm de: surprises.json
   - Foto oficial do avatar no Suporte: SuporteOficial.jpg
   - Se mexer em arquivo no GitHub Pages e o celular mostrar versão velha,
     suba o número do CACHE_VERSION (ex.: "v=437") e atualize o ?v= no index.html.
   ============================================================================ */

const CACHE_VERSION = "v=436"; // DICA: Troque este valor quando atualizar arquivos no GitHub pra furar o cache do PWA.
const SUPPORT_PHOTO_SRC = "SuporteOficial.jpg"; // DICA: Nome exato da foto do avatar na aba Suporte (respeite maiúsculas/minúsculas).

// DICA: Só entra em cena se o videos.json falhar ou estiver vazio (não apague, serve de salva-vidas).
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

// DICA: Onde o navegador salva curtidas, favoritos e histórico local (não mexe no GitHub).
const STORAGE_KEYS = {
  likes: "momoflix_likes_v1",
  favorites: "momoflix_favorites_v1",
  recent: "momoflix_recent_v1"
};

let mediaItems = []; // Guarda os itens carregados do videos.json.
let surprises = []; // Guarda as cartas carregadas do surprises.json.
let currentTab = "videos"; // Aba atual: "videos", "recent", "favorites" ou "support".
let searchQuery = ""; // Texto digitado na barra de busca.
let surpriseBag = []; // Sacola embaralhada pra não repetir carta seguida.
let lastSurpriseKey = ""; // Evita sortear exatamente a mesma carta duas vezes seguidas.
let activeEggState = null; // Guarda { src, title, caption } da carta aberta pra deixar atrás ao fechar o modal.

// Referências dos elementos do index.html (se mudar um id lá, tem que atualizar aqui).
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

// Lê arrays do localStorage sem quebrar o app se o JSON estiver corrompido.
function readStorageArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Salva arrays no localStorage.
function writeStorageArray(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// Adiciona ?v=436 (ou &v=436) nos arquivos pra evitar cache antigo.
function withVersion(url) {
  if (!url) return "";
  return url.includes("?") ? `${url}&${CACHE_VERSION}` : `${url}?${CACHE_VERSION}`;
}

// DICA: Ajuda no GitHub Pages (que diferencia maiúscula/minúscula) a achar variações do nome da imagem.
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

// Testa os nomes candidatos até a imagem carregar de verdade.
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

// Controla se o modal está em modo Easter Egg (com botões embaixo) ou modo normal (vídeo/foto).
function setModalEggMode(enabled) {
  const active = Boolean(enabled);
  if (modalEggActions) {
    modalEggActions.hidden = !active;
    modalEggActions.style.display = active ? "grid" : "none";
  }
  if (playerBox) {
    playerBox.classList.toggle("is-poster-modal", active);
  }
}

// Abre foto ou carta grande no modal (com zoom ao clicar na foto).
function openPhotoModal(src, title, caption = "", isEasterEgg = false) {
  videoPlayer.pause();
  videoPlayer.currentTime = 0;
  videoPlayer.loop = false;
  videoPlayer.removeAttribute("src");
  videoPlayer.hidden = true;

  photoPlayer.classList.remove("is-zoomed");
  photoPlayer.alt = title || "Imagem";
  photoPlayer.hidden = false;

  if (modalCaption) {
    modalCaption.textContent = caption || "";
    modalCaption.hidden = !caption;
  }
  setModalEggMode(isEasterEgg);

  playerTitle.textContent = title || "Visualização";
  playerModal.hidden = false;

  if (!src) {
    photoPlayer.hidden = true;
    return;
  }

  loadImageWithFallback(
    photoPlayer,
    src,
    () => { photoPlayer.hidden = false; },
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

// Abre vídeo: loop infinito, começa do zero ao trocar, e NUNCA mostra botões de surpresa.
function openVideoModal(item) {
  photoPlayer.hidden = true;
  photoPlayer.removeAttribute("src");
  photoPlayer.classList.remove("is-zoomed");
  if (modalCaption) {
    modalCaption.textContent = "";
    modalCaption.hidden = true;
  }
  setModalEggMode(false);

  videoPlayer.pause();
  videoPlayer.currentTime = 0;
  videoPlayer.hidden = false;
  videoPlayer.loop = true;
  videoPlayer.src = withVersion(item.src);
  videoPlayer.load();
  videoPlayer.play().catch(() => {});

  playerTitle.textContent = item.title || "Episódio";
  playerModal.hidden = false;

  const recent = readStorageArray(STORAGE_KEYS.recent).filter((id) => id !== item.id);
  recent.unshift(item.id);
  writeStorageArray(STORAGE_KEYS.recent, recent.slice(0, 20));
}

// Fecha o modal. Se era Easter Egg, deixa a foto aparecendo atrás no Suporte SEM a escrita embaixo.
function closeModal() {
  const wasEgg = Boolean(playerBox?.classList.contains("is-poster-modal"));

  playerModal.hidden = true;
  videoPlayer.pause();
  videoPlayer.currentTime = 0;
  videoPlayer.loop = false;
  videoPlayer.removeAttribute("src");

  photoPlayer.removeAttribute("src");
  photoPlayer.classList.remove("is-zoomed");
  if (modalCaption) {
    modalCaption.textContent = "";
    modalCaption.hidden = true;
  }
  setModalEggMode(false);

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

// Alterna curtir ou favoritar no celular/navegador.
function toggleListItem(storageKey, id) {
  const current = readStorageArray(storageKey);
  const updated = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
  writeStorageArray(storageKey, updated);
  renderMediaList();
}

// DICA: Garante um ID único mesmo se você esquecer de colocar "id" nos 3 últimos itens do videos.json.
function getItemId(item, index) {
  return item.id || item.src || `item-${index}`;
}

// Filtra os itens conforme a aba e a busca.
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

// Desenha os cartões de episódios e fotos na tela.
function renderMediaList() {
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

  if (!list.length) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  list.forEach(({ item, safeId }) => {
    const card = document.createElement("article");
    card.className = "media-card";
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
      if (ev.target.closest(".play") || ev.target.closest(".open-btn")) {
        ev.stopPropagation();
        if (item.type === "photo") openPhotoModal(item.src || item.thumb, item.title, item.description || "", false);
        else openVideoModal({ ...item, id: safeId });
        return;
      }
      if (ev.target.closest(".like-btn")) { ev.stopPropagation(); toggleListItem(STORAGE_KEYS.likes, safeId); return; }
      if (ev.target.closest(".fav-btn")) { ev.stopPropagation(); toggleListItem(STORAGE_KEYS.favorites, safeId); return; }
      card.classList.toggle("is-expanded");
    });

    mediaList.appendChild(card);
  });
}

// Troca de aba.
function setActiveTab(tabName) {
  currentTab = tabName;
  tabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tabName));
  const isSupport = tabName === "support";
  contentSection.hidden = isSupport;
  supportSection.hidden = !isSupport;
  if (!isSupport) renderMediaList();
}

// Funções do Easter Egg (exclusivo da aba Suporte).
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

  // Já abre grande com a escrita embaixo ao clicar no botão.
  openPhotoModal(imgSrc, "Carta Lendária", message, true);
}

// Aceita JSON em formato de array direto [...] ou dentro de { items: [...] } / { surprises: [...] }.
function extractArrayFromJson(data) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    for (const key of ["items", "episodes", "videos", "surprises", "data"]) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  return [];
}

// DICA: Lê os episódios e fotos do arquivo videos.json.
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
    console.warn("Falha ao ler videos.json (verifique vírgulas/aspas):", err);
  }
  mediaItems = FALLBACK_MEDIA;
}

// DICA: Lê as cartas do Easter Egg do arquivo surprises.json.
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
      console.warn(`Falha ao ler ${file} (verifique vírgulas/aspas):`, err);
    }
  }
  surprises = SURPRISE_FALLBACK;
  surpriseBag = [];
}

// DICA: Botões flutuantes de subir (↑) e descer (↓) a página.
scrollButtons.forEach((btn) => {
  const label = (btn.textContent || "").trim();
  if (label.includes("↑")) {
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  } else if (label.includes("↓")) {
    btn.addEventListener("click", () => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
  }
});

// Eventos de navegação e busca.
tabs.forEach((btn) => btn.addEventListener("click", () => setActiveTab(btn.dataset.tab)));
searchBox.addEventListener("input", (e) => {
  searchQuery = e.target.value || "";
  renderMediaList();
});

// Capa (sem modo surpresa).
if (hero) {
  hero.addEventListener("click", (e) => {
    if (e.target.closest(".round-icon")) return;
    const src = heroPhoto ? heroPhoto.getAttribute("src") || "capa.jpg" : "capa.jpg";
    openPhotoModal(src.split("?")[0], "Capa do MOMÔFLIX", "", false);
  });
}

// Avatar do Suporte: clicar em cima abre grande no modal (e clicar na foto aberta aplica zoom).
if (supportPhoto) {
  supportPhoto.src = withVersion(SUPPORT_PHOTO_SRC);
  supportPhoto.dataset.resolvedSrc = SUPPORT_PHOTO_SRC;
  supportPhoto.hidden = false;
  supportPhoto.addEventListener("click", () => {
    const resolved = supportPhoto.dataset.resolvedSrc || SUPPORT_PHOTO_SRC;
    openPhotoModal(resolved, "Seu amô • Suporte", "", false);
  });
}

// Botões do Easter Egg (só funcionam no Suporte).
if (surpriseBtn) surpriseBtn.addEventListener("click", triggerEasterEgg);
if (nextSurpriseBtn) nextSurpriseBtn.addEventListener("click", triggerEasterEgg);
if (modalNextEggBtn) modalNextEggBtn.addEventListener("click", triggerEasterEgg);

if (closeSurpriseBtn && surpriseBox) {
  closeSurpriseBtn.addEventListener("click", () => {
    surpriseBox.hidden = true;
    surpriseBtn?.setAttribute("aria-expanded", "false");
  });
}

if (modalCloseEggBtn) modalCloseEggBtn.addEventListener("click", closeModal);

// Clicar na foto do Easter Egg atrás abre ela grande de novo com a escrita embaixo.
if (surprisePhoto) {
  surprisePhoto.addEventListener("click", () => {
    if (currentTab !== "support" || !activeEggState) return;
    openPhotoModal(activeEggState.src, activeEggState.title, activeEggState.caption, true);
  });
}

// Fechar modal e alternar zoom na foto aberta.
if (closePlayerBtn) closePlayerBtn.addEventListener("click", closeModal);
if (playerModal) playerModal.addEventListener("click", (e) => { if (e.target === playerModal) closeModal(); });
if (photoPlayer) photoPlayer.addEventListener("click", () => photoPlayer.classList.toggle("is-zoomed"));

// Inicialização do PWA.
(async function init() {
  setModalEggMode(false);
  await Promise.all([loadMediaJson(), loadSurprisesJson()]);
  renderMediaList();
})();
