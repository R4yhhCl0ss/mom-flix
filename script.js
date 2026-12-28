const CACHE_VERSION = "v=45"; // Versão para quebrar cache do navegador/GitHub Pages
const SUPPORT_PHOTO_SRC = "SuporteOficial.jpg"; // Ficheiro oficial do avatar de suporte

const FALLBACK_MEDIA = [ // Lista de segurança caso videos.json falhe
  { id: "v1", kind: "EPISÓDIO", title: "✨ Cada momento ao seu lado ✨", type: "video", src: "01.mp4", thumb: "capa.jpg", description: "Um episódio só nosso." }, // Episódio 1
  { id: "v2", kind: "EPISÓDIO", title: "Em cada clique: você 💗", type: "video", src: "02.mp4", thumb: "capa.jpg", description: "Mais um capítulo favorito." }, // Episódio 2
  { id: "v3", kind: "EPISÓDIO", title: "Um grande plot twist do meu coração. 🥹❤️", type: "video", src: "03.mp4", thumb: "capa.jpg", description: "A melhor surpresa." } // Episódio 3
];

const SURPRISE_FALLBACK = [ // Cartas de segurança caso o JSON de surpresas falhe
  { image: "Egg01.jpg", text: "👑 Carta Lendária desbloqueada! Entre todas as conquistas do jogo, tu continuas a ser a minha maior sorte. Obrigada por cada plano e por fazer tudo valer a pena ao teu lado. 💙💚" }, // Carta 1
  { image: "Egg02.jpg", text: "👑 Carta Lendária #2: “Você e eu... para sempre.” Onde quer que a vida leve a gente, o meu lugar favorito continua a ser ao teu lado. 💙💚" }, // Carta 2
  { image: "Egg03.jpg", text: "👑 Carta Lendária #3: Conexão Eterna ativada. No meio de qualquer tempestade, tu continuas a ser a paz do meu coração e o meu para sempre. 💙💚" }, // Carta 3
  { image: "Egg04.jpg", text: "👑 Carta Lendária #4: “Pra sempre.” Transformas os meus dias, acalmas o meu coração e fazes tudo ter mais sentido. Que seja sempre contigo. 💙💚" }, // Carta 4
  { image: "epEgg05.jpg", text: "O meu lugar favorito é bem ao teu lado. Obrigada por me acalmar e ser o meu pra sempre. 💙💚" } // Carta 5
];

const STORAGE_KEYS = { likes: "momoflix_likes_v1", favorites: "momoflix_favorites_v1", recent: "momoflix_recent_v1" }; // Chaves do localStorage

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

function readStorageArray(key) { // Lê um array do localStorage com segurança
  try { const raw = localStorage.getItem(key); const parsed = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed : []; } catch { return []; } // Retorna vazio em erro
}

function writeStorageArray(key, value) { // Guarda um array no localStorage
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {} // Ignora bloqueio de armazenamento
}

function withVersion(url) { // Anexa ?v=45 ou &v=45 ao URL
  if (!url) return ""; // Retorna vazio se não houver URL
  return url.includes("?") ? `${url}&${CACHE_VERSION}` : `${url}?${CACHE_VERSION}`; // Acrescenta versão de cache
}

function buildImageCandidates(src) { // Gera variações de nome para contornar case-sensitivity
  if (!src) return []; // Sem caminho, sem candidatos
  const clean = src.split("?")[0]; // Remove query string antiga
  if (clean === SUPPORT_PHOTO_SRC) return [SUPPORT_PHOTO_SRC]; // Força exatamente SuporteOficial.jpg
  const lastSlash = clean.lastIndexOf("/"); // Localiza pasta se existir
  const dir = lastSlash >= 0 ? clean.slice(0, lastSlash + 1) : ""; // Prefixo da pasta
  const file = lastSlash >= 0 ? clean.slice(lastSlash + 1) : clean; // Nome do ficheiro
  const dot = file.lastIndexOf("."); // Separa nome e extensão
  const base = dot >= 0 ? file.slice(0, dot) : file; // Nome base
  const ext = dot >= 0 ? file.slice(dot) : ""; // Extensão
  const digits = base.replace(/\D+/g, ""); // Extrai números (ex.: 05)
  return Array.from(new Set([clean, `${dir}${file.toLowerCase()}`, `${dir}${base.replace(/^ep/i, "")}${ext}`, `${dir}${base.replace(/^ep/i, "").toLowerCase()}${ext}`, digits ? `${dir}Egg${digits}.jpg` : "", digits ? `${dir}egg${digits}.jpg` : "", digits ? `${dir}epEgg${digits}.jpg` : ""].filter(Boolean))); // Lista sem duplicados
}

