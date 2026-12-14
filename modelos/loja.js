{
  /* Catálogo com pedido pelo WhatsApp. Cada página define window.LOJA = { produtos: [...] } */
  const L = window.LOJA || { produtos: [] };
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Desenhos simples no lugar das fotos (no site real entram as fotos dos produtos) */
  const desenho = {
    bolo: (a, b) => `<ellipse cx="60" cy="86" rx="44" ry="7" fill="#0002"/><rect x="24" y="52" width="72" height="32" rx="6" fill="${a}"/><rect x="30" y="30" width="60" height="26" rx="6" fill="${b}"/><path d="M30 38q8 10 15 0t15 0 15 0 15 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="24" r="6" fill="#d62839"/>`,
    cupcake: (a, b) => `<path d="M38 56h44l-6 30H44z" fill="${a}"/><circle cx="50" cy="48" r="13" fill="${b}"/><circle cx="70" cy="48" r="13" fill="${b}"/><circle cx="60" cy="36" r="14" fill="${b}"/><circle cx="60" cy="22" r="5" fill="#d62839"/>`,
    docinhos: (a, b) => `<rect x="20" y="40" width="80" height="46" rx="8" fill="${b}"/>${[0, 1, 2].map((i) => `<circle cx="${36 + i * 24}" cy="52" r="9" fill="${a}"/><circle cx="${36 + i * 24}" cy="74" r="9" fill="${a}"/>`).join("")}`,
    torta: (a, b) => `<path d="M20 70L96 40v38H20z" fill="${b}"/><path d="M20 70L96 40l4 6-76 30z" fill="${a}"/><circle cx="70" cy="46" r="6" fill="#d62839"/>`,
    camiseta: (a, b) => `<path d="M40 22l-24 14 10 18 10-6v40h48V48l10 6 10-18-24-14c-2 8-10 12-20 12s-18-4-20-12z" fill="${a}"/><path d="M48 54h24" stroke="${b}" stroke-width="6" stroke-linecap="round"/>`,
    vestido: (a, b) => `<path d="M48 16h24l-2 20 22 54H28l22-54z" fill="${a}"/><path d="M46 38h28" stroke="${b}" stroke-width="5"/>`,
    calca: (a, b) => `<path d="M38 18h44l4 72H66l-6-48-6 48H34z" fill="${a}"/><path d="M38 26h44" stroke="${b}" stroke-width="5"/>`,
    bone: (a, b) => `<path d="M30 66a30 30 0 0 1 60 0z" fill="${a}"/><path d="M84 66h24q0 8-12 8H84z" fill="${b}"/><circle cx="60" cy="36" r="4" fill="${b}"/>`,
    vaso: (a, b) => `<path d="M60 52c-8-20-20-30-30-32 2 14 12 26 30 32zM60 52c6-22 18-34 30-36 0 14-10 28-30 36zM60 52V30" fill="${b}" stroke="${b}" stroke-width="3"/><path d="M40 54h40l-6 36H46z" fill="${a}"/>`,
    vela: (a, b) => `<rect x="38" y="44" width="44" height="46" rx="8" fill="${a}"/><rect x="42" y="38" width="36" height="10" rx="4" fill="${b}"/><path d="M60 38c-6-8 0-16 0-20 6 6 8 14 0 20z" fill="#f4a300"/>`,
    almofada: (a, b) => `<rect x="22" y="30" width="76" height="56" rx="16" fill="${a}"/><path d="M34 58h52M60 38v40" stroke="${b}" stroke-width="4"/>`,
    quadro: (a, b) => `<rect x="24" y="22" width="72" height="66" rx="3" fill="${a}"/><rect x="32" y="30" width="56" height="50" fill="#fff"/><path d="M32 80l18-24 12 14 10-10 16 20z" fill="${b}"/><circle cx="74" cy="42" r="5" fill="${b}"/>`
  };
  const fig = (p) => `<svg viewBox="0 0 120 100" aria-hidden="true">${(desenho[p.tipo] || desenho.quadro)(p.c1 || "#999", p.c2 || "#ccc")}</svg>`;

  const grade = document.getElementById("grade");
  const filtros = document.getElementById("filtros");
  const itensEl = document.getElementById("itens");
  const totalEl = document.getElementById("total");
  const qtdEl = document.getElementById("qtd");
  const pedido = new Map();
  let cat = "Todos";

  const cats = ["Todos", ...new Set(L.produtos.map((p) => p.cat))];
  filtros.innerHTML = cats.map((c) => `<button type="button" class="ft" aria-pressed="${c === cat}">${esc(c)}</button>`).join("");
  filtros.addEventListener("click", (e) => {
    const b = e.target.closest(".ft");
    if (!b) return;
    cat = b.textContent;
    for (const x of filtros.children) x.setAttribute("aria-pressed", x === b);
    desenhaGrade();
  });

  function desenhaGrade() {
    grade.innerHTML = L.produtos
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => cat === "Todos" || p.cat === cat)
      .map(({ p, i }) => `<article class="pd"><div class="pd-img" style="background:${p.fundo || "#f3f3f3"}">${fig(p)}</div><div class="pd-txt"><h3>${esc(p.n)}</h3><p>${esc(p.d || "")}</p><div class="pd-pe"><b>${brl(p.preco)}</b><button type="button" class="add" data-i="${i}">Adicionar</button></div></div></article>`)
      .join("");
  }
  grade.addEventListener("click", (e) => {
    const b = e.target.closest(".add");
    if (!b) return;
    const i = +b.dataset.i;
    pedido.set(i, (pedido.get(i) || 0) + 1);
    desenhaPedido();
    window.vwAviso && vwAviso(L.produtos[i].n + " foi para o seu pedido.");
  });

  function desenhaPedido() {
    let total = 0, qtd = 0;
    itensEl.innerHTML = [...pedido].map(([i, q]) => {
      const p = L.produtos[i];
      total += p.preco * q; qtd += q;
      return `<li><span>${q}× ${esc(p.n)}</span><span class="li-d"><b>${brl(p.preco * q)}</b><button type="button" class="rm" data-i="${i}" aria-label="Tirar um">−</button></span></li>`;
    }).join("") || `<li class="vazio">Seu pedido está vazio. Toque em Adicionar.</li>`;
    totalEl.textContent = brl(total);
    if (qtdEl) qtdEl.textContent = qtd;
  }
  itensEl.addEventListener("click", (e) => {
    const b = e.target.closest(".rm");
    if (!b) return;
    const i = +b.dataset.i, q = pedido.get(i) - 1;
    q > 0 ? pedido.set(i, q) : pedido.delete(i);
    desenhaPedido();
  });
  document.getElementById("enviar").addEventListener("click", () => {
    window.vwAviso && vwAviso(pedido.size
      ? "Este é só um modelo. No seu site, o pedido vai pronto para o seu WhatsApp, com os itens e o total."
      : "Adicione algum produto primeiro.");
  });

  desenhaGrade();
  desenhaPedido();
}
