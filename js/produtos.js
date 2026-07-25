import { db, storage, auth } from "./firebase-config.js";
import {
  collection, addDoc, getDocs, deleteDoc, doc, onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  ref, uploadBytes, getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

/* ==========================
   CONFIG DE TAMANHOS/TIPOS
========================== */
const tamanhosPorCategoria = {
  "Vestuário": ["PP", "P", "M", "G", "GG", "XG"],
  "Calçado": Array.from({ length: 44 - 33 + 1 }, (_, i) => (33 + i).toString())
};

const tiposPorCategoria = {
  "Vestuário": ["Biquíni", "Maiô", "Saída de Praia", "Sunga"],
  "Calçado": ["Sandália", "Chinelo", "Rasteirinha"],
  "Outros": ["Acessório", "Bolsa", "Chapéu"]
};

/* ==========================
   ELEMENTOS DOM
========================== */
const categoriaSelect = document.getElementById("categoria");
const tipoSelect = document.getElementById("tipo");
const camposEstoque = document.getElementById("camposEstoque");
const inputImagem = document.getElementById("inputImagem");
const areaImagem = document.getElementById("areaImagem");
const previewImagem = document.getElementById("previewImagem");
const placeholderImagem = document.getElementById("placeholderImagem");
const formProduto = document.getElementById("formProduto");
const listaProdutos = document.getElementById("listaProdutos");
const btnSair = document.getElementById("btnSair");
const userEmailSpan = document.getElementById("userEmail");

let arquivoImagem = null;

/* ==========================
   AUTENTICAÇÃO
========================== */
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html"; // ajuste pro nome real da sua tela de login
  } else {
    userEmailSpan.textContent = user.email;
  }
});

btnSair.addEventListener("click", () => {
  signOut(auth).then(() => window.location.href = "login.html");
});

/* ==========================
   IMAGEM
========================== */
areaImagem.addEventListener("click", () => inputImagem.click());

inputImagem.addEventListener("change", () => {
  const file = inputImagem.files[0];
  if (!file) return;

  arquivoImagem = file;

  const reader = new FileReader();
  reader.onload = (e) => {
    previewImagem.src = e.target.result;
    previewImagem.style.display = "block";
    placeholderImagem.style.display = "none";
  };
  reader.readAsDataURL(file);
});

/* ==========================
   CATEGORIA -> TIPO + ESTOQUE
========================== */
categoriaSelect.addEventListener("change", () => {
  const categoria = categoriaSelect.value;
  atualizarTipos(categoria);
  atualizarCamposEstoque(categoria);
});

function atualizarTipos(categoria) {
  tipoSelect.innerHTML = "";
  const tipos = tiposPorCategoria[categoria];

  if (!tipos) {
    tipoSelect.disabled = true;
    tipoSelect.innerHTML = `<option value="">Selecione a categoria primeiro</option>`;
    return;
  }

  tipoSelect.disabled = false;
  tipoSelect.innerHTML = `<option value="">Selecione o tipo</option>`;
  tipos.forEach(tipo => {
    const opt = document.createElement("option");
    opt.value = tipo;
    opt.textContent = tipo;
    tipoSelect.appendChild(opt);
  });
}

function atualizarCamposEstoque(categoria) {
  camposEstoque.innerHTML = "";
  const tamanhos = tamanhosPorCategoria[categoria];

  if (tamanhos) {
    tamanhos.forEach(tam => {
      const linha = document.createElement("div");
      linha.classList.add("linha-estoque");
      linha.innerHTML = `
        <label class="label-tamanho">${tam}</label>
        <input type="number" min="0" class="qtd-tamanho" data-tamanho="${tam}" placeholder="0">
      `;
      camposEstoque.appendChild(linha);
    });
  } else if (categoria === "Outros") {
    camposEstoque.innerHTML = `
      <label>Quantidade em estoque</label>
      <input type="number" min="0" id="qtdOutros" placeholder="0">
    `;
  } else {
    camposEstoque.innerHTML = `<span class="aviso">Selecione a categoria primeiro</span>`;
  }
}

