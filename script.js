document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".top-tab");
  const panels = document.querySelectorAll(".tab-panel");

  const imgPerfil = document.getElementById("img-perfil");
  const featuredTrigger = document.getElementById("featured-trigger");
  const featuredFrame = document.getElementById("featured-frame");
  const featuredBadge = document.getElementById("featured-badge");
  const featuredKicker = document.getElementById("featured-kicker");
  const featuredTitle = document.getElementById("featured-title");
  const featuredDesc = document.getElementById("featured-desc");

  const videosShowcase = document.getElementById("videos-showcase");
  const recentShowcase = document.getElementById("recent-showcase");
  const favoritesShowcase = document.getElementById("favorites-showcase");

  const modal = document.getElementById("player-modal");
  const closePlayerBtn = document.getElementById("close-player");
  const videoEl = document.getElementById("video-element");
  const modalBadge = document.getElementById("modal-badge");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalSheet = modal ? modal.querySelector(".modal-sheet") : null;

  const STORAGE_KEY = "momoflix_interacoes_v1";
  let videosCache = [];
  let activeVideo = null;

  const fallbackCapa =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0b3b36"/>
            <stop offset="100%" stop-color="#09263a"/>
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#g)"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#2ee59d" font-family="sans-serif" font-size="30" font-weight="bold">MOMOFLIX 💚💙</text>
      </svg>`
    );

  function aplicarCapaVideoSemQuebra(container, item, fallbackIndex = 0) {
    container.innerHTML = "";

    const vidCapa = document.createElement("video");
    vidCapa.src = item.src || "";
    vidCapa.muted = true;
    vidCapa.playsInline = true;
    vidCapa.preload = "metadata";
    vidCapa.controls = false;
    vidCapa.disablePictureInPicture = true;
    vidCapa.style.width = "100%";
    vidCapa.style.height = "100%";
    vidCapa.style.objectFit = "cover";
    vidCapa.style.display = "block";
    vidCapa.style.pointerEvents = "none";

    vidCapa.addEventListener(
      "loadedmetadata",
      () => {
        try {
          const dur = Number.isFinite(vidCapa.duration) && vidCapa.duration > 0 ? vidCapa.duration : 2;
          vidCapa.currentTime = Math.min(0.6, dur * 0.1);
        } catch {}
      },
      { once: true }
    );

    vidCapa.addEventListener(
