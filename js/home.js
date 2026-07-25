import { db } from "./firebase-config.js";
import { collection, query, where, limit, getDocs } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

async function carregarDestaques() {
  const grid = document.getElementById("gridDestaques");

  if (!grid) {
    console.error("Elemento #gridDestaques não encontrado no HTML.");
    return;
  }

  try {
    const produtosRef = collection(db, "produtos");
    const q = query(produtosRef, where("destaque", "==", true), limit(8));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      grid.innerHTML = "<p class='sem-produtos'>Nenhum produto em destaque no momento.</p>";
      return;
    }

    grid.innerHTML = "";
    snapshot.forEach((doc) => {
      const produto = doc.data();
      const card = document.createElement("div");
      card.classList.add("card-produto");
      card.innerHTML = `
        <img src="${produto.imagem || 'img/placeholder.png'}" alt="${produto.nome || 'Produto'}">
        <h3>${produto.nome || 'Produto sem nome'}</h3>
        <p class="preco">R$ ${Number(produto.preco || 0).toFixed(2)}</p>
        <button class="btn-add-carrinho" data-id="${doc.id}">Adicionar</button>
      `;
      grid.appendChild(card);
    });

    document.querySelectorAll(".btn-add-carrinho").forEach((btn) => {
      btn.addEventListener("click", () => adicionarAoCarrinho(btn.dataset.id));
    });

  } catch (erro) {
    console.error("Erro ao carregar produtos:", erro);
    grid.innerHTML = "<p class='erro-msg'>Erro ao carregar produtos. Tente novamente.</p>";
  }
}

function adicionarAoCarrinho(id) {
  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  carrinho.push(id);
  localStorage.setItem("carrinho", JSON.stringify(carrinho));

  document.dispatchEvent(new Event("carrinhoAtualizado"));
  if (window.mostrarToast) window.mostrarToast("Produto adicionado ao carrinho!");
}

document.addEventListener("DOMContentLoaded", carregarDestaques);
