{
  const d = new BoardDrawing(96, 106);
  d.board("#246b86");
  d.hole(10, 10); d.hole(86, 10);
  d.circle(48, 40, 31, "#16232a");
  d.circle(48, 37, 29, "#29383e");
  d.circle(48, 35, 25, "#19262b");
  d.circle(48, 35, 5, "#080f13");
  d.text(65, 26, "+", 9, "#becbc4", "middle");
  d.rect(18, 72, 19, 11, "#17232a", 2);
  d.smd(62, 77, "102");
  const names = ["GND", "I/O", "VCC"];
  names.forEach((name, i) => {
    const x = 22 + i * 26;
    d.text(x, 90, name, 5, "#e5eddf", "middle");
    d.rect(x - 1, 91, 2, 11, "url(#metal)");
    d.pin(i, name, x, 98, "post");
  });
  d.register("buzzer-active-module", "Módulo buzzer", "Ativo · driver na placa · GND, I/O, VCC", "Módulos e alimentação", 95, "BZ");
  models["buzzer-active-module"].keywords = ["buzer", "buzzer", "zumbador", "som", "alarme", "ativo", "modulo buzzer"];
  parts["buzzer-active-module"].pinDirections = names.map(() => [0, 1]);
  parts["buzzer-active-module"].documentation = {
    variant: "Módulo buzzer ativo genérico com transistor de acionamento, três pinos e disparo em nível baixo",
    notes: [
      "Conector desenhado: GND, I/O e VCC. VCC alimenta a placa, GND é o retorno e I/O recebe o sinal de controle.",
      "O buzzer ativo possui oscilador interno e produz seu tom quando acionado; não é um alto-falante nem um buzzer passivo que exige uma forma de onda de áudio.",
      "Nesta variante de referência, nível baixo em I/O aciona o buzzer. Há módulos com outra pinagem e outro nível de disparo; confira a placa física.",
      "O editor representa o módulo e seus fios; não produz som ou simula o estado de acionamento.",
    ],
    sources: [{ title: "MakerHub · módulos buzzer ativo e passivo, pinagem e acionamento", url: "https://makerhub.my/tutorials/active-vs-passive-buzzer-arduino/" }],
  };
}
