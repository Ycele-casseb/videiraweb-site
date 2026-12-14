{
  /* Na miniatura da vitrine, esconde a faixa de demonstração */
  if (location.hash === "#miniatura") {
    const bar = document.querySelector(".vw-bar");
    if (bar) bar.remove();
    document.documentElement.style.overflow = "hidden";
  }
  /* WhatsApp da Videira Web (55 + DDD + número) */
  const WHATSAPP = "5567996226553";
  const toast = document.createElement("div");
  toast.className = "vw-toast";
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  let t;
  window.vwAviso = (msg) => {
    toast.textContent = msg;
    toast.classList.add("on");
    clearTimeout(t);
    t = setTimeout(() => toast.classList.remove("on"), 3800);
  };
  for (const a of document.querySelectorAll("a.vw-q[data-modelo]")) {
    a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent("Olá! Vi no site da Videira Web e quero o modelo " + a.dataset.modelo + ".");
  }
  /* Botões do negócio fictício: no site de verdade abrem o WhatsApp, telefone ou mapa do cliente */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-demo]");
    if (!a) return;
    e.preventDefault();
    vwAviso(a.dataset.demo || "Este é só um modelo. No seu site, este botão abre o WhatsApp do seu negócio.");
  });
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    vwAviso("Este é só um modelo. No seu site, a mensagem do formulário chega para você.");
  });
}
