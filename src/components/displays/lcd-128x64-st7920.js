{
  const d = new DisplayDrawing(300, 226);
  d.pcb();
  d.bezel(24, 26, 252, 159, "#b2c996");
  d.text(150, 93, "128 × 64", 21, "#355547", "middle");
  d.text(150, 117, "ST7920", 13, "#355547", "middle");
  for (let x = 46; x < 250; x += 8) d.line(x, 139, x, 158, "#9cb588", .5);
  d.text(150, 19, "QC12864B · GRÁFICO", 7, "#e2ecd9", "middle");
  const names = ["1 VSS", "2 VDD", "3 V0 / NC", "4 RS / CS", "5 R/W / SID", "6 E / SCLK",
    "7 DB0", "8 DB1", "9 DB2", "10 DB3", "11 DB4", "12 DB5", "13 DB6", "14 DB7",
    "15 PSB", "16 NC", "17 /RST", "18 VOUT / NC", "19 LEDK", "20 LEDA"];
  d.connector(names, 215, 23, 254 / 19, true);
  d.register("lcd-128x64-st7920", "LCD gráfico 128x64", "ST7920 · QC12864B · 20 pinos", "Displays", 282, "DS");
  models["lcd-128x64-st7920"].keywords = ["display arduino", "12864", "128x64", "st7920", "grafico", "serial", "paralelo", "tela"];
  parts["lcd-128x64-st7920"].pinDirections = names.map(() => [0, 1]);
  parts["lcd-128x64-st7920"].documentation = {
    variant: "LCD gráfico QC12864B com controlador ST7920 · conector de 20 pinos",
    notes: [
      "Pinagem da variante QC12864B documentada. Os números impressos junto ao conector identificam os 20 terminais.",
      "PSB seleciona a interface: nível baixo para serial e alto para paralela. No modo serial, RS atua como CS, R/W como SID e E como SCLK. Não é um display I2C.",
      "VSS é o terra e VDD alimenta a lógica. V0 e VOUT dependem da variante de contraste; os terminais indicados como NC não devem ser tratados como terra.",
      "Nesta variante, o pino 19 é LEDK e o 20 é LEDA. Existem módulos ST7920 com outra ordem de backlight; confira o seu modelo antes de usar esta pinagem.",
      "A tela é uma representação de montagem, sem emulação de texto ou gráficos.",
    ],
    sources: [{ title: "QC12864B · dimensões e tabela de 20 pinos ST7920", url: "https://www.mikrocontroller.net/attachment/253462/Brauchbar_QC12864B.pdf" }],
  };
}
