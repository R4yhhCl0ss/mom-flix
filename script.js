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
    "seeked",
    () => {
      try {
        vidCapa.pause();
      } catch {}
    },
    { once: true }
  );

  container.appendChild(vidCapa);

  const imgOpcional = document.createElement("img");
  imgOpcional.alt = "";
  imgOpcional.style.position = "absolute";
  imgOpcional.style.inset = "0";
  imgOpcional.style.width = "100%";
  imgOpcional.style.height = "100%";
  imgOpcional.style.objectFit = "cover";
  imgOpcional.style.pointerEvents = "none";
  imgOpcional.style.display = "none";

  const fotoCandidata = item.capa || item.poster || item.thumb;
  if (fotoCandidata) {
    imgOpcional.onload = () => {
      imgOpcional.style.display = "block";
    };
    imgOpcional.onerror = () => {
      imgOpcional.remove();
    };
    imgOpcional.src = fotoCandidata;
    container.appendChild(imgOpcional);
  }
}
