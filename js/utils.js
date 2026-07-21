// ===== Utilitários gerais do sistema - Nadia Bronze =====

/**
 * Gera código único de pedido no formato: NadiaMP + timestamp + aleatório
 * Exemplo: NadiaMP84213567
 */
function gerarCodigoPedido() {
  const timestamp = Date.now().toString().slice(-8);
  const aleatorio = Math.floor(10 + Math.random() * 90);
  return `NadiaMP${timestamp}${aleatorio}`;
}

/**
 * Verifica no Firebase se o código de pedido já existe (SDK modular v9/v12).
 * Requer que window.firebaseDB já esteja disponível (definido em firebase-config.js).
 */
async function gerarCodigoPedidoUnico() {
  // Import dinâmico do Firestore modular (já que este arquivo não é module)
  const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js");

  let codigo;
  let existe = true;
  let tentativas = 0;

  const db = window.firebaseDB;

  while (existe && tentativas < 5) {
    codigo = gerarCodigoPedido();

    try {
      const docRef = doc(db, "pedidos", codigo);
      const docSnap = await getDoc(docRef);
      existe = docSnap.exists();
    } catch (erro) {
      console.error("Erro ao verificar código de pedido:", erro);
      existe = false; // evita loop infinito se der erro de conexão
    }

    tentativas++;
  }

  return codigo;
}

/**
 * Formata valor numérico para moeda BRL
 */
function formatarMoeda(valor) {
  const numero = Number(valor) || 0;
  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

/**
 * Formata data para pt-BR (dd/mm/aaaa hh:mm)
 */
function formatarData(data) {
  const d = data instanceof Date ? data : new Date(data);

  if (isNaN(d.getTime())) {
    return "Data inválida";
  }

  const dataFormatada = d.toLocaleDateString("pt-BR");
  const horaFormatada = d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });

  return `${dataFormatada} ${horaFormatada}`;
}

/**
 * Gera ID único genérico
 */
function gerarId(prefixo = "id") {
  const tempo = Date.now();
  const aleatorio = Math.random().toString(36).slice(2, 9);
  return `${prefixo}_${tempo}_${aleatorio}`;
}

/**
 * Valida formato do código de pedido
 */
function validarFormatoCodigoPedido(codigo) {
  const regex = /^NadiaMP\d{8,12}$/;
  return regex.test(codigo);
}

// Exporta como objeto global (window.Utils)
window.Utils = {
  gerarCodigoPedido,
  gerarCodigoPedidoUnico,
  formatarMoeda,
  formatarData,
  gerarId,
  validarFormatoCodigoPedido
};
