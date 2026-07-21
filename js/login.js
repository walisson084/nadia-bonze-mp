import { auth } from "./firebase-config.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

// Se já estiver logado, vai direto pro dashboard
onAuthStateChanged(auth, (user) => {
  if (user) window.location.href = "dashboard.html";
});

window.fazerLogin = async function () {
  const email = document.getElementById("loginEmail").value.trim();
  const senha = document.getElementById("loginSenha").value;
  const btn = document.getElementById("btnEntrar");

  if (!email || !senha) {
    mostrarToast("Preencha e-mail e senha.");
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Entrando...';

  try {
    await signInWithEmailAndPassword(auth, email, senha);
    mostrarToast("Login realizado com sucesso!");
    setTimeout(() => (window.location.href = "dashboard.html"), 400);
  } catch (erro) {
    console.error(erro);

    let msg = "Erro ao entrar. Tente novamente.";
    if (erro.code === "auth/invalid-credential" || erro.code === "auth/wrong-password") {
      msg = "E-mail ou senha inválidos.";
    } else if (erro.code === "auth/user-not-found") {
      msg = "Usuário não encontrado.";
    } else if (erro.code === "auth/invalid-email") {
      msg = "E-mail inválido.";
    } else if (erro.code === "auth/too-many-requests") {
      msg = "Muitas tentativas. Tente novamente mais tarde.";
    }

    mostrarToast(msg);
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Entrar';
  }
};

window.toggleSenha = function () {
  const input = document.getElementById("loginSenha");
  const icon = document.getElementById("eyeIcon");
  const oculto = input.type === "password";
  input.type = oculto ? "text" : "password";
  icon.className = oculto ? "fas fa-eye-slash" : "fas fa-eye";
};

function mostrarToast(msg, duracao = 3000) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), duracao);
}
