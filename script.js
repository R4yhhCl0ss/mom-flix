fetch("./videos.json?v=" + Date.now())
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ao buscar ./videos.json`);
      }
      return res.text();
    })
    .then((texto) => {
      const videos = JSON.parse(texto);
      if (!Array.isArray(videos) || videos.length === 0) {
        throw new Error("videos.json está vazio ou não é uma lista [...]");
      }
      videosCache = videos;
      renderizarTudo();
    })
    .catch((err) => {
      if (featuredTitle) featuredTitle.textContent = "Erro ao carregar";
      if (featuredDesc) featuredDesc.textContent = err.message;
      if (videosShowcase) {
        videosShowcase.innerHTML = `<p class="us-note">Detalhe: <strong>${err.message}</strong></p>`;
      }
      if (recentShowcase) {
        recentShowcase.innerHTML = `<p class="us-note">Detalhe: <strong>${err.message}</strong></p>`;
      }
    });
