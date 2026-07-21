import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { collection, query, orderBy, limit, getDocs } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

// ═══ PROTEÇÃO DE ACESSO ═══
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html";
  } else {
    document.getElementById("adminEmail").textContent = user.email;
    carregarDashboard();
  }
});

// ═══ LOGOUT → volta para index.html ═══
document.getElementById("btnLogout").addEventListener("click", () => {
  signOut(auth).then(() => {
    window.location.href = "../index.html";
  });
});

async function carregarDashboard() {
  const tbody = document.getElementById("tabelaPedidos");
  try {
    const pedidosRef = collection(db, "pedidos");
    const q = query(pedidosRef, orderBy("criadoEm", "desc"), limit(10));
    const snap = await getDocs(q);

    tbody.innerHTML = "";

    let pedidosHoje = 0, faturamentoHoje = 0, pendentes = 0;
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);

    if (snap.empty) {
      tbody.innerHTML = '<tr><td colspan="5" class="loading-row">Nenhum pedido ainda</td></tr>';
    }

    snap.forEach((docSnap) => {
      const p = docSnap.data();
      const data = p.criadoEm?.toDate ? p.criadoEm.toDate() : new Date();

      if (data >= hoje) {
        pedidosHoje++;
        if (p.status === "pago") faturamentoHoje += p.total || 0;
      }
      if (p.status === "pendente") pendentes++;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${p.clienteNome || "-"}</td>
        <td>${p.itens ? p.itens.map((i) => i.nome).join(", ") : "-"}</td>
        <td>R$ ${(p.total || 0).toFixed(2).replace(".", ",")}</td>
        <td><span class="status ${p.status}">${p.status}</span></td>
        <td>${data.toLocaleDateString("pt-BR")}</td>
      `;
      tbody.appendChild(tr);
    });

    document.getElementById("pedidosHoje").textContent = pedidosHoje;
    document.getElementById("faturamentoHoje").textContent =
      "R$ " + faturamentoHoje.toFixed(2).replace(".", ",");
    document.getElementById("pedidosPendentes").textContent = pendentes;

    const clientesSnap = await getDocs(collection(db, "clientes"));
    document.getElementById("totalClientes").textContent = clientesSnap.size;
  } catch (erro) {
    console.error("Erro ao carregar dashboard:", erro);
    tbody.innerHTML = '<tr><td colspan="5" class="loading-row" style="color:#c0392b">Erro ao carregar pedidos</td></tr>';
  }
}
