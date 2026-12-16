{
  const d = new BoardDrawing(180, 142);
  // Two white housings and the two flexible leads shown in the user's reference.
  for (const [x, y, label] of [[31, 16, "SENSOR"], [54, 76, "ÍMÃ"]]) {
    d.rect(x, y + 2, 112, 35, "#9da9a8", 5);
    d.rect(x + 1, y, 110, 33, "#e7e9e3", 4);
    d.rect(x + 4, y + 2, 104, 27, "#f5f5ee", 3);
    d.line(x + 5, y + 27, x + 106, y + 27, "#c9ceca", .8);
    for (const dx of [13, 97]) {
      d.circle(x + dx, y + 15, 4, "#a6b0ad");
      d.circle(x + dx, y + 15, 2.4, "#d2d7d0");
      d.line(x + dx - 2, y + 16, x + dx + 2, y + 14, "#7e8c87", .7);
    }
    d.text(x + 55, y + 18, label, 6, "#9a9f98", "middle");
  }
  d.elements.push('<path d="M32 30 C7 48 6 98 15 132" fill="none" stroke="#aeb8b5" stroke-width="2.5"/>');
  d.elements.push('<path d="M32 39 C17 59 18 104 34 132" fill="none" stroke="#d7ddd5" stroke-width="2.5"/>');
  d.pin(0, "REED A", 15, 132, "post");
  d.pin(1, "REED B", 34, 132, "post");
  d.register("door-magnetic-contact", "Sensor magnético de porta", "Contato reed · 2 fios · sensor + ímã", "Sensores", 164, "S");
  models["door-magnetic-contact"].keywords = ["sensor magnetico", "sensor de porta", "porta", "janela", "reed", "contato seco", "ima", "2 fios"];
  parts["door-magnetic-contact"].pinDirections = [[0, 1], [0, 1]];
  parts["door-magnetic-contact"].documentation = {
    variant: "Contato magnético de porta com duas cápsulas brancas, ímã e dois fios sem polaridade",
    notes: [
      "REED A e REED B são os dois lados do contato seco. Não há pino VCC, GND, AOUT ou DOUT neste modelo de dois fios.",
      "O ímã fica na cápsula sem fios. Na variante normalmente aberta representada, a aproximação do ímã fecha o contato. Modelos normalmente fechados também existem; confira sua peça.",
      "É um contato abre/fecha, não um sensor Hall com tensão analógica variável. Para ler o estado no Arduino, o circuito de entrada precisa de polarização, como pull-up.",
      "O desenho segue o formato do conjunto da referência visual, com fios abreviados. A montagem e a abertura da porta não são simuladas.",
    ],
    sources: [{ title: "Adafruit · princípio do contato magnético reed de porta", url: "https://www.adafruit.com/product/375" }],
  };
}
