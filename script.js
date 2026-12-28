<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MOMOFLIX</title>
  <meta name="theme-color" content="#03151b" />
  <link rel="manifest" href="manifest.webmanifest" />
  <link rel="stylesheet" href="style.css?v=436" />
</head>
<body>
  <div class="page">
    <header class="hero" role="button" tabindex="0" aria-label="Abrir capa do MOMOFLIX">
      <img id="heroPhoto" class="hero-photo" src="capa.jpg?v=436" alt="Capa do MOMOFLIX" />
      <div class="hero-overlay"></div>
      <div class="hero-inner">
        <div class="top-actions">
          <button type="button" class="round-icon" aria-label="Buscar" onclick="document.getElementById('searchBox').focus()">⌕</button>
        </div>
        <div class="brand">
          <h1>MOMO<span>FLIX</span> 🍿</h1>
          <p class="tagline">De Rayssa para Felipe 💙💚</p>
        </div>
      </div>
    </header>

    <nav class="tabs" aria-label="Navegação">
      <button type="button" class="tab active" data-tab="videos">▶ Vídeo</button>
      <button type="button" class="tab" data-tab="recent">↻ Recente</button>
      <button type="button" class="tab" data-tab="favorites">♡ Favoritos</button>
      <button type="button" class="tab" data-tab="support">⚙ Suporte</button>
    </nav>

    <input id="searchBox" class="search-box" type="search" placeholder="Buscar..." autocomplete="off" />

    <main id="contentSection">
      <div class="section-heading">
        <h2 id="listTitle">Episódios e fotos</h2>
        <span id="itemCount" class="count">0 itens</span>
      </div>
      <div id="mediaList" class="media-list"></div>
      <p id="emptyState" class="empty" hidden>Nada encontrado por aqui.</p>
    </main>

    <section id="supportSection" hidden>
      <h2>Suporte 💚</h2>
      <div class="support-card">
        <div class="support-avatar-wrap">
          <img id="supportPhoto" class="support-photo" src="SuporteOficial.jpg?v=436" alt="Seu amô • Suporte" />
        </div>
        <span class="support-badge">SEU AMÔ • SUPORTE</span>
        <p>Se bater saudade, dúvida ou vontade de pedir mais um episódio nosso, é só me chamar aqui. Tô sempre por perto pra você! 💙💚</p>

        <div class="surprise-area">
          <button id="surpriseBtn" type="button" class="folded-btn gold-egg-btn" aria-expanded="false">
            ✨ Easter Egg Secreto
          </button>

          <div id="surpriseBox" class="surprise-box" hidden>
            <div class="surprise-frame">
              <img id="surprisePhoto" class="surprise-photo" alt="Carta Lendária" hidden />
            </div>
            <p id="surpriseMessage" class="surprise-message"></p>
            <div class="surprise-actions">
              <button id="nextSurpriseBtn" type="button" class="surprise-next">✨ Outra Surpresa</button>
              <button id="closeSurpriseBtn" type="button" class="surprise-close">Fechar</button>
            </div>
          </div>
        </div>

        <a class="whatsapp-btn" href="https://wa.me/" target="_blank" rel="noopener noreferrer">Conversar no WhatsApp</a>
      </div>
    </section>

    <footer>MOMOFLIX • ASSISTA • DESCUBRA • SE EMOCIONE</footer>
  </div>

  <div class="nav-arrows" aria-hidden="true">
    <button type="button" class="nav-arrow" onclick="window.scrollTo({ top: 0, behavior: 'smooth' })">↑</button>
    <button type="button" class="nav-arrow" onclick="window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })">↓</button>
  </div>

  <div id="playerModal" class="player-modal" hidden>
    <div class="player-box" role="dialog" aria-modal="true" aria-labelledby="playerTitle">
      <div class="player-top">
        <span id="playerTitle">Visualização</span>
        <button id="closePlayerBtn" type="button" class="player-close" aria-label="Fechar">✕</button>
      </div>
      <video id="videoPlayer" controls playsinline hidden></video>
      <img id="photoPlayer" alt="Imagem ampliada" hidden />
      <p id="modalCaption" class="modal-caption" hidden></p>
      <div id="modalEggActions" class="modal-egg-actions" hidden>
        <button id="modalNextEggBtn" type="button" class="surprise-next">✨ Outra Surpresa</button>
        <button id="modalCloseEggBtn" type="button" class="surprise-close">Fechar</button>
      </div>
    </div>
  </div>

  <script src="script.js?v=436"></script>
</body>
</html>
