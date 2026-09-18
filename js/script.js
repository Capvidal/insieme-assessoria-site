/* =========================================================
   INSIEME ASSESSORIA — SCRIPT PRINCIPAL

   Preencha as DUAS constantes abaixo com os dados reais.
   O e-mail de contato fica direto no HTML (index.html) e
   funciona mesmo com o JavaScript desativado.
   ========================================================= */

// WhatsApp no formato internacional, apenas dígitos (ex.: "5511999999999")
const WHATSAPP_NUMBER = "5512981237551";

// URL completa do perfil/página da empresa no LinkedIn
const LINKEDIN_URL = "https://www.linkedin.com/in/vidalcarlos";

// Credenciais do Laboratório (área de projetos em teste). Ficam visíveis no
// código-fonte: isso barra acesso casual, não substitui autenticação real.
// Enquanto estiverem vazias, o login não é aceito.
const LAB_USUARIO = "admin@insiemeassessoria.com.br";
const LAB_SENHA = "admin123";

// Projetos exibidos no menu após o login. Ex.:
// { nome: "Nome do projeto", url: "https://..." }
const LAB_PROJETOS = [
  // Deploy ainda pendente — o link só funciona depois de publicar o sistema
  // no servidor (ver MANUAL-DEPLOY.md do projeto "Controle de Demandas - Kanban").
  { nome: "Kanban", url: "https://controledemandas.zdzcloud.com.br" },
  // Aplicativo de desktop (.exe) — baixa o arquivo em vez de abrir em nova aba.
  { nome: "Orçamento", url: "assets/downloads/SistemaOrcamento.exe", download: true },
];

document.addEventListener("DOMContentLoaded", () => {
  configurarLinksContato();
  configurarMenuMobile();
  configurarRolagemHeader();
  configurarAnimacoesReveal();
  configurarScrollSpy();
  configurarCopyrightRodape();
  configurarLaboratorio();
});

/**
 * Ativa os cartões de WhatsApp e LinkedIn (seção de contato e rodapé) a partir das
 * constantes acima. Enquanto um dado não estiver preenchido, o elemento correspondente
 * fica desabilitado — nunca com link quebrado ("#").
 */
