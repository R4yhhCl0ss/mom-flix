<!doctype html> <!-- Define HTML5 moderno -->
<html lang="pt-BR"> <!-- Idioma principal da página -->
<head> <!-- Configurações invisíveis da página -->
  <meta charset="UTF-8" /> <!-- Suporte a acentos e emojis -->
  <meta name="viewport" content="width=device-width, initial-scale=1.0" /> <!-- Adaptação para telemóvel/tablet -->
  <title>MOMOFLIX</title> <!-- Título na aba do navegador -->
  <meta name="theme-color" content="#03151b" /> <!-- Cor da barra superior do PWA -->
  <link rel="manifest" href="manifest.webmanifest" /> <!-- Manifesto de instalação do PWA -->
  <link rel="stylesheet" href="style.css?v=436" /> <!-- Carrega o CSS na versão v=436 -->
</head>
<body> <!-- Conteúdo visível -->
  <div class="page"> <!-- Contêiner central da página -->
    <header class="hero" role="button" tabindex="0" aria-label="Abrir capa do MOMOFLIX"> <!-- Banner de capa clicável -->
      <img id="heroPhoto" class="hero-photo" src="capa.jpg?v=436" alt="Capa do MOMOFLIX" /> <!-- Foto de fundo da capa -->
      <div class="hero-overlay"></div> <!-- Camada escura para contraste do texto -->
      <div class="hero-inner"> <!-- Conteúdo sobre a capa -->
        <div class="top-actions"> <!-- Ações no canto superior direito -->
          <button type="button" class="round-icon" aria-label="Buscar" onclick="document.getElementById('searchBox').focus()">⌕</button> <!-- Foca a pesquisa -->
        </div>
        <div class="brand"> <!-- Título e dedicatória -->
          <h1>MOMO<span>FLIX</span> 🍿</h1> <!-- Marca do app -->
          <p class="tagline">De Rayssa para Felipe 💙💚</p> <!-- Subtítulo -->
        </div>
      </div>
    </header>

    <nav class="tabs" aria-label="Navegação"> <!-- Barra de abas -->
      <button type="button" class="tab active" data-tab="videos">▶ Vídeo</button> <!-- Aba de vídeos/mídia -->
      <button type="button" class="tab" data-tab="recent">↻ Recente</button> <!-- Aba de recentes -->
      <button type="button" class="tab" data-tab="favorites">♡ Favoritos</button> <!-- Aba de favoritos -->
      <button type="button" class="tab" data-tab="support">⚙ Suporte</button> <!-- Aba de suporte -->
    </nav>

    <input id="searchBox" class="search-box" type="search" placeholder="Buscar..." autocomplete="off" /> <!-- Campo de pesquisa -->

    <main id="contentSection"> <!-- Área principal da lista -->
      <div class="section-heading"> <!-- Cabeçalho da lista -->
        <h2 id="listTitle">Episódios e fotos</h2> <!-- Título dinâmico -->
        <span id="itemCount" class="count">0 itens</span> <!-- Contador dinâmico -->
      </div>
      <div id="mediaList" class="media-list"></div> <!-- Lista preenchida pelo JS -->
      <p id="emptyState" class="empty" hidden>Nada encontrado por aqui.</p> <!-- Mensagem quando vazio -->
    </main>

    <section id="supportSection" hidden> <!-- Secção de suporte (oculta até clicar) -->
      <h2>Suporte 💚</h2> <!-- Título do suporte -->
      <div class="support-card"> <!-- Cartão do suporte -->
        <div class="support-avatar-wrap"> <!-- Centralizador do avatar -->
          <img id="supportPhoto" class="support-photo" src="SuporteOficial.jpg?v=436" alt="Seu amô • Suporte" /> <!-- Foto oficial do suporte -->
        </div>
        <span class="support-badge">SEU AMÔ • SUPORTE</span> <!-- Selo -->
        <p>Se bater saudade, dúvida ou vontade de pedir mais um episódio nosso, é só me chamar aqui. Tô sempre por perto pra você! 💙💚</p> <!-- Mensagem -->

        <div class="surprise-area"> <!-- Área do Easter Egg -->
          <button id="surpriseBtn" type="button" class="folded-btn gold-egg-btn" aria-expanded="false"> <!-- Botão dourado -->
            ✨ Easter Egg Secreto
          </button>

          <div id="surpriseBox" class="surprise-box" hidden> <!-- Caixa da surpresa -->
            <div class="surprise-frame"> <!-- Moldura da imagem -->
              <img id="surprisePhoto" class="surprise-photo" alt="Carta Lendária" hidden /> <!-- Foto sorteada -->
            </div>
            <p id="surpriseMessage" class="surprise-message"></p> <!-- Legenda sorteada -->
            <div class="surprise-actions"> <!-- Botões da caixa -->
              <button id="nextSurpriseBtn" type="button" class="surprise-next">✨ Outra Surpresa</button> <!-- Próxima carta -->
              <button id="closeSurpriseBtn" type="button" class="surprise-close">Fechar</button> <!-- Fecha caixa -->
            </div>
          </div>
        </div>

        <a class="whatsapp-btn" href="https://wa.me/" target="_blank" rel="noopener noreferrer">Conversar no WhatsApp</a> <!-- Link WhatsApp -->
      </div>
    </section>

    <footer>MOMOFLIX • ASSISTA • DESCUBRA • SE EMOCIONE</footer> <!-- Rodapé -->
  </div>

  <div class="nav-arrows" aria-hidden="true"> <!-- Setas fixas de rolagem -->
    <button type="button" class="nav-arrow" onclick="window.scrollTo({ top: 0, behavior: 'smooth' })">↑</button> <!-- Topo -->
    <button type="button" class="nav-arrow" onclick="window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })">↓</button> <!-- Base -->
  </div>

  <div id="playerModal" class="player-modal" hidden> <!-- Fundo escuro do modal -->
    <div class="player-box" role="dialog" aria-modal="true" aria-labelledby="playerTitle"> <!-- Caixa do modal (sem is-poster-modal fixo para não vazar nos vídeos) -->
      <div class="player-top"> <!-- Cabeçalho do modal -->
        <span id="playerTitle">Visualização</span> <!-- Título do modal -->
        <button id="closePlayerBtn" type="button" class="player-close" aria-label="Fechar">✕</button> <!-- Botão fechar -->
      </div>
      <video id="videoPlayer" controls playsinline hidden></video> <!-- Reprodutor de vídeo -->
      <img id="photoPlayer" alt="Imagem ampliada" hidden /> <!-- Imagem inteira ampliada -->
      <p id="modalCaption" class="modal-caption" hidden></p> <!-- Legenda embaixo no modal -->
      <div id="modalEggActions" class="modal-egg-actions" hidden> <!-- Botões do Easter Egg no modal (só exibidos pelo JS no Suporte) -->
        <button id="modalNextEggBtn" type="button" class="surprise-next">✨ Outra Surpresa</button> <!-- Próxima carta -->
        <button id="modalCloseEggBtn" type="button" class="surprise-close">Fechar</button> <!-- Fecha modal -->
      </div>
    </div>
  </div>

  <script src="script.js?v=436"></script> <!-- Carrega o JS na versão v=436 -->
</body>
</html>
