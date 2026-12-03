/*
 * Regras puras da oferta e do link de checkout (sem acesso ao DOM).
 * Usadas pela pagina (window.InsiemeCheckout) e pelos testes (require).
 */
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    raiz.InsiemeCheckout = api;
  }
})(typeof self !== "undefined" ? self : this, function () {
  var TAMANHO_MAXIMO = 150;

  function limparValor(valor) {
    // Remove caracteres de controle e espacos nas pontas; limita o tamanho.
    var texto = String(valor).replace(/[\u0000-\u001f\u007f]/g, "").trim();
    return texto.slice(0, TAMANHO_MAXIMO);
  }

  function ofertaAtiva(oferta, agora) {
    var fim = Date.parse(oferta.termina);
    var instante = agora instanceof Date ? agora.getTime() : Date.now();
    return Number.isFinite(fim) && instante <= fim;
  }

  function precoAtual(oferta, agora) {
    return ofertaAtiva(oferta, agora) ? oferta.precoPor : oferta.precoDe;
  }

  /*
   * Monta o link do checkout.
   * - Repassa os parametros da lista "repassar" que chegaram na URL da pagina.
   * - Se nenhum chegou, usa os parametros "padrao".
   * - Durante a oferta, inclui off=<codigoOferta>; depois do prazo, vai ao preco base.
   */
  function montarLinkCheckout(busca, checkout, oferta, agora) {
    var recebidos = new URLSearchParams(busca || "");
    var escolhidos = [];
    checkout.repassar.forEach(function (chave) {
      var valor = recebidos.get(chave);
      if (valor !== null) {
        var limpo = limparValor(valor);
        if (limpo) escolhidos.push([chave, limpo]);
      }
    });
    if (escolhidos.length === 0) {
      escolhidos = Object.keys(checkout.padrao).map(function (chave) {
        return [chave, checkout.padrao[chave]];
      });
    }
    var url = new URL(checkout.url);
    if (checkout.codigoOferta && ofertaAtiva(oferta, agora)) {
      url.searchParams.set("off", checkout.codigoOferta);
    }
    escolhidos.forEach(function (par) {
      url.searchParams.set(par[0], par[1]);
    });
    return url.toString();
  }

  function formatarPreco(valor) {
    return "R$ " + valor.toFixed(2).replace(".", ",");
  }

  return {
    limparValor: limparValor,
    ofertaAtiva: ofertaAtiva,
    precoAtual: precoAtual,
    montarLinkCheckout: montarLinkCheckout,
    formatarPreco: formatarPreco,
  };
});
