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
  save();
  render();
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
    <div class="media-info">
      <span class="kind">${item.type === "photo" ? "FOTO" : "EPISÓDIO"}</span>
      <h3>${item.title}</h3>
      <p>${item.description}</p>
      <div class="actions">
        <button class="action ${isLiked ? "active" : ""}" data-action="like">${isLiked ? "♥ Curtido" : "♡ Curtir"}</button>
        <button class="action ${isFav ? "active" : ""}" data-action="favorite">${isFav ? "▣ Favoritado" : "♧ Favoritar"}</button>
      </div>
    </div>
    <button class="play" aria-label="${item.type === "photo" ? "Abrir foto" : "Assistir"}">${item.type === "photo" ? "⌕" : "▶"}</button>
  `;
  el.querySelector('[data-action="like"]').addEventListener("click", () => toggleSet(liked, item.id));
  el.querySelector('[data-action="favorite"]').addEventListener("click", () => toggleSet(favorites, item.id));
  el.querySelector(".play").addEventListener("click", () => playItem(item));
  el.querySelector(".thumb").addEventListener("click", () => playItem(item));
  return el;
}

function render() {
  if (currentTab === "support") {
    contentSection.classList.add("hidden");
    supportSection.style.display = "block";
    return;
  }
  supportSection.style.display = "none";
  contentSection.classList.remove("hidden");
  let shown = [...items];
  if (currentTab === "favorites") shown = shown.filter(x => favorites.has(x.id));
  if (currentTab === "recent") shown = recent.map(id => items.find(x => x.id === id)).filter(Boolean);
  const search = document.getElementById("searchBox").value.trim().toLowerCase();
  if (search) shown = shown.filter(x => (x.title + " " + x.description).toLowerCase().includes(search));
  listTitle.textContent = currentTab === "favorites" ? "Seus favoritos" : currentTab === "recent" ? "Assistidos recentemente" : "Episódios e fotos";
  itemCount.textContent = `${shown.length} ${shown.length === 1 ? "item" : "itens"}`;
  mediaList.innerHTML = "";
  shown.forEach(item => mediaList.appendChild(card(item)));
  emptyState.style.display = shown.length ? "none" : "block";
}

document.querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === btn));
  currentTab = btn.dataset.tab;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}));

document.getElementById("searchBox").addEventListener("input", render);
render();
