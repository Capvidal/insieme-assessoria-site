/* Comportamento da pagina: links de compra, prazo da oferta, ampliar imagens e botao fixo. */
(function () {
  var cfg = window.INSIEME_PAGINA;
  var regras = window.InsiemeCheckout;
  if (!cfg || !regras) return;

  var doc = document.documentElement;
  if (cfg.ambiente === "dev") doc.classList.add("e-dev");

  // 1. Links de compra: repassa utm_* e sck da URL da pagina (ou usa o padrao).
  function atualizarLinks() {
    var link = regras.montarLinkCheckout(window.location.search, cfg.checkout, cfg.oferta);
    var botoes = document.querySelectorAll("[data-checkout]");
    for (var i = 0; i < botoes.length; i++) botoes[i].setAttribute("href", link);
    return link;
  }

  // 2. Prazo real da oferta. Depois de 25/12 23h59 a pagina mostra o preco normal.
  function textoRestante(ms) {
    var minutos = Math.floor(ms / 60000);
    var dias = Math.floor(minutos / 1440);
    var horas = Math.floor((minutos % 1440) / 60);
    var mins = minutos % 60;
    if (dias >= 2) return "faltam " + dias + " dias e " + horas + " h";
    if (dias === 1) return "falta 1 dia e " + horas + " h";
    return "faltam " + horas + " h e " + mins + " min";
  }

  function atualizarPrazo() {
    var ativa = regras.ofertaAtiva(cfg.oferta);
    doc.classList.toggle("oferta-encerrada", !ativa);
    var preco = regras.formatarPreco(regras.precoAtual(cfg.oferta));
    var precos = document.querySelectorAll("[data-preco-atual]");
    for (var i = 0; i < precos.length; i++) precos[i].textContent = preco;
    var restante = Date.parse(cfg.oferta.termina) - Date.now();
    var contadores = document.querySelectorAll("[data-contador]");
    for (var j = 0; j < contadores.length; j++) {
      contadores[j].textContent = ativa ? textoRestante(restante) : "oferta encerrada";
    }
    atualizarLinks();
  }

  // 3. Ampliar paginas e capturas da planilha.
  function prepararAmpliacao() {
    var dialogo = document.getElementById("ampliar");
    if (!dialogo || typeof dialogo.showModal !== "function") return;
    var imagem = dialogo.querySelector("img");
    var legenda = dialogo.querySelector("p");
    document.addEventListener("click", function (evento) {
      var alvo = evento.target.closest ? evento.target.closest("[data-ampliar]") : null;
      if (!alvo) return;
      var img = alvo.querySelector("img");
      if (!img) return;
      evento.preventDefault();
      imagem.src = img.currentSrc || img.src;
      imagem.alt = img.alt;
      legenda.textContent = alvo.getAttribute("data-ampliar") || img.alt;
      dialogo.showModal();
    });
    dialogo.addEventListener("click", function (evento) {
      if (evento.target === dialogo || evento.target.closest("[data-fechar]")) dialogo.close();
    });
  }

  // 4. Botao fixo no celular depois da primeira dobra (some perto da oferta e do rodape).
  function prepararBotaoFixo() {
    var barra = document.getElementById("barra-compra");
    // Observa o botao da primeira dobra: a barra so aparece quando ele saiu da tela.
    var topo = document.getElementById("cta-topo");
    var oferta = document.getElementById("oferta");
    var fim = document.getElementById("fim");
    if (!barra || !topo || !("IntersectionObserver" in window)) return;
    var visiveis = { "cta-topo": true, oferta: false, fim: false };
    var passouDoTopo = false;
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        visiveis[e.target.id] = e.isIntersecting;
        if (e.target === topo && !e.isIntersecting && e.boundingClientRect.top < 0) passouDoTopo = true;
        if (e.target === topo && e.isIntersecting) passouDoTopo = false;
      });
      var mostrar = passouDoTopo && !visiveis.oferta && !visiveis.fim;
      barra.classList.toggle("visivel", mostrar);
      barra.setAttribute("aria-hidden", mostrar ? "false" : "true");
    });
    [topo, oferta, fim].forEach(function (el) {
      if (el) observador.observe(el);
    });
  }

  // 5. Aviso de cookies (LGPD): o pixel so carrega depois de "Aceitar".
  function prepararAvisoCookies() {
    var rast = window.INSIEME_RASTREAMENTO;
    var aviso = document.getElementById("aviso-cookies");
    if (!rast || !aviso) return;
    function mostrar(sim) {
      aviso.hidden = !sim;
      doc.classList.toggle("com-aviso-cookies", sim);
    }
    mostrar(!rast.consentimento);
    aviso.addEventListener("click", function (evento) {
      var botao = evento.target.closest ? evento.target.closest("[data-consentimento]") : null;
      if (!botao) return;
      var recarregar = rast.decidir(botao.getAttribute("data-consentimento"));
      mostrar(false);
      if (recarregar) window.location.reload();
    });
    var mudar = document.getElementById("mudar-cookies");
    if (mudar) {
      mudar.hidden = false;
      mudar.addEventListener("click", function () {
        mostrar(true);
        var primeiro = aviso.querySelector("[data-consentimento]");
        if (primeiro) primeiro.focus();
      });
    }
  }

  // 6. Interesse no app: so mede o clique (evento InteresseApp, com consentimento). Sem dado pessoal.
  function prepararInteresseApp() {
    var botao = document.getElementById("interesse-app");
    var obrigado = document.getElementById("interesse-app-obrigado");
    if (!botao || !obrigado) return;
    botao.addEventListener("click", function () {
      var rast = window.INSIEME_RASTREAMENTO;
      if (rast && typeof rast.interesseApp === "function") rast.interesseApp();
      botao.disabled = true;
      obrigado.hidden = false;
    });
  }

  atualizarPrazo();
  setInterval(atualizarPrazo, 30000);
  prepararAmpliacao();
  prepararBotaoFixo();
  prepararAvisoCookies();
  prepararInteresseApp();
})();
