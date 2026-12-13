// EDITE ESTA LISTA: substitua títulos, descrições, imagens e links pelos seus.
// Para vídeo, coloque o endereço do arquivo ou link direto em "url".
// Para foto, use type: "photo" e coloque o arquivo em "image".
const items = [
  { id:"ep1", type:"video", title:"Capítulo 1", description:"O início de uma nova jornada...", image:"capa.jpg", url:"" },
  { id:"ep2", type:"video", title:"Capítulo 2", description:"Lacos que não se quebram...", image:"capa.jpg", url:"" },
  { id:"ep3", type:"video", title:"Capítulo 3", description:"Um inimigo à altura...", image:"capa.jpg", url:"" },
  { id:"ep4", type:"video", title:"Capítulo 4", description:"O poder desperta...", image:"capa.jpg", url:"" },
  { id:"ep5", type:"video", title:"Capítulo 5", description:"Juntos até o fim...", image:"capa.jpg", url:"" },
  { id:"foto1", type:"photo", title:"Foto 1", description:"Galeria de fotos", image:"capa.jpg", url:"" }
];

const readSet = key => new Set(JSON.parse(localStorage.getItem(key) || "[]"));
let liked = readSet("momoflix_liked");
let favorites = readSet("momoflix_favorites");
let recent = JSON.parse(localStorage.getItem("momoflix_recent") || "[]");
let currentTab = "videos";

const mediaList = document.getElementById("mediaList");
const emptyState = document.getElementById("emptyState");
const itemCount = document.getElementById("itemCount");
const listTitle = document.getElementById("listTitle");
const contentSection = document.getElementById("contentSection");
const supportSection = document.getElementById("supportSection");

function save() {
  localStorage.setItem("momoflix_liked", JSON.stringify([...liked]));
  localStorage.setItem("momoflix_favorites", JSON.stringify([...favorites]));
  localStorage.setItem("momoflix_recent", JSON.stringify(recent));
}

function toggleSet(set, id) {
  set.has(id) ? set.delete(id) : set.add(id);
  save(); render();
}

function playItem(item) {
  if (item.type === "photo") {
    window.open(item.image, "_blank");
    return;
  }
  if (!item.url) {
    alert("Adicione o link do vídeo no campo url deste episódio no código.");
    return;
  }
  recent = [item.id, ...recent.filter(x => x !== item.id)];
  save();
  window.open(item.url, "_blank");
}

function card(item) {
  const isLiked = liked.has(item.id);
  const isFav = favorites.has(item.id);
  const el = document.createElement("article");
  el.className = "media-card";
  el.innerHTML = `
    <img class="thumb" src="${item.image}" alt="${item.title}">
    <div
