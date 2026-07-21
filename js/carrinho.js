// ===================== CARRINHO.JS =====================

const CART_KEY = 'nadia_bronze_cart';
const WHATSAPP_NUMBER = '5534999999999'; // ajuste com o número real da loja

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
function formatMoney(v) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast show ' + type;
  setTimeout(() => toast.classList.remove('show'), 2500);
}

let freteAtual = { tipo: '', valor: 0, label: '' };

function renderCart() {
  const cart = getCart();
  const cartEmpty = document.getElementById('cartEmpty');
  const cartLayout = document.getElementById('cartLayout');
  const cartItems = document.getElementById('cartItems');

  if (cart.length === 0) {
    cartEmpty.style.display = 'flex';
    cartLayout.style.display = 'none';
    return;
  }

  cartEmpty.style.display = 'none';
  cartLayout.style.display = 'grid';
  cartItems.innerHTML = '';

  let subtotal = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.preco * item.qtd;
    subtotal += itemTotal;

    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-img">
        ${item.imagem
          ? `<img src="${item.imagem}" alt="${item.nome}" />`
          : `<div class="cart-item-placeholder"><i class="fas fa-image"></i></div>`}
      </div>
      <div>
        <div class="cart-item-name">${item.nome}</div>
        ${item.tamanho ? `<div class="cart-item-size">Tamanho: ${item.tamanho}</div>` : ''}
        <div class="cart-item-price">${formatMoney(item.preco)}</div>
      </div>
      <div class="cart-item-actions">
        <div class="qty-control">
          <button onclick="alterarQtd(${index}, -1)">-</button>
          <span>${item.qtd}</span>
          <button onclick="alterarQtd(${index}, 1)">+</button>
        </div>
        <div class="cart-item-sub">${formatMoney(itemTotal)}</div>
        <button class="btn-remove" onclick="removerItem(${index})">
          <i class="fas fa-trash"></i> Remover
        </button>
      </div>
    `;
    cartItems.appendChild(el);
  });

  document.getElementById('summarySubtotal').textContent = formatMoney(subtotal);
  atualizarTotal(subtotal);
}

function atualizarTotal(subtotal) {
  const freteRow = document.getElementById('freteRow');
  const total = subtotal + (freteAtual.valor || 0);

  if (freteAtual.tipo) {
    freteRow.style.display = 'flex';
    document.getElementById('freteLabel').textContent = freteAtual.label || 'Frete';
    document.getElementById('summaryFrete').textContent =
      freteAtual.valor === 0 ? 'Grátis' : formatMoney(freteAtual.valor);
  } else {
    freteRow.style.display = 'none';
  }

  document.getElementById('summaryTotal').textContent = formatMoney(total);
}

function alterarQtd(index, delta) {
  const cart = getCart();
  cart[index].qtd += delta;
  if (cart[index].qtd < 1) cart[index].qtd = 1;
  saveCart(cart);
  renderCart();
}

function removerItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
  showToast('Item removido do carrinho');
}

// ===================== FRETE =====================
function onTipoEntregaChange() {
  const tipo = document.getElementById('tipoEntrega').value;
  const cepWrapper = document.getElementById('cepWrapper');
  const freteResult = document.getElementById('freteResult');

  freteResult.style.display = 'none';
  freteResult.textContent = '';

  if (tipo === 'RETIRAR') {
    cepWrapper.style.display = 'none';
    freteAtual = { tipo: 'RETIRAR', valor: 0, label: 'Retirar na loja' };
  } else if (tipo === 'PAC' || tipo === 'SEDEX') {
    cepWrapper.style.display = 'flex';
    freteAtual = { tipo: '', valor: 0, label: '' };
  } else {
    cepWrapper.style.display = 'none';
    freteAtual = { tipo: '', valor: 0, label: '' };
  }

  getCartSubtotalAndUpdate();
}

function getCartSubtotalAndUpdate() {
  const cart = getCart();
  const subtotal = cart.reduce((acc, i) => acc + i.preco * i.qtd, 0);
  atualizarTotal(subtotal);
}

function calcularFrete() {
  const tipo = document.getElementById('tipoEntrega').value;
  const cep = document.getElementById('cepInput').value.replace(/\D/g, '');
  const freteResult = document.getElementById('freteResult');

  if (cep.length !== 8) {
    showToast('Digite um CEP válido', 'warn');
    return;
  }

  let valor = 0, prazo = '';
  if (tipo === 'PAC') { valor = 18.90; prazo = '5 a 8 dias úteis'; }
  if (tipo === 'SEDEX') { valor = 32.50; prazo = '2 a 4 dias úteis'; }

  freteAtual = { tipo, valor, label: tipo === 'PAC' ? 'Frete PAC' : 'Frete SEDEX' };

  freteResult.style.display = 'flex';
  freteResult.innerHTML = `<i class="fas fa-check-circle"></i> ${freteAtual.label}: ${formatMoney(valor)} (${prazo})`;

  getCartSubtotalAndUpdate();
}

// ===================== CHECKOUT =====================
function validarFreteSelecionado() {
  const tipo = document.getElementById('tipoEntrega').value;

  if (!tipo) {
    showToast('Selecione o tipo de entrega antes de continuar', 'warn');
    return false;
  }
  if ((tipo === 'PAC' || tipo === 'SEDEX') && !freteAtual.label) {
    showToast('Calcule o frete antes de continuar', 'warn');
    return false;
  }
  return true;
}

let checkoutMode = 'whatsapp';

function checkoutWhatsApp() {
  if (!validarFreteSelecionado()) return;
  checkoutMode = 'whatsapp';
  abrirModal();
}

function checkoutMP() {
  if (!validarFreteSelecionado()) return;
  checkoutMode = 'mp';
  abrirModal();
}

function abrirModal() {
  document.getElementById('modalOverlay').style.display = 'block';
  document.getElementById('modalCliente').classList.add('open');

  const btnWpp = document.getElementById('modalBtnWpp');
  const btnMP = document.getElementById('modalBtnMP');

  if (checkoutMode === 'whatsapp') {
    btnWpp.style.display = 'flex';
    btnMP.style.display = 'none';
  } else {
    btnWpp.style.display = 'none';
    btnMP.style.display = 'flex';
  }
}

function closeModal() {
  document.getElementById('modalOverlay').style.display = 'none';
  document.getElementById('modalCliente').classList.remove('open');
}

function validarFormCliente() {
  const nome = document.getElementById('clienteNome').value.trim();
  const tel = document.getElementById('clienteTel').value.trim();
  const end = document.getElementById('clienteEnd').value.trim();

  if (!nome || !tel || !end) {
    showToast('Preencha todos os campos obrigatórios', 'warn');
    return false;
  }
  return true;
}

function montarResumoPedido() {
  const cart = getCart();
  let subtotal = cart.reduce((acc, i) => acc + i.preco * i.qtd, 0);
  let total = subtotal + (freteAtual.valor || 0);

  let texto = '*Novo Pedido - Nadia Bronze*\n\n';
  cart.forEach(item => {
    texto += `• ${item.nome}${item.tamanho ? ' (Tam: ' + item.tamanho + ')' : ''} x${item.qtd} - ${formatMoney(item.preco * item.qtd)}\n`;
  });
  texto += `\nSubtotal: ${formatMoney(subtotal)}`;
  texto += `\nFrete (${freteAtual.label || '-'}): ${freteAtual.valor === 0 ? 'Grátis' : formatMoney(freteAtual.valor)}`;
  texto += `\n*Total: ${formatMoney(total)}*\n`;

  return texto;
}

function enviarWhatsApp() {
  if (!validarFormCliente()) return;

  const nome = document.getElementById('clienteNome').value.trim();
  const tel = document.getElementById('clienteTel').value.trim();
  const cep = document.getElementById('clienteCep').value.trim();
  const end = document.getElementById('clienteEnd').value.trim();
  const comp = document.getElementById('clienteComp').value.trim();

  let msg = montarResumoPedido();
  msg += `\n*Dados do cliente:*\n`;
  msg += `Nome: ${nome}\nTelefone: ${tel}\nCEP: ${cep}\nEndereço: ${end}`;
  if (comp) msg += ` - ${comp}`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');

  closeModal();
}

function gerarPagamentoMP() {
  if (!validarFormCliente()) return;

  showToast('Redirecionando para o pagamento...', '');
  // Integração real com backend do Mercado Pago vai aqui:
  // window.location.href = urlDoMercadoPago;

  closeModal();
}

// ===================== INIT =====================
document.addEventListener('DOMContentLoaded', renderCart);
