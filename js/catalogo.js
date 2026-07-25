const CATEGORIAS = [
  { valor: "todos", label: "Todos" },
  { valor: "biquinis", label: "Biquínis" },
  { valor: "roupas", label: "Roupas" },
  { valor: "sandalias", label: "Sandálias" },
  { valor: "oculos", label: "Óculos" },
  { valor: "outros", label: "Outros" }
];

const MAPA_TIPOS = {
  todos: null,
  biquinis: "Biquíni",      // 👈 troque pelo texto exato salvo no cadastro
  roupas: "Roupa",          // 👈 troque pelo texto exato salvo no cadastro
  sandalias: "Sandália",    // 👈 troque pelo texto exato salvo no cadastro
  oculos: "Óculos",         // 👈 troque pelo texto exato salvo no cadastro
  outros: "Outros"          // 👈 troque pelo texto exato salvo no cadastro
};

const urlParams = new URLSearchParams(window.location.search);
const catInicial = urlParams.get("cat") || "todos";

function renderizarDropdown() {
  const container = document.getElementById('dropdownMenu');
  container.innerHTML = CATEGORIAS.map(c => `
    <a href="catalogo.html${c.valor === "todos" ? "" : "?cat=" + c.valor}"
       class="${c.valor === catInicial ? 'ativo' : ''}">
      ${c.label}
    </a>
  `).join('');
}

function ativarDropdown() {
  const toggle = document.querySelector('.dropdown-toggle');
  const dropdown = document.querySelector('.dropdown');
  if (!toggle) return;
  toggle.addEventListener('click', e => {
    e.stopPropagation();
    dropdown.classList.toggle('aberto');
  });
  document.addEventListener('click', () => dropdown.classList.remove('aberto'));
}

function ativarMenuMobile() {
  const btn = document.getElementById('menuMobileToggle');
  if (!btn) return;
  btn.addEventListener('click', () => document.body.classList.toggle('menu-aberto'));
}

function atualizarContadorCarrinho() {
  const carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');
  const badge = document.getElementById('carrinhoBadge');
  if (badge) badge.textContent = carrinho.length;
}

function adicionarAoCarrinho(produto, tamanho) {
  const carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');
  carrinho.push({ ...produto, tamanhoSelecionado: tamanho });
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  atualizarContadorCarrinho();
  mostrarToast(`${produto.nome} (Tam. ${tamanho}) adicionado ao carrinho!`);
}

function mostrarToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function formatarPreco(valor) {
  if (typeof valor === 'number') return valor;
  if (!valor) return 0;
  const limpo = String(valor)
    .replace(/[^\d,.-]/g, '')
    .replace(/\.(?=\d{3},)/g, '')
    .replace(',', '.');
  return parseFloat(limpo) || 0;
}

// Remove acentos, deixa minúsculo, remove espaços extras
function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Verifica se a promoção está ativa hoje
function promocaoAtiva(p) {
  if (!p.inicioPromocao || !p.fimPromocao) return false;
  const hoje = new Date();
  const inicio = new Date(p.inicioPromocao);
  const fim = new Date(p.fimPromocao);
  return hoje >= inicio && hoje <= fim;
}

function carregarProdutos(categoria) {
  const grid = document.getElementById('gridProdutos');
  grid.innerHTML = `<p class="carregando">Carregando produtos...</p>`;

  try {
    const produtos = JSON.parse(localStorage.getItem('produtosNadiaBronze') || '[]');

    // Usa o MAPA_TIPOS para saber o valor real de "tipo" salvo no banco
    const tipoAlvo = MAPA_TIPOS[categoria];
    const tipoAlvoNormalizado = tipoAlvo ? normalizar(tipoAlvo) : null;

    let filtrados = (categoria === 'todos' || !tipoAlvoNormalizado)
      ? produtos
      : produtos.filter(p => normalizar(p.tipo) === tipoAlvoNormalizado);

    // Ordena: promoções ativas primeiro, depois alfabético pelo nome
    filtrados.sort((a, b) => {
      const promoA = promocaoAtiva(a) ? 1 : 0;
      const promoB = promocaoAtiva(b) ? 1 : 0;
      if (promoB !== promoA) return promoB - promoA;
      return normalizar(a.nome).localeCompare(normalizar(b.nome), 'pt-BR');
    });

    if (filtrados.length === 0) {
      grid.innerHTML = `<p class="carregando">Nenhum produto encontrado nesta categoria.</p>`;
      return;
    }

    grid.innerHTML = filtrados.map((p, index) => {
      const preco = formatarPreco(p.preco);
      const tamanhos = Array.isArray(p.tamanhos) && p.tamanhos.length > 0
        ? p.tamanhos
        : ["P", "M", "G"];
      const emPromocao = promocaoAtiva(p);

      return `
        <div class="card ${emPromocao ? 'card-promocao' : ''}">
          ${emPromocao ? '<span class="badge-promo">PROMOÇÃO</span>' : ''}
          <div class="card-img">
            <img src="${p.imagem}" alt="${p.nome}">
          </div>
          <h3>${p.nome}</h3>
          ${p.descricao ? `<p class="descricao">${p.descricao}</p>` : ''}
          <div class="preco">R$ ${preco.toFixed(2)}</div>

          <select class="select-tamanho" id="tamanho-${index}">
            <option value="">Selecione o tamanho</option>
            ${tamanhos.map(t => `<option value="${t}">${t}</option>`).join('')}
          </select>

          <button class="btn-add" id="btnAdd-${index}">
            <i class="fas fa-shopping-bag"></i> Adicionar
          </button>
        </div>
      `;
    }).join('');

    filtrados.forEach((p, index) => {
      const btn = document.getElementById(`btnAdd-${index}`);
      const select = document.getElementById(`tamanho-${index}`);

      btn.addEventListener('click', () => {
        const tamanho = select.value;
        if (!tamanho) {
          mostrarToast("Selecione um tamanho antes de adicionar!");
          select.focus();
          return;
        }
        adicionarAoCarrinho({ ...p, preco: formatarPreco(p.preco) }, tamanho);
      });
    });

  } catch (erro) {
    console.error(erro);
    grid.innerHTML = `<p class="carregando">Erro ao carregar produtos.</p>`;
  }
}

renderizarDropdown();
ativarDropdown();
ativarMenuMobile();
atualizarContadorCarrinho();
carregarProdutos(catInicial);
