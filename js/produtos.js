import { db, storage, collection, addDoc, getDocs, doc, deleteDoc, ref, uploadBytes, getDownloadURL } from "./firebase-config.js";

console.log("produtos.js carregado ✅");

const form = document.getElementById('formProduto');
const inputImagem = document.getElementById('inputImagem');
const areaImagem = document.getElementById('areaImagem');
const previewImagem = document.getElementById('previewImagem');
const placeholderImagem = document.getElementById('placeholderImagem');
const categoriaSelect = document.getElementById('categoria');
const camposEstoque = document.getElementById('camposEstoque');
const listaProdutos = document.getElementById('listaProdutos');

let arquivoImagem = null;

// ---- ABRIR SELETOR DE IMAGEM ----
areaImagem.addEventListener('click', () => {
  console.log("Área de imagem clicada");
  inputImagem.click();
});

inputImagem.addEventListener('change', () => {
  console.log("Arquivo selecionado:", inputImagem.files[0]);
  const file = inputImagem.files[0];
  if (file) {
    arquivoImagem = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImagem.src = e.target.result;
      previewImagem.style.display = 'block';
      placeholderImagem.style.display = 'none';
    };
    reader.readAsDataURL(file);
  }
});

// ---- MONTAR CAMPOS DE ESTOQUE ----
categoriaSelect.addEventListener('change', () => {
  console.log("Categoria mudou para:", categoriaSelect.value);
  montarEstoque();
});

function montarEstoque() {
  const categoria = categoriaSelect.value;
  camposEstoque.innerHTML = '';

  if (categoria === 'Vestuário') {
    ['PP','P','M','G','GG','XG'].forEach(tam => {
      camposEstoque.innerHTML += `
        <label>${tam}</label>
        <input type="number" min="0" class="estoque-item" data-chave="${tam}" value="0">
      `;
    });
  } else if (categoria === 'Calçado') {
    for (let n = 33; n <= 44; n++) {
      camposEstoque.innerHTML += `
        <label>${n}</label>
        <input type="number" min="0" class="estoque-item" data-chave="${n}" value="0">
      `;
    }
  } else if (categoria) {
    camposEstoque.innerHTML = `
      <label>Qtd</label>
      <input type="number" min="0" class="estoque-item" data-chave="quantidade" value="0">
    `;
  }
}

function coletarEstoque() {
  const estoque = {};
  document.querySelectorAll('.estoque-item').forEach(input => {
    estoque[input.dataset.chave] = Number(input.value);
  });
  return estoque;
}

// ---- SALVAR PRODUTO ----
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  console.log("Salvando produto...");

  let imagemUrl = '';

  try {
    if (arquivoImagem) {
      const storageRef = ref(storage, `produtos/${Date.now()}_${arquivoImagem.name}`);
      await uploadBytes(storageRef, arquivoImagem);
      imagemUrl = await getDownloadURL(storageRef);
    }

    const produto = {
      nome: document.getElementById('nome').value,
      categoria: document.getElementById('categoria').value,
      tipo: document.getElementById('tipo').value,
      valorReal: Number(document.getElementById('valorReal').value),
      valorPromo: Number(document.getElementById('valorPromo').value) || 0,
      dataInicio: document.getElementById('dataInicio').value || '',
      dataFim: document.getElementById('dataFim').value || '',
      descricao: document.getElementById('descricao').value,
      imagemUrl: imagemUrl,
      estoque: coletarEstoque(),
      criadoEm: new Date().toISOString()
    };

    await addDoc(collection(db, 'produtos'), produto);
    console.log("Produto salvo com sucesso!", produto);

    alert('Produto cadastrado com sucesso!');
    form.reset();
    previewImagem.style.display = 'none';
    placeholderImagem.style.display = 'block';
    camposEstoque.innerHTML = '';
    arquivoImagem = null;

    carregarProdutos();
  } catch (err) {
    console.error("Erro ao salvar produto:", err);
    alert("Erro ao salvar produto: " + err.message);
  }
});

// ---- CARREGAR LISTA ----
async function carregarProdutos() {
  listaProdutos.innerHTML = '';
  const snapshot = await getDocs(collection(db, 'produtos'));

  snapshot.forEach(docSnap => {
    const p = docSnap.data();
    listaProdutos.innerHTML += `
      <tr>
        <td><img src="${p.imagemUrl || ''}"></td>
        <td>${p.nome}</td>
        <td>${p.categoria}</td>
        <td>${p.tipo}</td>
        <td>R$ ${Number(p.valorReal).toFixed(2)}</td>
        <td><button onclick="removerProduto('${docSnap.id}')">Remover</button></td>
      </tr>
    `;
  });
}

window.removerProduto = async function(id) {
  if (confirm('Deseja remover este produto?')) {
    await deleteDoc(doc(db, 'produtos', id));
    carregarProdutos();
  }
};

carregarProdutos();
