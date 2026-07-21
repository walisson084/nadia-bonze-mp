import { db } from './firebase.js';
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const params  = new URLSearchParams(window.location.search);
const pedidoId = params.get('pedido');
const total    = parseFloat(params.get('total') || '0');

document.getElementById('payTotal').textContent =
  `R$ ${total.toFixed(2).replace('.',',')}`;

async function initPayment() {
  try {
    const snap = await getDoc(doc(db, 'config', 'loja'));
    const configs = snap.exists() ? snap.data() : {};
    const publicKey = configs.mpPublicKey;

    if (!publicKey) {
      document.getElementById('payLoading').style.display = 'none';
      document.getElementById('payError').style.display   = 'flex';
      return;
    }

    const mp = new MercadoPago(publicKey, { locale: 'pt-BR' });
    const bricksBuilder = mp.bricks();

    document.getElementById('payLoading').style.display = 'none';

    await bricksBuilder.create('payment', 'paymentBrick_container', {
      initialization: {
        amount: total,
        preferenceId: null,
      },
      customization: {
        paymentMethods: {
          creditCard: 'all',
          debitCard:  'all',
          ticket:     'all',
          bankTransfer: 'all',
          maxInstallments: 12,
        },
        visual: {
          style: {
            theme: 'default',
            customVariables: {
              baseColor: '#C9A84C',
            }
          }
        }
      },
      callbacks: {
        onReady: () => {},
        onSubmit: async ({ selectedPaymentMethod, formData }) => {
          // Aqui você enviaria para seu backend processar o pagamento
          // Por enquanto salva intenção e exibe confirmação
          try {
            await updateDoc(doc(db, 'pedidos', pedidoId), {
              status: 'pagamento_enviado',
              paymentData: { selectedPaymentMethod }
            });
            showToast('Pagamento enviado! Aguarde a confirmação. 🎉', 'success');
            setTimeout(() => window.location.href = '../index.html', 3000);
          } catch(e) {
            showToast('Erro ao confirmar pagamento.', 'warn');
          }
        },
        onError: (error) => {
          console.error(error);
          showToast('Erro no pagamento. Tente novamente.', 'warn');
        }
      }
    });

  } catch(e) {
    document.getElementById('payLoading').style.display = 'none';
    document.getElementById('payError').style.display   = 'flex';
  }
}

function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show ${type}`;
  setTimeout(() => t.classList.remove('show'), 3500);
}

initPayment();
