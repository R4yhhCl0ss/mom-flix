const CACHE_VERSION = "v=45";
const SUPPORT_PHOTO_SRC = "SuporteOficial.jpg";

const FALLBACK_MEDIA = [
  { id: "v1", kind: "EPISÓDIO", title: "✨ Cada momento ao seu lado ✨", type: "video", src: "01.mp4", thumb: "capa.jpg", description: "Um episódio só nosso." },
  { id: "v2", kind: "EPISÓDIO", title: "Em cada clique: você 💗", type: "video", src: "02.mp4", thumb: "capa.jpg", description: "Mais um capítulo favorito." },
  { id: "v3", kind: "EPISÓDIO", title: "Um grande plot twist do meu coração. 🥹❤️", type: "video", src: "03.mp4", thumb: "capa.jpg", description: "A melhor surpresa." }
];

const SURPRISE_FALLBACK = [
  { image: "Egg01.jpg", text: "👑 Carta Lendária desbloqueada! Entre todas as conquistas do jogo, tu continuas a ser a minha maior sorte. Obrigada por cada plano e por fazer tudo valer a pena ao teu lado. 💙💚" },
  { image: "Egg02.jpg", text: "👑 Carta Lendária #2: “Você e eu... para sempre.” Onde quer que a vida leve a gente, o meu lugar favorito continua a ser ao teu lado. 💙💚" },
  { image: "Egg03.jpg", text: "👑 Carta Lendária #3: Conexão Eterna ativada. No meio de qualquer tempestade, tu continuas a ser a paz do meu coração e o meu para sempre. 💙💚" },
  { image: "Egg04.jpg", text: "👑 Carta Lendária #4: “Pra sempre.” Transformas os meus dias, acalmas o meu coração e fazes tudo ter mais sentido. Que seja sempre contigo. 💙💚" },
  { image: "epEgg05.jpg", text: "O meu lugar favorito é bem ao teu lado. Obrigada por me acalmar e ser o meu pra sempre. 💙💚" }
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
