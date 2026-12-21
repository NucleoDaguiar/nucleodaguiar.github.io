document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#form-locacao");
  const { nome, crp, atividade, sala, data, modalidade } = form.elements;
  const campoHorarios = document.querySelector("#horarios-dia");
  const opcoes = campoHorarios.querySelector(".rental-slot-options");
  const restricao = document.querySelector("#restricao-locacao");
  const valor = document.querySelector("#locacao-valor");
  const turnoNoturno = modalidade.querySelector('[value="noite"]');
  const horarios = Array.from({ length: 10 }, (_, index) => {
    const inicio = 8 + index;
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = inicio + "h às " + (inicio + 1) + "h";
    const label = document.createElement("label");
    label.append(input, " " + input.value);
    opcoes.append(label);
    return input;
  });

  data.min = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  function atualizarHorario() {
    const dia = data.valueAsDate?.getUTCDay();
    const fimDeSemana = dia === 0 || dia === 6;
    turnoNoturno.disabled = fimDeSemana;
    if (fimDeSemana && modalidade.value === "noite") {
      modalidade.value = "dia";
    }

    const noturno = modalidade.value === "noite";
    campoHorarios.hidden = noturno;
    campoHorarios.disabled = noturno;
    const escolhidos = horarios.filter((horario) => horario.checked);
    const quantidade = escolhidos.length;
    const totalDiurno = quantidade >= 4 ? quantidade * 35 : quantidade * 40;
    const total = noturno ? 140 : totalDiurno;
    horarios[0].setCustomValidity(noturno || escolhidos.length ? "" : "Selecione pelo menos um horário.");
    const avisoDomingo = "O espaço fica fechado aos domingos. Escolha outra data.";
    data.setCustomValidity(dia === 0 ? avisoDomingo : "");
    const aviso = dia === 0 ? avisoDomingo : dia === 6 ? "O sábado tem horários até as 18h." : "O noturno é reservado em bloco, das 18h às 22h.";
    if (restricao.textContent !== aviso) {
      restricao.textContent = aviso;
    }

    const resumo = total ? "Valor da solicitação: R$ " + total : "";
    if (valor.textContent !== resumo) {
      valor.textContent = resumo;
    }
    return { total, periodo: noturno ? "18h às 22h (bloco noturno)" : escolhidos.map((item) => item.value).join(", ") };
  }

  form.addEventListener("change", atualizarHorario);
  atualizarHorario();
  form.hidden = false;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { total, periodo } = atualizarHorario();
    if (!form.reportValidity()) return;

    const [ano, mes, dia] = data.value.split("-");
    const mensagem = [
      "Olá! Gostaria de consultar a disponibilidade para locação de uma sala.",
      "Nome completo: " + nome.value.trim(),
      "CRP: " + crp.value.trim(),
      atividade.value.trim() ? "Uso pretendido: " + atividade.value.trim() : "",
      "Sala: " + sala.value,
      "Data: " + [dia, mes, ano].join("/"),
      "Horários: " + periodo,
      "Valor da solicitação: R$ " + total
    ].filter(Boolean).join("\n");

    const url = new URL("https://wa.me/5562991787997");
    url.searchParams.set("text", mensagem);
    window.location.assign(url.href);
  });
});
