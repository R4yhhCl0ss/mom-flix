document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".top-tab");
  const panels = document.querySelectorAll(".tab-panel");

  const imgPerfil = document.getElementById("img-perfil");
  const featuredTrigger = document.getElementById("featured-trigger");
  const featuredPoster = document.getElementById("featured-poster");
  const featuredBadge = document.getElementById("featured-badge");
  const featuredKicker = document.getElementById("featured-kicker");
  const featuredTitle = document.getElementById("featured-title");
  const featuredDesc = document.getElementById("featured-desc");

  const videosShowcase = document.getElementById("videos-showcase");
  const surprisesShowcase = document.getElementById("surprises-showcase");
  const memoriesShowcase = document.getElementById("memories-showcase");
  const usCount = document.getElementById("us-count");

  const modal = document.getElementById("player-modal");
  const closePlayerBtn = document.getElementById("close-player");
  const videoEl = document.getElementById("video-element");
  const modalBadge = document.getElementById("modal-badge");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const subtitleBanner = document.getElementById("subtitle-banner");
  const toggleSubBtn = document.getElementById("toggle-subtitle");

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

  // Extrai um frame do próprio vídeo como capa caso não exista imagem .jpg
  function extrairCapaDoVideo(videoSrc, imgEl) {
    if (!videoSrc) {
      imgEl.src = fallbackCapa;
      return;
    }

    const tempVideo = document.createElement("video");
    tempVideo.muted = true;
    tempVideo.playsInline = true;
    tempVideo.preload = "metadata";
    tempVideo.src = videoSrc;

    const cleanupAndFallback = () => {
      imgEl.src = fallbackCapa;
    };

    tempVideo.addEventListener("error", cleanupAndFallback, { once: true });

    tempVideo.addEventListener(
      "loadedmetadata",
      () => {
        const alvo = Math.min(1, (tempVideo.duration || 2) * 0.15);
        tempVideo.currentTime = alvo;
      },
      { once: true }
    );

    tempVideo.addEventListener(
      "seeked",
      () => {
        try {
          const w = tempVideo.videoWidth || 640;
          const h = tempVideo.videoHeight || 360;
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(tempVideo, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
          if (dataUrl && dataUrl.length > 100) {
            imgEl.src = dataUrl;
          } else {
            cleanupAndFallback();
          }
        } catch {
          cleanupAndFallback();
        }
      },
      { once: true }
    );
  }

  function aplicar
