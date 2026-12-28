const CACHE_VERSION = "v=46"; // Versão para quebrar cache do navegador/GitHub Pages
const SUPPORT_PHOTO_SRC = "SuporteOficial.jpg"; // Ficheiro oficial do avatar de suporte

const FALLBACK_MEDIA = [ // Lista de segurança caso videos.json falhe
  { id: "v1", kind: "EPISÓDIO", title: "✨ Cada momento ao seu lado ✨", type: "video", src: "01.mp4", thumb: "capa.jpg", description: "Um episódio só nosso." },
  { id: "v2", kind: "EPISÓDIO", title: "Em cada clique: você 💗", type: "video", src: "02.mp4", thumb: "capa.jpg", description: "Mais um capítulo favorito." },
  { id: "v3", kind: "EPISÓDIO", title: "Um grande plot twist do meu coração. 🥹❤️", type: "video", src: "03.mp4", thumb: "capa.jpg", description: "A melhor surpresa." }
];

const SURPRISE_FALLBACK = [ // Cartas de segurança caso o JSON de surpresas falhe
  { image: "Egg01.jpg", text: "👑 Carta Lendária desbloqueada! Entre todas as conquistas do jogo, tu continuas a ser a minha maior sorte. Obrigada por cada plano e por fazer tudo valer a pena ao teu lado. 💙💚" },
  { image: "Egg02.jpg", text: "👑 Carta Lendária #2: “Você e eu... para sempre.” Onde quer que a vida leve a gente, o meu lugar favorito continua a ser ao teu lado. 💙💚" },
  { image: "Egg03.jpg", text: "👑 Carta Lendária #3: Conexão Eterna ativada. No meio de qualquer tempestade, tu continuas a ser a paz do meu coração e o meu para sempre. 💙💚" },
  { image: "Egg04.jpg", text: "👑 Carta Lendária #4: “Pra sempre.” Transformas os meus dias, acalmas o meu coração e fazes tudo ter mais sentido. Que seja sempre contigo. 💙💚" },
  { image: "epEgg05.jpg", text: "O meu lugar favorito é bem ao teu lado. Obrigada por me acalmar e ser o meu pra sempre. 💙💚" }
];

const STORAGE_KEYS = { // Chaves do localStorage
  likes: "momoflix_likes_v1",
  favorites: "momoflix_favorites_v1",
  recent: "momoflix_recent_v1"
};

let mediaItems = []; // Itens de mídia carregados
let surprises = []; // Surpresas carregadas
let currentTab = "videos"; // Aba ativa no momento
let searchQuery = ""; // Texto digitado na busca
let surpriseBag = []; // Fila embaralhada para evitar repetição seguida
let lastSurpriseKey = ""; // Chave da última surpresa mostrada

const tabs = Array.from(document.querySelectorAll(".tab")); // Botões das abas
const searchBox = document.getElementById("searchBox"); // Campo de busca
const listTitle = document.getElementById("listTitle"); // Título da lista
const itemCount = document.getElementById("itemCount"); // Contador de itens
const mediaList = document.getElementById("mediaList"); // Contêiner dos cartões
const emptyState = document.getElementById("emptyState"); // Mensagem de vazio
const contentSection = document.getElementById("contentSection"); // Secção principal
const supportSection = document.getElementById("supportSection"); // Secção de suporte

const hero = document.querySelector(".hero"); // Banner de capa
const heroPhoto = document.getElementById("heroPhoto"); // Foto da capa
const supportPhoto = document.getElementById("supportPhoto"); // Avatar do suporte

const surpriseBtn = document.getElementById("surpriseBtn"); // Botão abrir Easter Egg
const surpriseBox = document.getElementById("surpriseBox"); // Caixa da surpresa
const surprisePhoto = document.getElementById("surprisePhoto"); // Imagem da surpresa
const surpriseMessage = document.getElementById("surpriseMessage"); // Legenda da surpresa
const nextSurpriseBtn = document.getElementById("nextSurpriseBtn"); // Botão próxima na caixa
const closeSurpriseBtn = document.getElementById("closeSurpriseBtn"); // Botão fechar na caixa

const playerModal = document.getElementById("playerModal"); // Fundo do modal
const playerBox = document.querySelector(".player-box"); // Caixa do modal
const playerTitle = document.getElementById("playerTitle"); // Título do modal
const closePlayerBtn = document.getElementById("closePlayerBtn"); // Botão X do modal
const videoPlayer = document.getElementById("videoPlayer"); // Elemento <video>
const photoPlayer = document.getElementById("photoPlayer"); // Elemento <img> do modal
const modalCaption = document.getElementById("modalCaption"); // Legenda do modal
const modalEggActions = document.getElementById("modalEggActions"); // Botões do Easter Egg no modal
const modalNextEggBtn = document.getElementById("modalNextEggBtn"); // Próxima carta no modal
const modalCloseEggBtn = document.getElementById("modalCloseEggBtn"); // Fechar modal pelo botão

