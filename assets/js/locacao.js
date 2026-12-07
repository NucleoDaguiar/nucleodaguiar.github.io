document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#form-locacao");
  const { nome, profissao, atividade, sala, data, modalidade, hora } = form.elements;
  const campoHora = document.querySelector("#campo-hora");
  const restricao = document.querySelector("#restricao-locacao");
  const turnoNoturno = modalidade.querySelector('[value="noite"]');

  data.min = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  function atualizarHorario() {
    const dia = data.valueAsDate?.getUTCDay();
    const sabado = dia === 6;
    const domingo = dia === 0;
    const avisoSabado = "A última hora avulsa de sábado começa às 17h. O turno da noite está fechado.";
    const avisoDomingo = "O espaço fica fechado aos domingos. Escolha outra data.";

    turnoNoturno.disabled = sabado;
    if (sabado && modalidade.value === "noite") {
      modalidade.value = "";
    }

    const avulsa = modalidade.value === "hora";
    campoHora.hidden = !avulsa;
    hora.disabled = !avulsa;
    hora.required = avulsa;
    if (sabado) {
      hora.max = "17:00";
    } else {
      hora.removeAttribute("max");
    }

    data.setCustomValidity(domingo ? avisoDomingo : "");
    hora.setCustomValidity(
      sabado && avulsa && hora.validity.rangeOverflow ? avisoSabado : ""
    );
    const aviso = domingo ? avisoDomingo : sabado ? avisoSabado : "Sábados até as 18h. Fechado aos domingos.";
    if (restricao.textContent !== aviso) {
      restricao.textContent = aviso;
    }
  }

  [data, modalidade, hora].forEach((campo) => {
    campo.addEventListener("input", atualizarHorario);
    campo.addEventListener("change", atualizarHorario);
  });
  atualizarHorario();
  form.hidden = false;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    atualizarHorario();
    if (!form.reportValidity()) return;

    const [ano, mes, dia] = data.value.split("-");
    const plano = modalidade.selectedOptions[0].textContent;
    const mensagem = [
      "Olá! Gostaria de consultar a disponibilidade para locação de uma sala.",
      "Nome: " + nome.value.trim(),
      "Profissão: " + profissao.value.trim(),
      atividade.value.trim() ? "Uso pretendido: " + atividade.value.trim() : "",
      "Sala: " + sala.value,
      "Data: " + [dia, mes, ano].join("/"),
      "Modalidade: " + plano,
      hora.disabled ? "" : "Horário de início: " + hora.value
    ].filter(Boolean).join("\n");

    const url = new URL("https://wa.me/5562991787997");
    url.searchParams.set("text", mensagem);
    window.location.assign(url.href);
  });
});
