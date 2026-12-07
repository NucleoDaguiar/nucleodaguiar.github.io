document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#form-locacao");
  const { nome, profissao, atividade, sala, data, modalidade, hora } = form.elements;
  const campoHora = document.querySelector("#campo-hora");

  data.min = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  function atualizarHorario() {
    const avulsa = modalidade.value === "hora";
    campoHora.hidden = !avulsa;
    hora.disabled = !avulsa;
    hora.required = avulsa;
  }

  modalidade.addEventListener("change", atualizarHorario);
  atualizarHorario();
  form.hidden = false;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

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
