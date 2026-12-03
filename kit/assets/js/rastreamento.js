/*
 * Rastreamento da pagina (Pixel da Meta + preparo para a API de Conversoes).
 *
 * - O pixel so carrega com DUAS condicoes: config.pixel.ligado === true E a pessoa clicou
 *   em "Aceitar" no aviso de cookies (escolha guardada no localStorage, ver consentimento.js).
 *   Sem isso: nada e carregado, nenhum evento sai, nenhum cookie da Meta e criado.
 * - Com consentimento: carrega o fbevents.js e envia PageView e ViewContent, cada um com um
 *   event_id proprio para deduplicar com a API de Conversoes.
 * - Clique no bloco do app: evento personalizado "InteresseApp" (so com consentimento).
 * - InitiateCheckout NAO e disparado aqui de proposito: o checkout da Hotmart ja dispara
 *   esse evento e o conjunto de anuncios otimiza por ele (seria contagem dupla).
 */
(function () {
  var cfg = window.INSIEME_PAGINA || {};
  var consentimento = window.InsiemeConsentimento;
  var estado = {
    pixelCarregado: false,
    motivo: "",
    consentimento: "",
    eventos: [],
  };
  window.INSIEME_RASTREAMENTO = estado;

  function armazenamento() {
    try {
      return window.localStorage;
    } catch (e) {
      return null;
    }
  }

  function pixelPermitido() {
    if (!cfg.pixel || cfg.pixel.ligado !== true) {
      estado.motivo = "pixel desligado na configuracao";
      return false;
    }
    if (!/^\d{15,16}$/.test(String(cfg.pixel.id || ""))) {
      estado.motivo = "id do pixel invalido";
      return false;
    }
    if (estado.consentimento !== "aceito") {
      estado.motivo = estado.consentimento === "recusado" ? "cookies recusados" : "aguardando a escolha de cookies";
      return false;
    }
    estado.motivo = "";
    return true;
  }

  function gerarId(prefixo) {
    var aleatorio =
      window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
    return prefixo + "-" + aleatorio;
  }

  function lerCookie(nome) {
    var partes = document.cookie ? document.cookie.split("; ") : [];
    for (var i = 0; i < partes.length; i++) {
      var par = partes[i].split("=");
      if (par[0] === nome) return decodeURIComponent(par.slice(1).join("="));
    }
    return "";
  }

  function carregarPixel() {
    if (estado.pixelCarregado) return true;
    if (!pixelPermitido()) return false;

    // Trecho padrao do Pixel da Meta (fbevents.js).
    /* eslint-disable */
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */

    window.fbq("init", String(cfg.pixel.id));
    estado.pixelCarregado = true;
    return true;
  }

  function enviarServidor(nome, eventId, dados) {
    var endpoint = cfg.apiConversoes && cfg.apiConversoes.endpoint;
    if (!endpoint || !navigator.sendBeacon) return;
    var corpo = {
      event_name: nome,
      event_id: eventId,
      event_time: Math.floor(Date.now() / 1000),
      event_source_url: window.location.href,
      action_source: "website",
      custom_data: dados,
      fbp: lerCookie("_fbp"),
      fbc: lerCookie("_fbc"),
    };
    navigator.sendBeacon(endpoint, new Blob([JSON.stringify(corpo)], { type: "application/json" }));
  }

  // Envia um evento so se o pixel estiver carregado (ou seja, com consentimento).
  function enviar(nome, dados, prefixo, personalizado) {
    if (!estado.pixelCarregado) return null;
    var eventId = gerarId(prefixo);
    window.fbq(personalizado ? "trackCustom" : "track", nome, dados, { eventID: eventId });
    estado.eventos.push({ nome: nome, eventId: eventId });
    enviarServidor(nome, eventId, dados);
    return eventId;
  }

  var visitaEnviada = false;
  function enviarVisita() {
    if (visitaEnviada || !carregarPixel()) return;
    visitaEnviada = true;
    var oferta = cfg.oferta || {};
    var preco = window.InsiemeCheckout ? window.InsiemeCheckout.precoAtual(oferta) : oferta.precoPor;
    enviar("PageView", {}, "pv");
    enviar(
      "ViewContent",
      {
        content_name: oferta.nome,
        content_ids: [oferta.produtoId],
        content_type: "product",
        value: preco,
        currency: "BRL",
      },
      "vc",
    );
  }

  // Grava a escolha da pessoa. Devolve true se a pagina precisa recarregar
  // (quem aceitou e depois recusou: o pixel ja carregado so some recarregando).
  estado.decidir = function (valor) {
    var anterior = estado.consentimento;
    estado.consentimento = valor === "aceito" ? "aceito" : "recusado";
    if (consentimento) consentimento.gravar(armazenamento(), estado.consentimento);
    if (estado.consentimento === "aceito") {
      enviarVisita();
      return false;
    }
    pixelPermitido();
    if (consentimento) consentimento.apagarCookiesMeta(document, window.location.hostname);
    return anterior === "aceito" && estado.pixelCarregado;
  };

  // Clique no bloco "app Insieme Financas": so conta com consentimento. Nao envia dado pessoal.
  estado.interesseApp = function () {
    return enviar("InteresseApp", { content_name: "app Insieme Financas" }, "app", true);
  };

  estado.consentimento = consentimento ? consentimento.ler(armazenamento()) : "";
  if (estado.consentimento === "aceito") enviarVisita();
  else pixelPermitido();
})();
