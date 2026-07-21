import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore, collection, addDoc, getDocs, doc,
  updateDoc, deleteDoc, orderBy, query
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// >>> mesmas credenciais do produtos.js <<<
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJETO",
  storageBucket: "SEU_PROJETO.appspot.com",
  messagingSenderId: "SEU_ID",
  appId: "SEU_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let clientes = [];
let produtosTemp = []; // produtos sendo adicionados no modal atual

document.addEventListener('DOMContentLoaded', () => {
  carregarClientes();

  document.getElementById('btnNovoCliente').addEventListener('click', abrirNovoCliente);
  document.getElementById('btnCancelar').addEventListener('click', fecharModal);
  document.getElementById('btnAddProduto').addEventListener('click', adicionarProdutoTemp);
  document.getElementById('formCliente').addEventListener('submit', salvarCliente);
  document.getElementById('buscaCliente').addEventListener('input', filtrarClientes);
});

/* ================== CARREGAR ================== */
async function carregarClientes(){
  const q = query(collection(db, "clientes"), orderBy("criadoEm", "desc"));
  const snap = await getDocs(q);
  clientes = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  render();
}

function render(lista = clientes){
  const container = document.getElementById('listaClientes');

  if(lista.length === 0){
    container.innerHTML = '<p style="text-align:center;">Nenhum cliente cadastrado.</p>';
    return;
  }

  container.innerHTML = lista.map(c => {
    const totalCliente = (c.produtos || []).reduce((s,p) => s + Number(p.valor), 0);
    const telefoneLimpo = (c.telefone || '').replace(/\D/g,'');

    return `
      <div class="cliente-card">
        <div class="cliente-topo">
          <span class="cliente-nome">${c.nome}</span>
          <div class="cliente-acoes">
            <button onclick="editarCliente('${c.id}')">Editar</button>
            <button onclick="excluirCliente('${c.id}')">Excluir</button>
          </div>
        </div>

        <div class="cliente-info"><b>Telefone:</b> ${c.telefone}</div>
        <div class="cliente-info"><b>Endereço:</b> ${c.endereco} - ${c.cidade}</div>

        ${(c.produtos || []).map(p => `
          <div class="produto-linha">
            <span>${p.nome} <small>(${p.forma} • cód: ${p.codigo || '-'})</small></span>
            <span>R$ ${Number(p.valor).toFixed(2)}</span>
          </div>
        `).join('')}

        <div class="cliente-total">Total gasto: R$ ${totalCliente.toFixed(2)}</div>

        <a class="whatsapp-link" target="_blank"
           href="https://wa.me/55${telefoneLimpo}?text=Olá ${encodeURIComponent(c.nome)}, aqui é da Nadia Bronze!">
          💬 WhatsApp
        </a>
      </div>
    `;
  }).join('');
}

/* ================== MODAL ================== */
function abrirNovoCliente(){
  document.getElementById('tituloModal').innerText = 'Novo Cliente';
  document.getElementById('formCliente').reset();
  document.getElementById('clienteId').value = '';
  produtosTemp = [];
  renderProdutosTemp();
  document.getElementById('modalCliente').classList.add('ativo');
}

window.editarCliente = function(id){
  const c = clientes.find(x => x.id === id);
  if(!c) return;

  document.getElementById('tituloModal').innerText = 'Editar Cliente';
  document.getElementById('clienteId').value = c.id;
  document.getElementById('nome').value = c.nome;
  document.getElementById('telefone').value = c.telefone;
  document.getElementById('endereco').value = c.endereco;
  document.getElementById('cidade').value = c.cidade;

  produtosTemp = [...(c.produtos || [])];
  renderProdutosTemp();

  document.getElementById('modalCliente').classList.add('ativo');
};

function fecharModal(){
  document.getElementById('modalCliente').classList.remove('ativo');
}

/* ================== PRODUTOS DENTRO DO MODAL ================== */
function adicionarProdutoTemp(){
  const nome = document.getElementById('produtoNome').value.trim();
  const valor = parseFloat(document.getElementById('produtoValor').value);
  const codigo = document.getElementById('codigoPagamento').value.trim();
  const forma = document.getElementById('formaPagamento').value;

  if(!nome || isNaN(valor)){
    alert('Preencha nome e valor do produto.');
    return;
  }

  produtosTemp.push({ nome, valor, codigo, forma });

  document.getElementById('produtoNome').value = '';
  document.getElementById('produtoValor').value = '';
  document.getElementById('codigoPagamento').value = '';

  renderProdutosTemp();
}

function renderProdutosTemp(){
  const div = document.getElementById('listaProdutosAdicionados');
  div.innerHTML = produtosTemp.map((p, i) => `
    <div class="item-add">
      <span>${p.nome} - R$ ${Number(p.valor).toFixed(2)}</span>
      <button type="button" onclick="removerProdutoTemp(${i})">✕</button>
    </div>
  `).join('');

  const total = produtosTemp.reduce((s,p) => s + Number(p.valor), 0);
  document.getElementById('totalModal').innerText = total.toFixed(2).replace('.', ',');
}

window.removerProdutoTemp = function(index){
  produtosTemp.splice(index, 1);
  renderProdutosTemp();
};

/* ================== SALVAR (CRIAR OU EDITAR) ================== */
async function salvarCliente(e){
  e.preventDefault();

  const id = document.getElementById('clienteId').value;

  const dados = {
    nome: document.getElementById('nome').value,
    telefone: document.getElementById('telefone').value,
    endereco: document.getElementById('endereco').value,
    cidade: document.getElementById('cidade').value,
    produtos: produtosTemp,
    criadoEm: id ? clientes.find(c => c.id === id).criadoEm : Date.now()
  };

  if(id){
    await updateDoc(doc(db, "clientes", id), dados);
  } else {
    await addDoc(collection(db, "clientes"), dados);
  }

  fecharModal();
  carregarClientes();
}

/* ================== EXCLUIR ================== */
window.excluirCliente = async function(id){
  if(!confirm('Tem certeza que deseja excluir este cliente?')) return;
  await deleteDoc(doc(db, "clientes", id));
  carregarClientes();
};

/* ================== FILTRO ================== */
function filtrarClientes(){
  const termo = this.value.toLowerCase();
  const filtrados = clientes.filter(c =>
    c.nome.toLowerCase().includes(termo) || (c.telefone || '').includes(termo)
  );
  render(filtrados);
}
