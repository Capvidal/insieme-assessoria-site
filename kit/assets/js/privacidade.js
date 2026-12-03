/* Politica de privacidade: botao para apagar a escolha de cookies e os cookies do pixel. */
(function () {
  var consentimento = window.InsiemeConsentimento;
  var botao = document.getElementById("apagar-escolha");
  var status = document.getElementById("apagar-escolha-status");
  if (!consentimento || !botao || !status) return;
  botao.hidden = false;
  botao.addEventListener("click", function () {
    var armazenamento = null;
    try {
      armazenamento = window.localStorage;
    } catch (e) {
      armazenamento = null;
    }
    consentimento.gravar(armazenamento, "");
    consentimento.apagarCookiesMeta(document, window.location.hostname);
    status.hidden = false;
  });
})();
