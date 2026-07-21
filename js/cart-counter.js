function atualizarContadorCarrinho() {
  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  const contador = document.getElementById("cartCount");
  if (contador) contador.textContent = carrinho.length;
}

document.addEventListener("DOMContentLoaded", atualizarContadorCarrinho);
document.addEventListener("carrinhoAtualizado", atualizarContadorCarrinho);
