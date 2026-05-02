// ===============================
// 🛒 STORAGE
// ===============================
function getCarrinho() {
  try {
    return JSON.parse(localStorage.getItem("carrinho")) || [];
  } catch {
    return [];
  }
}

function setCarrinho(carrinho) {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

// ===============================
// 💰 FORMATAÇÃO
// ===============================
function formatarPreco(valor) {
  return Number(valor || 0).toFixed(2).replace(".", ",");
}

// ===============================
// 📦 CARREGAR CARRINHO
// ===============================
function carregarCarrinho() {
  const carrinho = getCarrinho();

  const container = document.getElementById("lista-carrinho");
  const totalEl = document.getElementById("total");

  if (!container || !totalEl) return;

  container.innerHTML = "";

  let total = 0;

  if (carrinho.length === 0) {
    container.innerHTML = "<p class='vazio'>Seu carrinho está vazio</p>";
    totalEl.innerText = "R$ 0,00";
    return;
  }

  carrinho.forEach((produto, index) => {

    const nome = produto.nome || "Produto";
    const preco = Number(produto.preco || 0);
    const quantidade = produto.quantidade || 1;
    const imagem = produto.imagem || "";

    total += preco * quantidade;

    container.innerHTML += `
      <div class="item">

        <div class="item-info">
          ${
            imagem
              ? `<img src="${imagem}">`
              : `<div style="width:60px;height:60px;background:#eee;border-radius:8px;"></div>`
          }

          <div>
            <p class="item-nome">${nome}</p>
            <p class="item-preco">R$ ${formatarPreco(preco)}</p>

            <div style="display:flex; gap:8px; margin-top:5px;">
              <button onclick="diminuir(${index})">-</button>
              <span>${quantidade}</span>
              <button onclick="aumentar(${index})">+</button>
            </div>
          </div>
        </div>

        <button class="remover" onclick="removerItem(${index})">
          ❌
        </button>

      </div>
    `;
  });

  totalEl.innerText = "R$ " + formatarPreco(total);

  setCarrinho(carrinho);
}

// ===============================
// ➕ AUMENTAR
// ===============================
function aumentar(index) {
  let carrinho = getCarrinho();

  if (!carrinho[index]) return;

  carrinho[index].quantidade++;

  setCarrinho(carrinho);
  carregarCarrinho();
}

// ===============================
// ➖ DIMINUIR
// ===============================
function diminuir(index) {
  let carrinho = getCarrinho();

  if (!carrinho[index]) return;

  if (carrinho[index].quantidade > 1) {
    carrinho[index].quantidade--;
  } else {
    carrinho.splice(index, 1);
  }

  setCarrinho(carrinho);
  carregarCarrinho();
}

// ===============================
// ❌ REMOVER
// ===============================
function removerItem(index) {
  let carrinho = getCarrinho();

  carrinho.splice(index, 1);

  setCarrinho(carrinho);
  carregarCarrinho();
}

// ===============================
// 🚀 FINALIZAR (WHATSAPP)
// ===============================
function finalizarPedido() {
  const carrinho = getCarrinho();

  if (carrinho.length === 0) {
    alert("Seu carrinho está vazio");
    return;
  }

  let mensagem = "🛒 *Pedido:*\n\n";
  let total = 0;

  carrinho.forEach(item => {
    const preco = Number(item.preco || 0);
    const qtd = item.quantidade || 1;

    mensagem += `• ${item.nome} x${qtd} - R$ ${formatarPreco(preco)}\n`;

    total += preco * qtd;
  });

  mensagem += `\n💰 Total: R$ ${formatarPreco(total)}`;

  const numero = "5511999999999"; // 🔥 COLOCA SEU NÚMERO
  const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;

  window.open(url, "_blank");
}

// ===============================
// 🚀 INIT
// ===============================
window.addEventListener("DOMContentLoaded", () => {
  carregarCarrinho();

  document
    .getElementById("finalizar-btn")
    ?.addEventListener("click", finalizarPedido);
});

// ===============================
// 🌎 GLOBAL (HTML onclick)
// ===============================
window.aumentar = aumentar;
window.diminuir = diminuir;
window.removerItem = removerItem;