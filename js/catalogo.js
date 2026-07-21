import { db } from "./firebase-config.js";
import {
  collection, getDocs, query, where, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const grid = document.getElementById("produtosGrid");
const filtros = document.querySelectorAll(".filtro-btn");

// Lê categoria da URL (?cat=biquines) se vier do menu do header
const urlParams = new URLSearchParams(window.location.search);
const catInicial = urlParams.get("cat") || "todos";

async function carregarProdutos(categoria = "todos") {
  grid.innerHTML = `<p class="carregando">Carregando produtos...</p>`;
  try {
    const produtosRef = collection(db, "produtos");
    const q = categoria === "todos"
      ? query(produtosRef, orderBy("nome"))
      : query(produtosRef, where("categoria", "==", categoria), orderBy("nome"));

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      grid.innerHTML = `<p class="carregando">Nenhum produto encontrado.</p>`;
      return;
    }

    grid.innerHTML = "";
    snapshot.forEach((doc) => {
      grid.innerHTML += criarCardProduto(doc.id, doc.data());
    });
  } catch (erro) {
    console.error("Erro ao carregar produtos:", erro);
    grid.innerHTML = `<p class="carregando">Erro ao carregar produtos.</p>`;
  }
}

function criarCardProduto(id, produto) {
  const imagem = produto.imagem || "";
  const nome   = escapeHtml(produto.nome || "Produto");
  const preco  = Number(produto.preco || 0);

  return `
    <div class="card" data-id="${id}">
      <img src="${imagem}" alt="${nome}">
      <h3>${nome}</h3>
      <p class="preco">R$ ${preco.toFixed(2).replace('.', ',')}</p>
      <button data-id="${id}" data-nome="${nome}" data-preco="${preco}" data-imagem="${imagem}" class="btn-add">
        Adicionar ao Carrinho
      </button>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Delegação de evento nos botões "Adicionar"
grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-add");
  if (!btn) return;
  adicionarAoCarrinho(
    btn.dataset.id,
    btn.dataset.nome,
    Number(btn.dataset.preco),
    btn.dataset.imagem
  );
});

// Filtros
filtros.forEach((btn) => {
  btn.addEventListener("click", () => {
    filtros.forEach((b) => b.classList.remove("ativo"));
    btn.classList.add("ativo");
    carregarProdutos(btn.dataset.categoria);
  });
});

// Marca filtro ativo conforme a URL
filtros.forEach((btn) => {
  if (btn.dataset.categoria === catInicial) {
    filtros.forEach((b) => b.classList.remove("ativo"));
    btn.classList.add("ativo");
  }
});

// ── Adiciona ao carrinho (mesma chave usada em carrinho.js: nb_cart) ──
function adicionarAoCarrinho(id, nome, preco, imagem) {
  const cart = JSON.parse(localStorage.getItem("nb_cart")) || [];
  const existente = cart.find(item => item.key === id);

  if (existente) {
    existente.qty += 1;
  } else {
    cart.push({ key: id, nome, preco, imagem, qty: 1, tamanho: "" });
  }

  localStorage.setItem("nb_cart", JSON.stringify(cart));
  atualizarContadorCarrinho();
  mostrarToast("Produto adicionado ao carrinho! 🛍️");
}

function atualizarContadorCarrinho() {
  const cart = JSON.parse(localStorage.getItem("nb_cart")) || [];
  const total = cart.reduce((s, i) => s + i.qty, 0);
  const badge = document.getElementById("carrinhoBadge");
  if (badge) badge.textContent = total;
}

function mostrarToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.className = "toast show";
  setTimeout(() => t.classList.remove("show"), 3000);
}

// Inicializa
atualizarContadorCarrinho();
carregarProdutos(catInicial);
