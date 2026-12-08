/* ==========================================================
   Espaço Quédma Amaral - funcionalidades em JavaScript
   1 Alto contraste | 2 Saudação | 3 Calculadora de plano
   4 Formulário (CPF e telefone) | 5 Tooltips | 6 Modal de agendamento
   (o menu hambúrguer agora é o Navbar do Bootstrap)
   ========================================================== */

"use strict";

/* ---------- 2. Alto contraste (guarda a escolha no navegador) ---------- */
function iniciarContraste() {
  const botao = document.getElementById("btnContraste");

  if (localStorage.getItem("contraste") === "1") {
    document.body.classList.add("contraste");
  }

  botao.addEventListener("click", () => {
    const ativo = document.body.classList.toggle("contraste");
    localStorage.setItem("contraste", ativo ? "1" : "0");
  });
}

/* ---------- 3. Saudação por horário (página inicial) ---------- */
function mostrarSaudacao() {
  const titulo = document.getElementById("saudacao");
  if (!titulo) return;

  const hora = new Date().getHours();
  let periodo = "Boa noite";

  if (hora < 12) {
    periodo = "Bom dia";
  } else if (hora < 18) {
    periodo = "Boa tarde";
  }

  titulo.textContent = `${periodo}! Respire, alongue, fortaleça.`;
}

/* ---------- 4. Calculadora de plano (página de aulas) ---------- */
function iniciarCalculadora() {
  const botao = document.getElementById("btnCalc");
  if (!botao) return;

  const valorPorAula = 35; // valor fictício, em reais

  botao.addEventListener("click", () => {
    const aulas = parseInt(document.getElementById("qtd").value, 10);
    const resultado = document.getElementById("resultado");

    if (Number.isNaN(aulas) || aulas < 1 || aulas > 5) {
      resultado.textContent = "Digite um número de 1 a 5.";
      return;
    }

    const total = aulas * 4 * valorPorAula; // 4 semanas por mês
    const valor = total.toFixed(2).replace(".", ",");
    resultado.textContent = `${aulas} aula(s) por semana: R$ ${valor} por mês`;
  });
}

/* ---------- 5. Formulário: máscaras e validação ---------- */
function somenteNumeros(texto) {
  return texto.replace(/\D/g, "");
}

function cpfValido(texto) {
  const cpf = somenteNumeros(texto);

  // 11 dígitos e não pode ser sequência repetida (111.111.111-11)
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

  // Confere os dois dígitos verificadores
  for (let posicao = 9; posicao < 11; posicao++) {
    let soma = 0;

    for (let i = 0; i < posicao; i++) {
      soma += Number(cpf[i]) * (posicao + 1 - i);
    }

    const digito = ((soma * 10) % 11) % 10;
    if (digito !== Number(cpf[posicao])) return false;
  }

  return true;
}

function telefoneValido(texto) {
  const numeros = somenteNumeros(texto);

  // DDD + celular (9 dígitos, começando em 9) ou fixo (8 dígitos)
  const celular = /^[1-9]{2}9\d{8}$/.test(numeros);
  const fixo = /^[1-9]{2}[2-5]\d{7}$/.test(numeros);

  return celular || fixo;
}

function mascararCpf(texto) {
  return somenteNumeros(texto)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function mascararTelefone(texto) {
  const numeros = somenteNumeros(texto).slice(0, 11);
  const comDdd = numeros.replace(/^(\d{2})(\d)/, "($1) $2");

  if (numeros.length > 10) {
    return comDdd.replace(/(\d{5})(\d{4})$/, "$1-$2");
  }
  return comDdd.replace(/(\d{4})(\d{1,4})$/, "$1-$2");
}

function iniciarFormulario() {
  const formulario = document.getElementById("formContato");
  if (!formulario) return;

  const campoNome = document.getElementById("nome");
  const campoCpf = document.getElementById("cpf");
  const campoTelefone = document.getElementById("tel");
  const mensagemSucesso = document.getElementById("sucesso");

  campoCpf.addEventListener("input", () => {
    campoCpf.value = mascararCpf(campoCpf.value);
  });

  campoTelefone.addEventListener("input", () => {
    campoTelefone.value = mascararTelefone(campoTelefone.value);
  });

  formulario.addEventListener("submit", (evento) => {
    // Não sai da página: a validação e a mensagem acontecem aqui
    evento.preventDefault();

    const nomeOk = campoNome.value.trim() !== "";
    const cpfOk = cpfValido(campoCpf.value);
    const telefoneOk = telefoneValido(campoTelefone.value);

    document.getElementById("erroNome").textContent = nomeOk ? "" : "Informe seu nome.";
    document.getElementById("erroCpf").textContent = cpfOk ? "" : "CPF inválido.";
    document.getElementById("erroTel").textContent = telefoneOk
      ? ""
      : "Telefone inválido. Use DDD + número.";

    if (nomeOk && cpfOk && telefoneOk) {
      formulario.reset();
      mensagemSucesso.hidden = false;
    } else {
      mensagemSucesso.hidden = true;
    }
  });
}

/* ---------- 5. Tooltips do Bootstrap ---------- */
function iniciarTooltips() {
  if (typeof bootstrap === "undefined") return;

  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((elemento) => {
    new bootstrap.Tooltip(elemento);
  });
}

/* ---------- 6. Modal de agendamento (página de serviços) ---------- */
function iniciarModalAgendamento() {
  const modal = document.getElementById("modalAgendar");
  if (!modal) return;

  const campoNome = document.getElementById("nomeModal");
  const campoServico = document.getElementById("servicoModal");
  const erro = document.getElementById("erroModal");
  const botao = document.getElementById("btnEnviarModal");

  // Ao abrir, já seleciona o serviço do botão que foi clicado
  modal.addEventListener("show.bs.modal", (evento) => {
    const gatilho = evento.relatedTarget;
    if (gatilho && gatilho.dataset.servico) {
      campoServico.value = gatilho.dataset.servico;
    }
    erro.textContent = "";
  });

  botao.addEventListener("click", () => {
    const nome = campoNome.value.trim();

    if (nome === "") {
      erro.textContent = "Informe seu nome para continuar.";
      return;
    }

    const texto = `Olá! Meu nome é ${nome} e gostaria de agendar: ${campoServico.value}.`;
    const endereco = `https://wa.me/5568999377011?text=${encodeURIComponent(texto)}`;
    window.open(endereco, "_blank", "noopener");
  });
}

/* ---------- Início ---------- */
iniciarContraste();
mostrarSaudacao();
iniciarCalculadora();
iniciarFormulario();
iniciarTooltips();
iniciarModalAgendamento();
