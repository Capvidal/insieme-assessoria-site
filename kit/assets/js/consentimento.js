/*
 * Consentimento de cookies (LGPD) da pagina do Kit.
 * Guarda so a escolha ("aceito" ou "recusado") no localStorage do navegador.
 * Sem escolha ou com "recusado", nenhum script da Meta e carregado.
 * Usado pela pagina (window.InsiemeConsentimento) e pelos testes (require).
 */
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    raiz.InsiemeConsentimento = api;
  }
})(typeof self !== "undefined" ? self : this, function () {
  var CHAVE = "insieme_kit_cookies";
  var VALORES = ["aceito", "recusado"];

  function normalizar(valor) {
    return VALORES.indexOf(valor) >= 0 ? valor : "";
  }

  // Le a escolha guardada. Qualquer valor estranho ou erro de acesso conta como "sem escolha".
  function ler(armazenamento) {
    try {
      return normalizar(armazenamento ? armazenamento.getItem(CHAVE) : null);
    } catch (e) {
      return "";
    }
  }

  // Grava a escolha. Valor vazio apaga. Devolve false se o navegador nao deixar gravar.
  function gravar(armazenamento, valor) {
    try {
      var limpo = normalizar(valor);
      if (limpo) armazenamento.setItem(CHAVE, limpo);
      else armazenamento.removeItem(CHAVE);
      return true;
    } catch (e) {
      return false;
    }
  }

  // Dominios em que os cookies _fbp/_fbc podem ter sido gravados pelo pixel.
  function dominiosCookie(host) {
    var lista = [""];
    if (!host || /^[\d.]+$/.test(host) || host === "localhost") return lista;
    lista.push(host);
    var semWww = host.replace(/^www\./, "");
    lista.push("." + semWww);
    return lista;
  }

  // Apaga os cookies do pixel da Meta neste site (usado quando a pessoa recusa depois de aceitar).
  function apagarCookiesMeta(doc, host) {
    var nomes = ["_fbp", "_fbc"];
    var dominios = dominiosCookie(host);
    for (var i = 0; i < nomes.length; i++) {
      for (var j = 0; j < dominios.length; j++) {
        doc.cookie =
          nomes[i] + "=; Max-Age=0; path=/" + (dominios[j] ? "; domain=" + dominios[j] : "");
      }
    }
  }

  return {
    CHAVE: CHAVE,
    ler: ler,
    gravar: gravar,
    dominiosCookie: dominiosCookie,
    apagarCookiesMeta: apagarCookiesMeta,
  };
});
