const STORAGE_KEY = "nadiaBronzeFinanceiro";

let produtos = [];

// Carrega dados salvos ou cria produtos padrão
function carregarDados() {
  const salvos = localStorage.getItem(STORAGE_KEY);
  if (salvos) {
    produtos = JSON.parse(salvos);
  } else {
    // produtos iniciais de exemplo (pode remover ou editar)
    produtos = [
      { id: gerarId(), nome: "Biquíni Anitta", preco: 89.90, custo: 35.00, qtd: 0 },
      { id: gerarId(), nome: "Sandália Rasteira", preco: 59.90, custo: 20.00, qtd: 0 }
    ];
    salvarDados();
  }
}

function salvarDados() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(produtos));
}

function gerarId() {
  return "p_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
}

function formatarMoeda(valor) {
  return "R$ " + valor.toFixed(2).replace(".", ",");
}

// Renderiza a lista de produtos e o resumo
function renderizar() {
  const lista = document.getElementById("listaProdutos");
  lista.innerHTML = "";

  let totalFaturamento = 0;
  let totalCusto = 0;

  produtos.forEach((p) => {
    const faturamentoProduto = p.preco * p.qtd;
    const custoProduto = p.custo * p.qtd;
    const lucroProduto = faturamentoProduto - custoProduto;

    totalFaturamento += faturamentoProduto;
    totalCusto += custoProduto;

    const item = document.createElement("div");
    item.className = "card produto-item";
    item.innerHTML = `
      <div class="produto-nome">${p.nome}</div>

      <div class="produto-campo">
        <label>Preço Venda</label>
        <input type="number" step="0.01" min="0" value="${p.preco}" data-id="${p.id}" data-campo="preco">
      </div>

      <div class="produto-campo">
        <label>Custo Unit.</label>
        <input type="number" step="0.01" min="0" value="${p.custo}" data-id="${p.id}" data-campo="custo">
      </div>

      <div class="produto-campo">
        <label>Vendidos</label>
        <div class="qtd-controle">
          <button data-id="${p.id}" data-acao="menos">−</button>
          <span>${p.qtd}</span>
          <button data-id="${p.id}" data-acao="mais">+</button>
        </div>
      </div>

      <div class="produto-campo">
        <label>Lucro</label>
        <span class="produto-lucro">${formatarMoeda(lucroProduto)}</span>
      </div>

      <button class="btn-remover" data-id="${p.id}" data-acao="remover" title="Remover produto">🗑️</button>
    `;
    lista.appendChild(item);
  });

  const totalLucro = totalFaturamento - totalCusto;

  document.getElementById("totalFaturamento").textContent = formatarMoeda(totalFaturamento);
  document.getElementById("totalCusto").textContent = formatarMoeda(totalCusto);
  document.getElementById("totalLucro").textContent = formatarMoeda(totalLucro);
}

// Eventos: clique em +/-/remover e edição de preço/custo
document.getElementById("listaProdutos").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = btn.dataset.id;
  const acao = btn.dataset.acao;
  const produto = produtos.find((p) => p.id === id);
  if (!produto) return;

  if (acao === "mais") {
    produto.qtd++;
  } else if (acao === "menos") {
    if (produto.qtd > 0) produto.qtd--;
  } else if (acao === "remover") {
    if (confirm(`Remover "${produto.nome}" da lista?`)) {
      produtos = produtos.filter((p) => p.id !== id);
    }
  }

  salvarDados();
  renderizar();
});

document.getElementById("listaProdutos").addEventListener("change", (e) => {
  const input = e.target;
  if (input.tagName !== "INPUT") return;

  const id = input.dataset.id;
  const campo = input.dataset.campo;
  const produto = produtos.find((p) => p.id === id);
  if (!produto) return;

  const valor = parseFloat(input.value) || 0;
  produto[campo] = valor;

  salvarDados();
  renderizar();
});

// Adicionar novo produto
document.getElementById("btnAddProduto").addEventListener("click", () => {
  const nomeInput = document.getElementById("novoNome");
  const precoInput = document.getElementById("novoPreco");
  const custoInput = document.getElementById("novoCusto");

  const nome = nomeInput.value.trim();
  const preco = parseFloat(precoInput.value) || 0;
  const custo = parseFloat(custoInput.value) || 0;

  if (!nome) {
    alert("Digite o nome do produto.");
    return;
  }

  produtos.push({ id: gerarId(), nome, preco, custo, qtd: 0 });
  salvarDados();
  renderizar();

  nomeInput.value = "";
  precoInput.value = "";
  custoInput.value = "";
  nomeInput.focus();
});

// Inicialização
carregarDados();
renderizar();
