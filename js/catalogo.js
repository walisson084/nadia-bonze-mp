import { db } from "../firebase.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ==========================
// PEGAR TIPO DA URL
// ==========================
const params = new URLSearchParams(window.location.search);
const tipo = params.get("tipo");

// título
document.getElementById("titulo").innerText =
  tipo ? tipo.toUpperCase() : "Produtos";

// ==========================
// CARREGAR PRODUTOS
// ==========================
async function carregar() {

  const container = document.getElementById("produtos");

  const snapshot = await getDocs(collection(db, "produtos"));

  container.innerHTML = "";

  snapshot.forEach(doc => {

    const p = doc.data();

    // 🔥 FILTRO POR TIPO
    if (tipo && p.tipo !== tipo) return;

    // 🔥 VERIFICAR ESTOQUE
    let temEstoque = false;

    if (p.tamanhos && p.tamanhos.length > 0) {
      temEstoque = p.tamanhos.some(t => t.estoque > 0);
    }

    if (!temEstoque) return;

    // =====================
    // CARD
    // =====================
    const div = document.createElement("div");
    div.className = "card";

    div.innerHTML = `
      <img src="${p.imagem || 'https://via.placeholder.com/150'}">
      <h3>${p.nome}</h3>
      <p>R$ ${p.preco}</p>
    `;

    container.appendChild(div);

  });

}
// =====================
// TAMANHOS DISPONÍVEIS
// =====================
let tamanhosHTML = "";

if (p.tamanhos && p.tamanhos.length > 0) {

  tamanhosHTML = `
    <select id="tam-${p.nome}">
      <option value="">Selecione</option>
      ${p.tamanhos
        .filter(t => t.estoque > 0)
        .map(t => `<option value="${t.nome}">${t.nome}</option>`)
        .join("")}
    </select>
  `;

}

// =====================
// CARD
// =====================
div.innerHTML = `
  <img src="${p.imagem || 'https://via.placeholder.com/150'}">
  <h3>${p.nome}</h3>
  <p>R$ ${p.preco}</p>

  ${tamanhosHTML}

  <button onclick="addCarrinho('${p.nome}', ${p.preco}, '${p.imagem}')">
    Comprar
  </button>
`;
carregar();