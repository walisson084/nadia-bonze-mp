import { db } from "../firebase.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const menu = document.getElementById("menu-produtos");
const btn = document.querySelector(".dropbtn");

// =========================
// CARREGAR TIPOS
// =========================
async function carregarTipos() {

  try {

    const snapshot = await getDocs(collection(db, "produtos"));

    const tipos = new Set();

    snapshot.forEach(doc => {
      const p = doc.data();

      if (p.tipo) {
        tipos.add(p.tipo.toLowerCase());
      }
    });

    menu.innerHTML = "";

    if (tipos.size === 0) {
      menu.innerHTML = "<span style='padding:10px'>Nenhum produto</span>";
      return;
    }

    tipos.forEach(tipo => {

      const link = document.createElement("a");

      const nome =
        tipo.charAt(0).toUpperCase() + tipo.slice(1);

      link.textContent = nome;

      link.href = `catalogo.html?tipo=${tipo}`;

      menu.appendChild(link);
    });

  } catch (erro) {
    console.error("Erro Firebase:", erro);
    menu.innerHTML = "<span style='padding:10px'>Erro ao carregar</span>";
  }
}

// =========================
// DROPDOWN
// =========================
btn.addEventListener("click", (e) => {
  e.stopPropagation();
  menu.classList.toggle("show");
});

document.addEventListener("click", () => {
  menu.classList.remove("show");
});

// =========================
// START
// =========================
carregarTipos();