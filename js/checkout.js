import { db } from "../firebase.js";
import {
  collection,
  addDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const resumo = document.getElementById("resumo");

let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

function render() {
  let total = 0;

  carrinho.forEach(p => {
    total += p.preco;
    resumo.innerHTML += `<p>${p.nome} - R$ ${p.preco}</p>`;
  });

  resumo.innerHTML += `<h3>Total: R$ ${total}</h3>`;
}

async function finalizar() {

  const comprador = JSON.parse(localStorage.getItem("comprador"));

  await addDoc(collection(db, "pedidos"), {
    comprador,
    carrinho,
    data: new Date()
  });

  localStorage.removeItem("carrinho");

  alert("Pedido realizado!");
  window.location.href = "index.html";
}

render();
window.finalizar = finalizar;