/* ==========================
   COLETAR ESTOQUE
========================== */
function coletarEstoque() {
  const estoque = {};

  document.querySelectorAll(".qtd-tamanho").forEach(input => {
    const tamanho = input.dataset.tamanho;
    const qtd = parseInt(input.value) || 0;
    if (qtd > 0) estoque[tamanho] = qtd;
  });

  const qtdOutros = document.getElementById("qtdOutros");
  if (qtdOutros && qtdOutros.value) {
    estoque["unico"] = parseInt(qtdOutros.value) || 0;
  }

  return estoque;
}

/* ==========================
   FORMATAR ESTOQUE
========================== */
function formatarEstoque(estoque) {
  return Object.entries(estoque)
    .map(([tam, qtd]) => `${tam}: ${qtd}`)
    .join(" | ") || "Sem estoque";
}

/* ==========================
   RENDERIZAR PRODUTOS (REAL-TIME)
========================== */
function renderizarProdutos() {
  const produtosRef = collection(db, "produtos");

  onSnapshot(produtosRef, (snapshot) => {
    listaProdutos.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const produto = docSnap.data();
      const id = docSnap.id;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><img src="${produto.imagem}" alt="${produto.nome}" class="thumb-produto"></td>
        <td>${produto.nome}</td>
        <td>${produto.categoria}</td>
        <td>${produto.tipo}</td>
        <td>${formatarEstoque(produto.estoque)}</td>
        <td>${produto.valorPromo ? `<s>R$ ${produto.valorReal.toFixed(2)}</s> R$ ${produto.valorPromo.toFixed(2)}` : `R$ ${produto.valorReal.toFixed(2)}`}</td>
        <td>
          <button class="btn-excluir" data-id="${id}"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      listaProdutos.appendChild(tr);
    });

    document.querySelectorAll(".btn-excluir").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        if (confirm("Excluir este produto?")) {
          await deleteDoc(doc(db, "produtos", id));
        }
      });
    });
  });
}

/* ==========================
   SUBMIT DO FORMULÁRIO
========================== */
formProduto.addEventListener("submit", async (e) => {
  e.preventDefault();

  const estoque = coletarEstoque();

  if (Object.keys(estoque).length === 0) {
    alert("Informe a quantidade em estoque de pelo menos um tamanho.");
    return;
  }

  const btnSubmit = formProduto.querySelector("button[type=submit]");
  btnSubmit.disabled = true;
  btnSubmit.textContent = "Salvando...";

  try {
    let imagemURL = "https://via.placeholder.com/60";

    if (arquivoImagem) {
      const storageRef = ref(storage, `produtos/${Date.now()}_${arquivoImagem.name}`);
      await uploadBytes(storageRef, arquivoImagem);
      imagemURL = await getDownloadURL(storageRef);
    }

    const produto = {
      nome: document.getElementById("nome").value,
      categoria: categoriaSelect.value,
      tipo: tipoSelect.value,
      imagem: imagemURL,
      valorReal: parseFloat(document.getElementById("valorReal").value),
      valorPromo: parseFloat(document.getElementById("valorPromo").value) || null,
      dataInicio: document.getElementById("dataInicio").value || null,
      dataFim: document.getElementById("dataFim").value || null,
      descricao: document.getElementById("descricao").value,
      estoque,
      criadoEm: new Date().toISOString()
    };

    await addDoc(collection(db, "produtos"), produto);

    formProduto.reset();
    camposEstoque.innerHTML = `<span class="aviso">Selecione a categoria primeiro</span>`;
    tipoSelect.innerHTML = `<option value="">Selecione a categoria primeiro</option>`;
    tipoSelect.disabled = true;
    previewImagem.style.display = "none";
    placeholderImagem.style.display = "block";
    arquivoImagem = null;

    alert("Produto cadastrado com sucesso!");
  } catch (err) {
    console.error(err);
    alert("Erro ao salvar produto: " + err.message);
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Salvar Produto`;
  }
});

/* ==========================
   INICIALIZAÇÃO
========================== */
renderizarProdutos();
