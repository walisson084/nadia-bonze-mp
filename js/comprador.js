function salvarDados() {
  const dados = {
    nome: nome.value,
    telefone: telefone.value,
    endereco: endereco.value,
    cidade: cidade.value
  };

  localStorage.setItem("comprador", JSON.stringify(dados));

  window.location.href = "checkout.html";
}