import { db, storage } from "./firebase-config.js";
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import {
  ref, uploadBytes, getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-storage.js";

// ===============================
// 📏 TAMANHOS POR CATEGORIA
// ===============================
const TAMANHOS_VESTUARIO = ["PP", "P", "M", "G", "GG", "XG"];
const TAMANHOS_CALCADO = ["33", "34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44"];

const lista = document.getElementById("listaEstoque");
const inputBusca = document.getElementById("buscaEmpresa");
const btnBuscar = document.getElementById("btnBuscar");
const btnAdicionar = document.getElementById("btnAdicionar");

let produtos = [];
let todosProdutos = [];

// ===============================
// 🔤 NORMALIZAR TEXTO (remover acento e minúsculo)
// ===============================
function normalizar(texto) {
  return (texto || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// ===============================
// 📥 CARREGAR PRODUTOS
// ===============================
async function carregarTodos() {
  const snap = await getDocs(collection(db, "produtos"));
  todosProdutos = [];
  snap.forEach(docItem => {
    todosProdutos.push({ id: docItem.id, ...docItem.data() });
  });
  produtos = [...todosProdutos];
  renderizar();
}

// ===============================
// 🔍 FILTRAR
// ===============================
function filtrar() {
  const termo = normalizar(inputBusca.value.trim());

  if (!termo) {
    produtos = [...todosProdutos];
    renderizar();
    return;
  }

  produtos = todosProdutos.filter(p => {
    const nome = normalizar(p.nomeProduto);
    const categoria = normalizar(p.categoria);
    return nome.includes(termo) || categoria.includes(termo);
  });

  renderizar();
}

btnBuscar.addEventListener("click", filtrar);
inputBusca.addEventListener("keyup", e => {
  if (e.key === "Enter") filtrar();
});

// ===============================
// 🧩 GERAR HTML DE ESTOQUE (por categoria)
// ===============================
function gerarEstoqueHTML(categoria, id, tamanhosSalvos = [], quantidadeSalva = 0) {
  if (categoria === "vestuario" || categoria === "calcado") {
    const tamanhos = categoria === "calcado" ? TAMANHOS_CALCADO : TAMANHOS_VESTUARIO;

    return `
      <div class="estoque-box" id="estoqueBox-${id}">
        <strong>Estoque por tamanho</strong>
        <div class="grid-tamanhos">
          ${tamanhos.map(t => {
            const item = tamanhosSalvos.find(x => x.nome === t);
            const valor = item ? item.estoque : 0;
            return `
              <div class="tamanho-item">
                <span>${t}</span>
                <input type="number" id="${t}-${id}" value="${valor}" min="0">
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  } else {
    return `
      <div class="estoque-box" id="estoqueBox-${id}">
        <label>Estoque</label>
        <input id="qtd-${id}" type="number" value="${quantidadeSalva}" min="0">
      </div>
    `;
  }
}

// ===============================
// 🎯 RENDERIZAR LISTA
// ===============================
function renderizar() {
  lista.innerHTML = "";

  if (!produtos.length) {
    lista.innerHTML = "<p>Nenhum produto encontrado</p>";
    return;
  }

  produtos.forEach(p => {
    const categoria = p.categoria || "eletronico";
    const imagem = p.imagem || "img/sem-imagem.png";

    const estoqueHTML = gerarEstoqueHTML(categoria, p.id, p.tamanhos || [], p.quantidade || 0);

    lista.innerHTML += `
      <div class="card">
        <img src="${imagem}" class="img-produto" data-id="${p.id}" title="Clique para trocar imagem">
        <div class="info">
          <input id="nome-${p.id}" value="${p.nomeProduto || ""}" placeholder="Nome do produto">

          <select id="categoria-${p.id}" data-id="${p.id}" class="selectCategoria">
            <option value="vestuario" ${categoria === "vestuario" ? "selected" : ""}>Vestuário</option>
            <option value="calcado" ${categoria === "calcado" ? "selected" : ""}>Calçado</option>
            <option value="acessorio" ${categoria === "acessorio" ? "selected" : ""}>Acessório</option>
            <option value="eletronico" ${categoria === "eletronico" ? "selected" : ""}>Eletrônico</option>
          </select>

          <input id="preco-${p.id}" type="number" value="${p.precoNormal || 0}" placeholder="Preço normal">
          <input id="promo-${p.id}" type="number" value="${p.precoPromo || 0}" placeholder="Preço promo">
          <input id="inicio-${p.id}" type="date" value="${p.inicioPromo || ""}">
          <input id="fim-${p.id}" type="date" value="${p.fimPromo || ""}">
          <textarea id="desc-${p.id}" placeholder="Descrição">${p.descricao || ""}</textarea>

          ${estoqueHTML}

          <input type="file" id="imgInput-${p.id}" accept="image/*" style="display:none;">

          <button class="btnSalvar" data-id="${p.id}">Salvar</button>
          <button class="btnExcluir" data-id="${p.id}">Excluir</button>
        </div>
      </div>
    `;
  });

  ativarEventos();
}

// ===============================
// 🔄 TROCAR CATEGORIA DINAMICAMENTE
// ===============================
function trocarCategoria(id) {
  const categoria = document.getElementById(`categoria-${id}`).value;
  const boxAntigo = document.getElementById(`estoqueBox-${id}`);
  const novoHTML = gerarEstoqueHTML(categoria, id, [], 0);
  boxAntigo.outerHTML = novoHTML;
}

// ===============================
// 🖼️ TROCAR IMAGEM
// ===============================
function trocarImagem(id) {
  const input = document.getElementById(`imgInput-${id}`);
  input.click();

  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;

    try {
      const storageRef = ref(storage, `produtos/${id}-${Date.now()}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);

      await updateDoc(doc(db, "produtos", id), { imagem: url });
      alert("Imagem atualizada!");
      carregarTodos();
    } catch (erro) {
      console.error(erro);
      alert("Erro ao enviar imagem");
    }
  };
}

// ===============================
// 🔥 ATIVAR EVENTOS DOS CARDS
// ===============================
function ativarEventos() {

  // Troca de categoria em tempo real
  document.querySelectorAll(".selectCategoria").forEach(sel => {
    sel.onchange = () => trocarCategoria(sel.dataset.id);
  });

  // Salvar
  document.querySelectorAll(".btnSalvar").forEach(btn => {
    btn.onclick = async () => {
      const id = btn.dataset.id;
      const categoria = document.getElementById(`categoria-${id}`).value;

      let dados = {
        nomeProduto: document.getElementById(`nome-${id}`).value,
        categoria,
        precoNormal: Number(document.getElementById(`preco-${id}`).value) || 0,
        precoPromo: Number(document.getElementById(`promo-${id}`).value) || 0,
        inicioPromo: document.getElementById(`inicio-${id}`).value || null,
        fimPromo: document.getElementById(`fim-${id}`).value || null,
        descricao: document.getElementById(`desc-${id}`).value || ""
      };

      if (categoria === "vestuario" || categoria === "calcado") {
        const tamanhos = categoria === "calcado" ? TAMANHOS_CALCADO : TAMANHOS_VESTUARIO;
        let listaT = [];
        let total = 0;

        tamanhos.forEach(t => {
          const input = document.getElementById(`${t}-${id}`);
          const valor = input ? Number(input.value) || 0 : 0;
          listaT.push({ nome: t, estoque: valor });
          total += valor;
        });

        dados.tamanhos = listaT;
        dados.quantidade = total;
      } else {
        const qtdInput = document.getElementById(`qtd-${id}`);
        dados.quantidade = qtdInput ? Number(qtdInput.value) || 0 : 0;
        dados.tamanhos = [];
      }

      try {
        await updateDoc(doc(db, "produtos", id), dados);
        alert("Produto atualizado!");
        carregarTodos();
      } catch (erro) {
        console.error(erro);
        alert("Erro ao salvar produto");
      }
    };
  });

  // Excluir
  document.querySelectorAll(".btnExcluir").forEach(btn => {
    btn.onclick = async () => {
      const id = btn.dataset.id;
      if (!confirm("Deseja realmente excluir este produto?")) return;

      try {
        await deleteDoc(doc(db, "produtos", id));
        carregarTodos();
      } catch (erro) {
        console.error(erro);
        alert("Erro ao excluir produto");
      }
    };
  });

  // Clique na imagem para trocar
  document.querySelectorAll(".img-produto").forEach(img => {
    img.onclick = () => trocarImagem(img.dataset.id);
  });
}

// ===============================
// ➕ ADICIONAR NOVO PRODUTO
// ===============================
btnAdicionar.addEventListener("click", async () => {
  const nome = document.getElementById("novoNome").value.trim();
  const categoria = document.getElementById("novaCategoria").value;
  const preco = Number(document.getElementById("novoPreco").value) || 0;
  const promo = Number(document.getElementById("novoPromo").value) || 0;
  const inicio = document.getElementById("novoInicio").value || null;
  const fim = document.getElementById("novoFim").value || null;
  const desc = document.getElementById("novaDesc").value.trim();
  const arquivoImg = document.getElementById("novaImagem").files[0];

  if (!nome) {
    alert("Digite o nome do produto");
    return;
  }

  let imagemURL = "img/sem-imagem.png";

  try {
    let novoProduto = {
      nomeProduto: nome,
      categoria,
      precoNormal: preco,
      precoPromo: promo,
      inicioPromo: inicio,
      fimPromo: fim,
      descricao: desc,
      imagem: imagemURL,
      quantidade: 0,
      tamanhos: []
    };

    if (categoria === "vestuario") {
      novoProduto.tamanhos = TAMANHOS_VESTUARIO.map(t => ({ nome: t, estoque: 0 }));
    } else if (categoria === "calcado") {
      novoProduto.tamanhos = TAMANHOS_CALCADO.map(t => ({ nome: t, estoque: 0 }));
    }

    const docRef = await addDoc(collection(db, "produtos"), novoProduto);

    if (arquivoImg) {
      const storageRef = ref(storage, `produtos/${docRef.id}-${Date.now()}`);
      await uploadBytes(storageRef, arquivoImg);
      imagemURL = await getDownloadURL(storageRef);
      await updateDoc(doc(db, "produtos", docRef.id), { imagem: imagemURL });
    }

    alert("Produto adicionado com sucesso!");

    document.getElementById("novoNome").value = "";
    document.getElementById("novoPreco").value = "";
    document.getElementById("novoPromo").value = "";
    document.getElementById("novoInicio").value = "";
    document.getElementById("novoFim").value = "";
    document.getElementById("novaDesc").value = "";
    document.getElementById("novaImagem").value = "";

    carregarTodos();
  } catch (erro) {
    console.error(erro);
    alert("Erro ao adicionar produto");
  }
});

// ===============================
// 🚀 INICIALIZAÇÃO
// ===============================
carregarTodos();