function configurarLinksContato() {
  const urlWhatsapp = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}` : "";

  aplicarLinkOuDesabilitar("link-whatsapp", urlWhatsapp);
  aplicarLinkOuDesabilitar("link-linkedin", LINKEDIN_URL);

  const footerLinkedin = document.getElementById("footer-linkedin");
  if (footerLinkedin) {
    if (LINKEDIN_URL) {
      footerLinkedin.href = LINKEDIN_URL;
      footerLinkedin.removeAttribute("aria-disabled");
    } else {
      footerLinkedin.setAttribute("aria-disabled", "true");
      footerLinkedin.removeAttribute("href");
    }
  }

  const whatsappFloat = document.getElementById("whatsapp-float");
  if (whatsappFloat) {
    if (urlWhatsapp) {
      whatsappFloat.href = urlWhatsapp;
      whatsappFloat.hidden = false;
    } else {
      whatsappFloat.hidden = true;
    }
  }
}

/**
 * Aplica o href a um elemento ou o desabilita elegantemente (sem link quebrado)
 * quando o dado correspondente ainda não foi configurado.
 */
function aplicarLinkOuDesabilitar(elementId, href) {
  const el = document.getElementById(elementId);
  if (!el) return;

  if (href) {
    el.href = href;
    el.removeAttribute("aria-disabled");
    el.removeAttribute("tabindex");
  } else {
    el.removeAttribute("href");
    el.setAttribute("aria-disabled", "true");
    el.setAttribute("tabindex", "-1");
  }
}

/**
 * Abre/fecha o menu mobile. Fecha automaticamente ao clicar em um link, ao
 * pressionar Esc e ao voltar para a largura de desktop.
 */
function configurarMenuMobile() {
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("menu-principal");

  if (!toggle || !nav) return;

  const fecharMenu = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", fecharMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") fecharMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) fecharMenu();
  });
}

/**
 * Adiciona uma sombra ao header depois de rolar a página. Só escreve no DOM
 * quando o estado realmente muda.
 */
function configurarRolagemHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;

  let comSombra = null;

  const atualizar = () => {
    const deveTerSombra = window.scrollY > 20;
    if (deveTerSombra !== comSombra) {
      comSombra = deveTerSombra;
      header.classList.toggle("is-scrolled", deveTerSombra);
    }
  };

  atualizar();
  window.addEventListener("scroll", atualizar, { passive: true });
}

/**
 * Aplica uma animação discreta de entrada às seções conforme entram na tela.
 * Respeita a preferência do usuário por movimento reduzido.
 */
function configurarAnimacoesReveal() {
  const prefereReducaoMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefereReducaoMovimento) return;

  const elementos = document.querySelectorAll(".section, .hero-text, .hero-image");
  elementos.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  elementos.forEach((el) => observer.observe(el));
}

/**
 * Marca no menu o link da seção visível no momento (aria-current), criando
 * um destaque de navegação conforme a rolagem.
 */
function configurarScrollSpy() {
  const links = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
  if (!links.length) return;

  const linkPorSecao = new Map();
  links.forEach((link) => {
    const id = link.getAttribute("href").slice(1);
    const secao = id && document.getElementById(id);
    if (secao) linkPorSecao.set(secao, link);
  });
  if (!linkPorSecao.size) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.removeAttribute("aria-current"));
        const link = linkPorSecao.get(entry.target);
        if (link) link.setAttribute("aria-current", "true");
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );

  linkPorSecao.forEach((_link, secao) => observer.observe(secao));
}

/**
 * Preenche automaticamente o ano de copyright no rodapé.
 */
function configurarCopyrightRodape() {
  const copy = document.getElementById("footer-copy");
  if (!copy) return;

  const anoAtual = new Date().getFullYear();
  copy.textContent = `© ${anoAtual} Insieme Assessoria. Todos os direitos reservados.`;
}

/**
 * Controla o item "Laboratório" do menu: pede usuário/senha na primeira vez
 * (guardando a sessão em sessionStorage) e, depois de autenticado, abre um
 * submenu com os projetos em teste (LAB_PROJETOS).
 */
function configurarLaboratorio() {
  const trigger = document.getElementById("lab-trigger");
  const dropdown = document.getElementById("lab-dropdown");
  const modal = document.getElementById("lab-modal");
  const form = document.getElementById("lab-login-form");
  const inputUsuario = document.getElementById("lab-user");
  const inputSenha = document.getElementById("lab-pass");
  const erro = document.getElementById("lab-error");

  if (!trigger || !dropdown || !modal || !form) return;

  // Login vale só até o próximo clique em outro item do menu — não fica
  // guardado entre sessões (sessionStorage) nem sobrevive à navegação.
  let autenticado = false;
  const estaAutenticado = () => autenticado;

  const preencherProjetos = () => {
    dropdown.innerHTML = "";

    if (!LAB_PROJETOS.length) {
      const vazio = document.createElement("li");
      vazio.className = "lab-dropdown__vazio";
      vazio.textContent = "Nenhum projeto publicado ainda.";
      dropdown.appendChild(vazio);
      return;
    }

    LAB_PROJETOS.forEach((projeto) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = projeto.url;
      link.textContent = projeto.nome;
      if (projeto.download) {
        link.setAttribute("download", "");
      } else {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      item.appendChild(link);
      dropdown.appendChild(item);
    });
  };

  const abrirDropdown = () => {
    preencherProjetos();
    dropdown.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
  };

  const fecharDropdown = () => {
    dropdown.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  };

  const abrirModal = () => {
    erro.hidden = true;
    form.reset();
    modal.hidden = false;
    inputUsuario.focus();
  };

  const fecharModal = () => {
    modal.hidden = true;
  };

  trigger.addEventListener("click", () => {
    if (!estaAutenticado()) {
      abrirModal();
    } else if (dropdown.hidden) {
      abrirDropdown();
    } else {
      fecharDropdown();
    }
  });

  modal.querySelectorAll("[data-lab-close]").forEach((el) => {
    el.addEventListener("click", fecharModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    fecharModal();
    fecharDropdown();
  });

  document.addEventListener("click", (event) => {
    if (!dropdown.hidden && !event.target.closest(".nav-lab")) {
      fecharDropdown();
    }
  });

  // Ao navegar para qualquer outro item do menu principal, exige login de
  // novo na próxima vez que "Laboratório" for selecionado.
  document.querySelectorAll(".main-nav > ul > li > a").forEach((link) => {
    link.addEventListener("click", () => {
      autenticado = false;
      fecharDropdown();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const credenciaisConfiguradas = Boolean(LAB_USUARIO && LAB_SENHA);
    const credenciaisCorretas =
      inputUsuario.value === LAB_USUARIO && inputSenha.value === LAB_SENHA;

    if (credenciaisConfiguradas && credenciaisCorretas) {
      autenticado = true;
      fecharModal();
      abrirDropdown();
    } else {
      erro.hidden = false;
    }
  });
}
