{
  const d = new BoardDrawing(240, 90);
  d.rect(7, 31, 97, 22, "#57696c", 10);
  d.rect(8, 30, 95, 20, "url(#metal)", 9);
  d.line(16, 33, 91, 33, "#f2f4ec", 1);
  d.rect(98, 29, 18, 23, "#20292d", 3);
  d.rect(110, 30, 62, 23, "#303d43", 3);
  for (const [i, y, color] of [
    [0, 35, "#c4c7ba"],
    [1, 47, "#667781"],
  ]) {
    d.line(169, y, 230, y, color, 2.5);
    d.pin(i, "NTC " + (i + 1), 230, y, "post");
    d.text(215, y - 3, "NTC " + (i + 1), 3.5, "#a6bdc1", "end");
  }
  d.text(65, 70, "NTC 10 kΩ · B3950", 5, "#a1b2b5", "middle");
  d.register(
    "ntc-probe",
    "Temperatura analógica",
    "Sonda NTC · 10 kΩ · B3950",
    "Sensores",
    205,
    "S",
  );
  parts["ntc-probe"].documentation = {
    variant:
      "Sonda NTC de dois fios, 10 kΩ a 25 °C, coeficiente B3950, cápsula metálica",
    notes: [
      "Dois fios sem polaridade. A resistência diminui quando a temperatura aumenta. A referência nominal é 10 kΩ a 25 °C.",
      "Use um divisor resistivo com resistor conhecido e leia seu ponto central em uma entrada analógica. Os dois fios da sonda são os terminais do termistor.",
      "O coeficiente e a resistência nominal precisam corresponder ao sensor físico. A biblioteca representa a variante NTC 10 kΩ B3950.",
    ],
    sources: [
      {
        title: "CRC Electric · sonda metálica NTC 10K B3950",
        url: "https://www.crcelectric.com/products/temperature-measurement/resistance-temperature-detectors/ntc-thermistor-temperature-probe/",
      },
    ],
  };
}
