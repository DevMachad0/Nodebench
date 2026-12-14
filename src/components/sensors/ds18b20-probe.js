{
  const d = new BoardDrawing(240, 100);
  d.rect(6, 40, 96, 22, "#57696c", 10);
  d.rect(7, 39, 94, 20, "url(#metal)", 9);
  d.line(15, 42, 89, 42, "#f2f4ec", 1);
  d.rect(96, 38, 20, 23, "#20292d", 3);
  d.rect(110, 38, 62, 24, "#303d43", 3);
  for (const [i, name, y, color] of [
    [0, "VDD", 42, "#de5d54"],
    [1, "DQ", 50, "#e6bd45"],
    [2, "GND", 58, "#78858b"],
  ]) {
    d.line(169, y, 230, y, color, 2.5);
    d.pin(i, name, 230, y, "post");
    d.text(215, y - 3, name, 3.2, "#a6bdc1", "end");
  }
  d.text(64, 80, "DS18B20 · 1-Wire", 5, "#a1b2b5", "middle");
  d.register(
    "ds18b20-probe",
    "Sonda DS18B20",
    "Temperatura digital · 1-Wire",
    "Sensores",
    205,
    "S",
  );
  parts["ds18b20-probe"].documentation = {
    variant: "DS18B20 em sonda metálica, três fios, alimentação externa",
    notes: [
      "VDD é alimentação, DQ é o barramento digital 1-Wire e GND é o retorno. Na variante desenhada, vermelho é VDD, amarelo é DQ e preto é GND.",
      "O DS18B20 usa alimentação de 3,0 a 5,5 V. O barramento DQ precisa de pull-up; 4,7 kΩ é o valor típico apresentado na documentação.",
      "A sonda transmite dados digitais pelo protocolo 1-Wire. A biblioteca também oferece a sonda NTC para leitura analógica por divisor resistivo.",
      "As cores do cabo podem variar entre fabricantes. Identifique os fios pela documentação da sonda física antes da ligação.",
    ],
    sources: [
      {
        title: "Analog Devices · DS18B20, datasheet",
        url: "https://www.analog.com/media/en/technical-documentation/data-sheets/ds18b20.pdf",
      },
      {
        title: "Adafruit · DS18B20 impermeável, três condutores",
        url: "https://learn.adafruit.com/adafruits-raspberry-pi-lesson-11-ds18b20-temperature-sensing/hardware",
      },
    ],
  };
}
