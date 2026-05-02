import { db } from "../firebase.js";
import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const lista = document.getElementById("lista");

async function carregar() {

  const snapshot = await getDocs(collection(db, "pedidos"));

  snapshot.forEach(doc => {
    const p = doc.data();

    let total = 0;

    let produtosHTML = "";

    p.carrinho.forEach(item => {
      total += item.preco;

      produtosHTML += `
        <div class="produto">
          <span>${item.nome}</span>
          <span>R$ ${item.preco}</span>
        </div>
      `;
    });

    lista.innerHTML += `
      <div class="pedido">
        
        <div class="pedido-header">
          <span>${p.comprador.nome}</span>
          <span class="status pendente">Pendente</span>
        </div>

        <div class="cliente">
          ${p.comprador.endereco} - ${p.comprador.cidade}
        </div>

        ${produtosHTML}

        <div class="total">
          Total: R$ ${total}
        </div>

      </div>
    `;
  });
}

carregar();