function loadImageWithFallback(imgEl, src, onSuccess, onFail) { // Testa candidatos até a imagem carregar
  const candidates = buildImageCandidates(src); // Obtém caminhos possíveis
  if (!candidates.length) { onFail?.(""); return; } // Dispara falha se vazio
  let idx = 0; // Índice atual
  const tryNext = () => { // Tenta o próximo caminho
    if (idx >= candidates.length) { onFail?.(src); return; } // Esgotou tentativas
    const current = candidates[idx++]; // Próximo candidato
    imgEl.onload = () => { imgEl.dataset.resolvedSrc = current; onSuccess?.(current); }; // Guarda caminho válido
    imgEl.onerror = tryNext; // Tenta o próximo em caso de erro
    imgEl.src = withVersion(current); // Dispara carregamento com versão
  };
  tryNext(); // Inicia tentativa
}

function openPhotoModal(src, title, caption = "", isEasterEgg = false) { // Abre foto ou carta grande no modal
  videoPlayer.pause(); videoPlayer.removeAttribute("src"); videoPlayer.hidden = true; // Para e esconde vídeo
  photoPlayer.classList.remove("is-zoomed"); photoPlayer.alt = title || "Imagem"; photoPlayer.hidden = false; // Prepara imagem
  if (modalCaption) { modalCaption.textContent = caption || ""; modalCaption.hidden = !caption; } // Define legenda embaixo
  if (modalEggActions) modalEggActions.hidden = !isEasterEgg; // Mostra botões do Easter Egg só quando aplicável
  if (playerBox) playerBox.classList.toggle("is-poster-modal", Boolean(isEasterEgg)); // Ativa modo janela grande
  playerTitle.textContent = title || "Visualização"; // Atualiza título
  playerModal.hidden = false; // Exibe modal
  loadImageWithFallback(photoPlayer, src, () => { photoPlayer.hidden = false; }, () => { photoPlayer.hidden = true; if (modalCaption) { modalCaption.textContent = `${caption || title || "Imagem"}\n[Não achei a imagem: ${src}]`; modalCaption.hidden = false; } }); // Carrega com fallback
}

function openVideoModal(item) { // Abre vídeo e regista em Recente
  photoPlayer.hidden = true; photoPlayer.removeAttribute("src"); photoPlayer.classList.remove("is-zoomed"); // Limpa foto
  if (modalCaption) { modalCaption.textContent = ""; modalCaption.hidden = true; } // Oculta legenda
  if (modalEggActions) modalEggActions.hidden = true; // Oculta botões do egg
  if (playerBox) playerBox.classList.remove("is-poster-modal"); // Remove estilo de carta
  videoPlayer.hidden = false; videoPlayer.src = withVersion(item.src); videoPlayer.play().catch(() => {}); // Inicia vídeo
  playerTitle.textContent = item.title || "Episódio"; playerModal.hidden = false; // Mostra modal
  const recent = readStorageArray(STORAGE_KEYS.recent).filter((id) => id !== item.id); // Remove duplicado
  recent.unshift(item.id); writeStorageArray(STORAGE_KEYS.recent, recent.slice(0, 20)); // Guarda no topo
}

function closeModal() { // Fecha e limpa o modal
  playerModal.hidden = true; videoPlayer.pause(); videoPlayer.removeAttribute("src"); photoPlayer.removeAttribute("src"); photoPlayer.classList.remove("is-zoomed"); // Reseta mídia
  if (modalCaption) { modalCaption.textContent = ""; modalCaption.hidden = true; } // Limpa legenda
  if (modalEggActions) modalEggActions.hidden = true; // Esconde botões
  if (playerBox) playerBox.classList.remove("is-poster-modal"); // Reseta classe
}

function toggleListItem(storageKey, id) { // Alterna Curtir ou Favoritar
  const current = readStorageArray(storageKey); // Lê lista atual
  const updated = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current]; // Adiciona ou remove
  writeStorageArray(storageKey, updated); renderMediaList(); // Guarda e redesenha
}

function getFilteredItems() { // Filtra itens pela aba ativa e pesquisa
  const favorites = readStorageArray(STORAGE_KEYS.favorites); // Favoritos salvos
  const recent = readStorageArray(STORAGE_KEYS.recent); // Recentes salvos
  let list = [...mediaItems]; // Cópia da lista
  if (currentTab === "favorites") list = list.filter((item) => favorites.includes(item.id)); // Filtra favoritos
  else if (currentTab === "recent") { const orderMap = new Map(recent.map((id, idx) => [id, idx])); list = list.filter((item) => orderMap.has(item.id)).sort((a, b) => orderMap.get(a.id) - orderMap.get(b.id)); } // Ordena recentes
  if (searchQuery.trim()) { const q = searchQuery.trim().toLowerCase(); list = list.filter((item) => (item.title || "").toLowerCase().includes(q) || (item.description || "").toLowerCase().includes(q) || (item.kind || "").toLowerCase().includes(q)); } // Aplica busca
  return list; // Devolve lista filtrada
}

