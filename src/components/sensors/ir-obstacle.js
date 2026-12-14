{
  const d = new BoardDrawing(84, 170);
  d.rect(5, 28, 74, 121, "#1b6482", 4);
  d.hole(42, 127);
  for (const [x, dark] of [
    [23, false],
    [60, true],
  ]) {
    d.rect(x - 5, 16, 2, 23, "url(#metal)");
    d.rect(x + 3, 16, 2, 23, "url(#metal)");
    d.rect(x - 9, 7, 18, 26, dark ? "#19242a" : "#acccd0", 8);
    d.circle(x, 9, 8, dark ? "#263239" : "#d9e7e2");
    d.line(x - 5, 12, x - 5, 24, dark ? "#47555b" : "#f3f6e9", 1);
  }
  d.rect(38, 47, 33, 33, "#174e82", 2);
  d.rect(40, 49, 29, 29, "#368cc3", 1);
  d.circle(55, 63, 9, "#d0d1b9");
  d.line(49, 69, 61, 57, "#586257", 2);
  d.text(55, 86, "AJUSTE", 3.5, "#dae7df", "middle");
  d.chip(24, 100, 29, 17, "LM393");
  d.smd(17, 63, "102", true, "#303739");
  d.smd(17, 85, "103", true, "#303739");
  d.smd(63, 101, "", true);
  d.led(15, 122, "#a5c34c");
  d.led(67, 122, "#a5c34c");
  d.text(42, 144, "FC-51", 5, "#e7ede2", "middle");
  ["VCC", "GND", "OUT"].forEach((name, i) => {
    const x = 22 + i * 20;
    d.rect(x - 1, 145, 2, 18, "url(#metal)");
    d.pin(i, name, x, 163, "post");
    d.text(x, 139, name, 3, "#dbe5db", "middle");
  });
  d.register(
    "ir-obstacle",
    "Obstáculos infravermelho",
    "FC-51 · LM393 · saída digital",
    "Sensores",
    85,
    "S",
  );
  parts["ir-obstacle"].documentation = {
    variant:
      "FC-51 / LM393, vista superior com emissor e receptor acima, header VCC–GND–OUT abaixo",
    notes: [
      "VCC alimenta o módulo, GND é o retorno e OUT é a saída digital do comparador. A ordem desenhada está indicada junto aos terminais.",
      "O emissor infravermelho e o receptor detectam a luz refletida por obstáculos. O trimpot ajusta a sensibilidade; a distância depende da superfície e da luz ambiente.",
      "A variante documentada opera com 3,3–5 V e aciona a saída em nível baixo ao detectar reflexão suficiente. Confira a tensão do sinal ao conectar ao microcontrolador.",
      "O editor representa a pinagem e a disposição do sensor. A detecção de obstáculos exige o circuito físico.",
    ],
    sources: [
      {
        title: "AGElectronica · módulo infravermelho, pinagem",
        url: "https://agelectronica.lat/pdfs/textos/I/IR-CAR-OBSTACLE-AV-SENOR.PDF",
      },
      {
        title: "Università del Salento · FC-51 e esquema LM393",
        url: "https://www.dmf.unisalento.it/~denunzio/allow_listing/ARDUINO/FC51.pdf",
      },
    ],
  };
}