function readStorageArray(key) { // Lê array salvo com segurança
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorageArray(key, value) { // Salva array no localStorage
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function withVersion(url) { // Acrescenta ?v=46 ou &v=46
  if (!url) return "";
  return url.includes("?") ? `${url}&${CACHE_VERSION}` : `${url}?${CACHE_VERSION}`;
}

function buildImageCandidates(src) { // Variações para case-sensitivity no GitHub Pages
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

function loadImageWithFallback(imgEl, src, onSuccess, onFail) { // Testa candidatos até carregar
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

function setModalEggMode(enabled) { // Ativa/desativa botões e estilo de surpresa no modal
  const active = Boolean(enabled);
  if (modalEggActions) {
    modalEggActions.hidden = !active;
    modalEggActions.style.display = active ? "grid" : "none";
  }
  if (playerBox) {
    playerBox.classList.toggle("is-poster-modal", active);
  }
}

function openPhotoModal(src, title, caption = "", isEasterEgg = false) { // Abre foto ou carta no modal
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
  setModalEggMode(isEasterEgg);
  playerTitle.textContent = title || "Visualização";
  playerModal.hidden = false;
  loadImageWithFallback(
    photoPlayer,
    src,
    () => { photoPlayer.hidden = false; },
    () => {
      photoPlayer.hidden = true;
      if (modalCaption) {
        modalCaption.textContent = `${caption || title || "Imagem"}\n[Não achei a imagem: ${src}]`;
        modalCaption.hidden = false;
      }
    }
  );
}

function openVideoModal(item) { // Abre vídeo sem botões de surpresa
  photoPlayer.hidden = true;
  photoPlayer.removeAttribute("src");
  photoPlayer.classList.remove("is-zoomed");
  if (modalCaption) {
    modalCaption.textContent = "";
    modalCaption.hidden = true;
  }
  setModalEggMode(false);
  videoPlayer.hidden = false;
  videoPlayer.src = withVersion(item.src);
  videoPlayer.play().catch(() => {});
  playerTitle.textContent = item.title || "Episódio";
  playerModal.hidden = false;
  const recent = readStorageArray(STORAGE_KEYS.recent).filter((id) => id !== item.id);
  recent.unshift(item.id);
  writeStorageArray(STORAGE_KEYS.recent, recent.slice(0, 20));
}

function closeModal() { // Fecha e limpa o modal
  playerModal.hidden = true;
  videoPlayer.pause();
  videoPlayer.removeAttribute("src");
  photoPlayer.removeAttribute("src");
  photoPlayer.classList.remove("is-zoomed");
  if (modalCaption) {
    modalCaption.textContent = "";
    modalCaption.hidden = true;
  }
  setModalEggMode(false);
}

function toggleListItem(storageKey, id) { // Alterna Curtir/Favoritar
  const current = readStorageArray(storageKey);
  const updated = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
  writeStorageArray(storageKey, updated);
  renderMediaList();
}

function getFilteredItems() { // Filtra por aba e busca
  const favorites = readStorageArray(STORAGE_KEYS.favorites);
  const recent = readStorageArray(STORAGE_KEYS.recent);
  let list = [...mediaItems];
  if (currentTab === "favorites") {
    list = list.filter((item) => favorites.includes(item.id));
  } else if (currentTab === "recent") {
    const orderMap = new Map(recent.map((id, idx) => [id, idx]));
    list = list.filter((item) => orderMap.has(item.id)).sort((a, b) => orderMap.get(a.id) - orderMap.get(b.id));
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

function renderMediaList() { // Renderiza cartões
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
  list.forEach((item, index) => {
    const safeId = item.id || item.src || `item-${index}`;
    const card = document.createElement("article");
    card.className = "media-card";
    const isLiked = likes.includes(safeId);
    const isFav = favorites.includes(safeId);
    card.innerHTML = `
      <img class="thumb" src="${withVersion(item.thumb || "capa.jpg")}" alt="${item.title || "Episódio"}">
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

function setActiveTab(tabName) { // Troca de aba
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

function showRandomSurprise(openInModal = true) { // Só executa na aba Suporte
  if (currentTab !== "support") return;
  const item = pickRandomSurpriseItem();
  if (!item) return;
  const imgSrc = item.image || item.photo || "";
  const message = item.text || item.message || "";
  surpriseMessage.textContent = message;
  if (!imgSrc) {
    surprisePhoto.hidden = true;
    surprisePhoto.removeAttribute("src");
    if (openInModal) openPhotoModal("", "Carta Lendária", message, true);
    return;
  }
  loadImageWithFallback(
    surprisePhoto,
    imgSrc,
    () => { surprisePhoto.hidden = false; },
    () => {
      surprisePhoto.hidden = true;
      surpriseMessage.textContent = `${message}\n[Não achei a imagem: ${imgSrc}]`;
    }
  );
  if (openInModal) openPhotoModal(imgSrc, "Carta Lendária", message, true);
}

function extractArrayFromJson(data) { // Lê array direto ou dentro de chave conhecida
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    for (const key of ["items", "episodes", "videos", "surprises", "data"]) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  return [];
}

async function loadMediaJson() { // Carrega videos.json sem cache
  try {
    const res = await fetch(withVersion("videos.json"), { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = extractArrayFromJson(data);
    if (list.length) { mediaItems = list; return; }
  } catch (err) {
    console.warn("Falha ao carregar videos.json:", err);
  }
  mediaItems = FALLBACK_MEDIA;
}

async function loadSurprisesJson() { // Carrega surprises.json / Surprise.json / surprise.json
  for (const file of ["surprises.json", "Surprise.json", "surprise.json"]) {
    try {
      const res = await fetch(withVersion(file), { cache: "no-store" });
      if (!res.ok) continue;
      const data = await res.json();
      const list = extractArrayFromJson(data);
      if (list.length) { surprises = list; surpriseBag = []; return; }
    } catch (err) {
      console.warn(`Falha ao carregar ${file}:`, err);
    }
  }
  surprises = SURPRISE_FALLBACK;
  surpriseBag = [];
}

tabs.forEach((btn) => btn.addEventListener("click", () => setActiveTab(btn.dataset.tab)));
searchBox.addEventListener("input", (e) => { searchQuery = e.target.value || ""; renderMediaList(); });

if (hero) {
  hero.addEventListener("click", (e) => {
    if (e.target.closest(".round-icon")) return;
    const src = heroPhoto ? heroPhoto.getAttribute("src") || "capa.jpg" : "capa.jpg";
    openPhotoModal(src.split("?")[0], "Capa do MOMÔFLIX", "", false);
  });
}

if (supportPhoto) {
  supportPhoto.src = withVersion(SUPPORT_PHOTO_SRC);
  supportPhoto.dataset.resolvedSrc = SUPPORT_PHOTO_SRC;
  supportPhoto.hidden = false;
  supportPhoto.addEventListener("click", () => {
    openPhotoModal(SUPPORT_PHOTO_SRC, "Seu amô • Suporte", "", false);
  });
}

if (surpriseBtn && surpriseBox) {
  surpriseBtn.addEventListener("click", () => {
    if (currentTab !== "support") return;
    surpriseBox.hidden = false;
    surpriseBtn.setAttribute("aria-expanded", "true");
    showRandomSurprise(true);
  });
}

if (nextSurpriseBtn) {
  nextSurpriseBtn.addEventListener("click", () => {
    if (currentTab !== "support") return;
    surpriseBox.hidden = false;
    surpriseBtn?.setAttribute("aria-expanded", "true");
    showRandomSurprise(true);
  });
}

if (modalNextEggBtn) {
  modalNextEggBtn.addEventListener("click", () => {
    if (currentTab !== "support") return;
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

if (modalCloseEggBtn) modalCloseEggBtn.addEventListener("click", closeModal);

if (surprisePhoto) {
  surprisePhoto.addEventListener("click", () => {
    if (currentTab !== "support") return;
    const resolved = surprisePhoto.dataset.resolvedSrc || (surprisePhoto.getAttribute("src") || "").split("?")[0];
    if (resolved) openPhotoModal(resolved, "Carta Lendária", surpriseMessage.textContent, true);
  });
}

if (closePlayerBtn) closePlayerBtn.addEventListener("click", closeModal);
if (playerModal) playerModal.addEventListener("click", (e) => { if (e.target === playerModal) closeModal(); });
if (photoPlayer) photoPlayer.addEventListener("click", () => photoPlayer.classList.toggle("is-zoomed"));

(async function init() {
  setModalEggMode(false);
  await Promise.all([loadMediaJson(), loadSurprisesJson()]);
  renderMediaList();
})();