function renderMediaList() { // Monta os cartões na tela
  const likes = readStorageArray(STORAGE_KEYS.likes); // Curtidas
  const favorites = readStorageArray(STORAGE_KEYS.favorites); // Favoritos
  const list = getFilteredItems(); // Itens a exibir
  const titles = { videos: "Episódios e fotos", recent: "Assistidos recentemente", favorites: "Favoritos", support: "Suporte" }; // Títulos por aba
  listTitle.textContent = titles[currentTab] || "Episódios e fotos"; // Define título
  itemCount.textContent = `${list.length} ${list.length === 1 ? "item" : "itens"}`; // Define contador
  mediaList.innerHTML = ""; // Limpa lista anterior
  if (!list.length) { emptyState.hidden = false; return; } // Mostra vazio se não houver itens
  emptyState.hidden = true; // Esconde vazio
  list.forEach((item) => { // Cria cada cartão
    const card = document.createElement("article"); card.className = "media-card"; // Elemento do cartão
    const isLiked = likes.includes(item.id); const isFav = favorites.includes(item.id); // Estados
    card.innerHTML = `<img class="thumb" src="${withVersion(item.thumb || "capa.jpg")}" alt="${item.title || "Episódio"}"><div class="media-info"><span class="kind">${item.kind || "EPISÓDIO"}</span><h3>${item.title || "Sem título"}</h3><div class="actions"><button type="button" class="action like-btn ${isLiked ? "active" : ""}">${isLiked ? "👍 Curtido" : "👍 Curtir"}</button><button type="button" class="action fav-btn ${isFav ? "active" : ""}">${isFav ? "♥ Favoritado" : "♡ Favoritar"}</button><button type="button" class="action open-btn">Abrir</button></div><div class="expanded-details"><p>${item.description || "Momento especial do MOMÔFLIX."}</p></div></div><button type="button" class="play" aria-label="Reproduzir">▶</button>`; // HTML interno
    card.addEventListener("click", (ev) => { // Cliques no cartão
      if (ev.target.closest(".play") || ev.target.closest(".open-btn")) { ev.stopPropagation(); if (item.type === "photo") openPhotoModal(item.src || item.thumb, item.title, item.description || "", false); else openVideoModal(item); return; } // Abre mídia
      if (ev.target.closest(".like-btn")) { ev.stopPropagation(); toggleListItem(STORAGE_KEYS.likes, item.id); return; } // Curte
      if (ev.target.closest(".fav-btn")) { ev.stopPropagation(); toggleListItem(STORAGE_KEYS.favorites, item.id); return; } // Favorita
      card.classList.toggle("is-expanded"); // Expande descrição
    });
    mediaList.appendChild(card); // Insere na lista
  });
}

function setActiveTab(tabName) { // Alterna entre lista e suporte
  currentTab = tabName; tabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tabName)); // Marca aba ativa
  const isSupport = tabName === "support"; contentSection.hidden = isSupport; supportSection.hidden = !isSupport; // Alterna secções
  if (!isSupport) renderMediaList(); // Atualiza lista se não for suporte
}

function getSurprisePool() { return surprises.length ? surprises : SURPRISE_FALLBACK; } // Escolhe fonte das cartas
function refillSurpriseBag(length) { surpriseBag = Array.from({ length }, (_, idx) => idx); for (let i = surpriseBag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [surpriseBag[i], surpriseBag[j]] = [surpriseBag[j], surpriseBag[i]]; } } // Fisher-Yates shuffle

function pickRandomSurpriseItem() { // Sorteia carta sem repetir em sequência
  const pool = getSurprisePool(); if (!pool.length) return null; if (pool.length === 1) return pool[0]; // Casos simples
  if (!surpriseBag.length) refillSurpriseBag(pool.length); // Reabastece fila
  let idx = surpriseBag.pop(); const candidate = pool[idx]; // Retira próxima carta
  const candidateKey = `${candidate.image || candidate.photo || ""}::${candidate.text || candidate.message || ""}`; // Chave única
  if (candidateKey === lastSurpriseKey && surpriseBag.length > 0) { const altIdx = surpriseBag.pop(); surpriseBag.push(idx); idx = altIdx; } // Evita repetição imediata
  const chosen = pool[idx]; lastSurpriseKey = `${chosen.image || chosen.photo || ""}::${chosen.text || chosen.message || ""}`; // Atualiza última
  return chosen; // Devolve carta
}

