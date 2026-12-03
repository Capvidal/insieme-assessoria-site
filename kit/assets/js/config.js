/*
 * Configuracao da pagina de vendas do Kit Completo.
 * Este e o UNICO lugar para ligar o pixel, trocar o prazo da oferta ou o link do checkout.
 *
 * PIXEL: LIGADO desde 03/12/2026 (decisao C-26 do dono). Mesmo ligado, so carrega depois que
 * a pessoa clica em "Aceitar" no aviso de cookies (LGPD). Com ligado: false nenhum script da
 * Meta e carregado e nenhum evento e enviado, aceite ou nao.
 */
window.INSIEME_PAGINA = {
  // "dev" mostra a faixa de previa. "producao" desde a publicacao em /kit (C-26, 03/12/2026).
  ambiente: "producao",

  pixel: {
    ligado: true,
    id: "2677650556332020",
  },

  // API de Conversoes (opcional). Endereco de um servidor PROPRIO que recebe o evento
  // e repassa a Meta com o token guardado no servidor. O token nunca fica nesta pagina.
  // Vazio = nao envia nada ao servidor.
  apiConversoes: {
    endpoint: "",
  },

  oferta: {
    nome: "Organize Seu Dinheiro — Kit Completo",
    produtoId: "9071904",
    // Presente de Natal: de R$ 49,90 por R$ 29,90 ate 25/12 23h59 (horario de Brasilia).
    termina: "2026-12-25T23:59:59-03:00",
    precoDe: 49.9,
    precoPor: 29.9,
  },

  checkout: {
    url: "https://pay.hotmart.com/T108664465L",
    // Codigo da oferta Presente de Natal na Hotmart. Usado so ate o fim do prazo.
    codigoOferta: "8gu4qtnr",
    // Parametros que chegam na URL da pagina e seguem para o checkout.
    repassar: ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "sck"],
    // Usados quando nenhum dos parametros acima chega na URL.
    padrao: {
      utm_source: "insieme",
      utm_medium: "pagina",
      utm_campaign: "mkt-lanc-001",
      sck: "pagina",
    },
  },
};
