import { db } from "../firebase.js";

import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let lista = [];

// =========================
// ELEMENTOS
// =========================
const categoria = document.getElementById("categoria");
const tamanhosDiv = document.getElementById("tamanhos");

// =========================
// TAMANHOS DINÂMICOS
// =========================
categoria.addEventListener("change", () => {

  const cat = categoria.value;

  if (cat === "vestuario") {
    mostrarTamanhos(["PP","P","M","G","GG","XG"]);
  }
  else if (cat === "calcados") {
    mostrarTamanhos(["34","36","38","40","42", "44"]);
  }
  else {
    tamanhosDiv.style.display = "none";
  }

});

// =========================
// GERAR TAMANHOS
// =========================
function mostrarTamanhos(listaTamanhos) {

  tamanhosDiv.style.display = "block";

  tamanhosDiv.innerHTML = `
    <h4>Estoque por tamanho</h4>
    ${listaTamanhos.map(t => `
      <div class="tamanho-item">
        <label>${t}</label>
        <input type="number" id="qtd-${t}">
      </div>
    `).join("")}
  `;
}

// =========================
// SALVAR PRODUTO
// =========================
async function salvar() {

  const nome = document.getElementById("nome").value;
  const tipo = document.getElementById("tipo").value.toLowerCase();
  const cat = categoria.value;
  const preco = Number(document.getElementById("preco").value);
  const promo = Number(document.getElementById("promo").value);

  const file = document.getElementById("imagem").files[0];

  let imagemBase64 = "";

  if (file) {
    imagemBase64 = await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  let tamanhos = [];

  document.querySelectorAll('#tamanhos input').forEach(input => {

    const valor = Number(input.value);

    if (valor > 0) {
      tamanhos.push({
        nome: input.id.replace("qtd-",""),
        estoque: valor
      });
    }

  });

  await addDoc(collection(db, "produtos"), {
    nome,
    tipo,
    categoria: cat,
    preco,
    promo,
    tamanhos,
    imagem: imagemBase64
  });

  alert("Produto salvo!");
  carregarProdutos();
}

window.salvar = salvar;

// =========================
// CARREGAR PRODUTOS
// =========================
async function carregarProdutos() {

  const snapshot = await getDocs(collection(db, "produtos"));

  lista = [];

  snapshot.forEach(docSnap => {
    lista.push({
      id: docSnap.id,
      ...docSnap.data()
    });
  });

  render();
}

// =========================
// RENDER
// =========================
function render() {

  const div = document.getElementById("produtos");
  div.innerHTML = "";

  lista.forEach((p, i) => {

    div.innerHTML += `
      <div class="card">

        <img src="${p.imagem || ''}" width="100"
             onclick="trocarImagem(${i})">

        <input value="${p.nome}" 
          oninput="lista[${i}].nome=this.value">

        <input value="${p.tipo}" 
          oninput="lista[${i}].tipo=this.value">

        <select onchange="lista[${i}].categoria=this.value">
          <option value="vestuario" ${p.categoria==="vestuario"?"selected":""}>Vestuário</option>
          <option value="calcados" ${p.categoria==="calcados"?"selected":""}>Calçados</option>
          <option value="eletronicos" ${p.categoria==="eletronicos"?"selected":""}>Eletrônicos</option>
          <option value="outros" ${p.categoria==="outros"?"selected":""}>Outros</option>
        </select>

        <input type="number" value="${p.preco}" 
          oninput="lista[${i}].preco=this.value">

        <div>
          ${p.tamanhos?.map(t => `
            <div>${t.nome}: ${t.estoque}</div>
          `).join("")}
        </div>

        <button onclick="salvarEdicao(${i})">Salvar</button>
        <button onclick="excluir(${i})">Excluir</button>

      </div>
    `;
  });
}

// =========================
// TROCAR IMAGEM
// =========================
async function trocarImagem(i) {

  const input = document.createElement("input");
  input.type = "file";

  input.onchange = e => {

    const reader = new FileReader();

    reader.onload = () => {
      lista[i].imagem = reader.result;
      salvarEdicao(i);
    };

    reader.readAsDataURL(e.target.files[0]);
  };

  input.click();
}

// =========================
// SALVAR EDIÇÃO
// =========================
async function salvarEdicao(i) {

  const p = lista[i];

  await updateDoc(doc(db, "produtos", p.id), {
    nome: p.nome,
    tipo: p.tipo,
    categoria: p.categoria,
    preco: Number(p.preco),
    promo: Number(p.promo),
    tamanhos: p.tamanhos || [],
    imagem: p.imagem || ""
  });

  alert("Atualizado!");
  carregarProdutos();
}

// =========================
// EXCLUIR
// =========================
async function excluir(i) {

  if (!confirm("Excluir produto?")) return;

  await deleteDoc(doc(db, "produtos", lista[i].id));

  carregarProdutos();
}

// =========================
// BUSCAR
// =========================
function buscar() {

  const termo = document.getElementById("busca").value.toLowerCase();

  const filtrado = lista.filter(p =>
    p.nome.toLowerCase().includes(termo)
  );

  const div = document.getElementById("produtos");
  div.innerHTML = "";

  filtrado.forEach(p => {
    div.innerHTML += `
      <div class="card">
        <img src="${p.imagem}">
        <h4>${p.nome}</h4>
      </div>
    `;
  });
}

window.buscar = buscar;

// INIT
carregarProdutos();