function showRandomSurprise(openInModal = true) { // Atualiza caixa e abre modal grande
  const item = pickRandomSurpriseItem(); if (!item) return; // Sai se vazio
  const imgSrc = item.image || item.photo || ""; const message = item.text || item.message || ""; // Dados da carta
  surpriseMessage.textContent = message; // Atualiza texto na caixa
  if (!imgSrc) { surprisePhoto.hidden = true; surprisePhoto.removeAttribute("src"); if (openInModal) openPhotoModal("", "Carta Lendária", message, true); return; } // Sem imagem
  loadImageWithFallback(surprisePhoto, imgSrc, () => { surprisePhoto.hidden = false; }, () => { surprisePhoto.hidden = true; surpriseMessage.textContent = `${message}\n[Não achei a imagem: ${imgSrc}]`; }); // Carrega imagem
  if (openInModal) openPhotoModal(imgSrc, "Carta Lendária", message, true); // Abre no modal
}

async function loadMediaJson() { // Carrega videos.json sem cache
  try { const res = await fetch(withVersion("videos.json"), { cache: "no-store" }); if (!res.ok) throw new Error(`HTTP ${res.status}`); const data = await res.json(); if (Array.isArray(data) && data.length) { mediaItems = data; return; } } catch {} // Falha cai no fallback
  mediaItems = FALLBACK_MEDIA; // Usa lista de segurança
}

async function loadSurprisesJson() { // Carrega surprises.json ou Surprise.json
  for (const file of ["surprises.json", "Surprise.json"]) { // Tenta ambos os nomes
    try { const res = await fetch(withVersion(file), { cache: "no-store" }); if (!res.ok) continue; const data = await res.json(); if (Array.isArray(data) && data.length) { surprises = data; surpriseBag = []; return; } } catch {} // Próximo ficheiro
  }
  surprises = SURPRISE_FALLBACK; surpriseBag = []; // Usa cartas de segurança
}

tabs.forEach((btn) => btn.addEventListener("click", () => setActiveTab(btn.dataset.tab))); // Clique nas abas
searchBox.addEventListener("input", (e) => { searchQuery = e.target.value || ""; renderMediaList(); }); // Pesquisa ao escrever
if (hero) hero.addEventListener("click", (e) => { if (e.target.closest(".round-icon")) return; const src = heroPhoto ? heroPhoto.getAttribute("src") || "capa.jpg" : "capa.jpg"; openPhotoModal(src.split("?")[0], "Capa do MOMÔFLIX", "", false); }); // Abre capa
if (supportPhoto) { supportPhoto.src = withVersion(SUPPORT_PHOTO_SRC); supportPhoto.dataset.resolvedSrc = SUPPORT_PHOTO_SRC; supportPhoto.hidden = false; supportPhoto.addEventListener("click", () => openPhotoModal(SUPPORT_PHOTO_SRC, "Seu amô • Suporte", "", false)); } // Avatar oficial
if (surpriseBtn && surpriseBox) surpriseBtn.addEventListener("click", () => { surpriseBox.hidden = false; surpriseBtn.setAttribute("aria-expanded", "true"); showRandomSurprise(true); }); // Abre Easter Egg
if (nextSurpriseBtn) nextSurpriseBtn.addEventListener("click", () => { surpriseBox.hidden = false; surpriseBtn?.setAttribute("aria-expanded", "true"); showRandomSurprise(true); }); // Próxima na caixa
if (modalNextEggBtn) modalNextEggBtn.addEventListener("click", () => { surpriseBox.hidden = false; surpriseBtn?.setAttribute("aria-expanded", "true"); showRandomSurprise(true); }); // Próxima no modal
if (closeSurpriseBtn && surpriseBox) closeSurpriseBtn.addEventListener("click", () => { surpriseBox.hidden = true; surpriseBtn?.setAttribute("aria-expanded", "false"); }); // Fecha caixa
if (modalCloseEggBtn) modalCloseEggBtn.addEventListener("click", closeModal); // Fecha modal pelo botão
if (surprisePhoto) surprisePhoto.addEventListener("click", () => { const resolved = surprisePhoto.dataset.resolvedSrc || (surprisePhoto.getAttribute("src") || "").split("?")[0]; if (resolved) openPhotoModal(resolved, "Carta Lendária", surpriseMessage.textContent, true); }); // Amplia carta
if (closePlayerBtn) closePlayerBtn.addEventListener("click", closeModal); // Fecha pelo X
if (playerModal) playerModal.addEventListener("click", (e) => { if (e.target === playerModal) closeModal(); }); // Fecha fora da caixa
if (photoPlayer) photoPlayer.addEventListener("click", () => photoPlayer.classList.toggle("is-zoomed")); // Alterna zoom

(async function init() { await Promise.all([loadMediaJson(), loadSurprisesJson()]); renderMediaList(); })(); // Inicializa o app
