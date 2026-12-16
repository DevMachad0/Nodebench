{
  const d = new BoardDrawing(180, 126);
  d.rect(4, 22, 172, 72, "#718286", 4);
  d.rect(8, 26, 164, 64, "url(#metal)", 3);
  d.rect(44, 12, 102, 85, "#344851", 7);
  d.rect(50, 18, 90, 72, "#283943", 6);
  d.rect(12, 42, 44, 28, "#a3aba5", 2);
  d.rect(15, 44, 36, 22, "#d0d5c9", 2);
  d.hole(20, 82); d.hole(160, 82);
  d.text(94, 51, "SOLENOIDE", 8, "#e4eadf", "middle");
  d.text(94, 69, "12 V DC", 9, "#b5c9c2", "middle");
  for (const [i, x, color, name] of [[0, 89, "#bd5b4c", "+V"], [1, 126, "#283f4a", "− / 0V"]]) {
    d.line(x, 89, x, 116, color, 3);
    d.pin(i, name, x, 116, "post");
    d.text(x, 105, name, 5, "#dae4d5", "middle");
  }
  d.register("lock-solenoid", "Trava solenoide", "12 V DC · 2 fios · libera ao energizar", "Atuadores", 174, "Y");
  models["lock-solenoid"].keywords = ["trava eletronica", "fechadura", "solenoide", "solenoid", "porta", "12v"];
  models["lock-solenoid"].legacy = true;
  parts["lock-solenoid"].pinDirections = [[0, 1], [0, 1]];
  parts["lock-solenoid"].documentation = {
    variant: "Trava solenoide DC de dois fios, referência de funcionamento Adafruit 1512",
    notes: [
      "Na variante representada, o trinco permanece projetado sem alimentação e recolhe ao energizar a bobina. Os terminais desenhados identificam +V e o retorno − / 0V.",
      "A bobina é uma carga, não uma entrada de sinal. O acionamento por Arduino usa estágio de potência e proteção de retorno apropriados; não se conecta a carga diretamente a um GPIO.",
      "O desenho e o envelope são genéricos, com fios abreviados. Tensão, corrente e tempo permitido de energização dependem da trava real. Não há controlador integrado nem simulação mecânica.",
    ],
    sources: [{ title: "Adafruit · trava solenoide de dois fios", url: "https://www.adafruit.com/product/1512" }],
  };
}
