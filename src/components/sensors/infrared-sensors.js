{
  for (const digital of [false, true]) {
    const d = new SensorDrawing(84, 116), output = digital ? "DOUT" : "AOUT";
    d.rect(4, 23, 76, 87, digital ? "#205d86" : "#28675c", 4);
    d.rect(13, 3, 58, 31, "#18262d", 4);
    d.circle(28, 18, 10, "#152026");
    d.circle(56, 18, 10, "#9fb9c4");
    d.circle(54, 15, 5, "#d6e5e3");
    if (digital) { d.adjuster(44, 43); d.chip(13, 51, 22, 15, "393"); }
    else { d.smd(24, 54, "102"); d.smd(59, 54, "103"); d.smd(43, 72, ""); }
    d.hole(14, 81); d.led(65, 81, "#b3d767");
    d.text(43, 92, digital ? "IR · DIGITAL" : "IR · ANALÓGICO", 5, "#e1e8de", "middle");
    d.header(["VCC", "GND", output], 108);
    const key = digital ? "infrared-digital" : "infrared-analog";
    d.register(key, "Infravermelho " + (digital ? "digital" : "analógico"),
      "Reflexivo · " + (digital ? "comparador e DOUT" : "sinal AOUT"), "Sensores", 84, "S");
    models[key].keywords = ["sensor infravermelho", "infrared", "IR", "reflexivo", "tcrt5000", digital ? "digital" : "analogico"];
    parts[key].pinDirections = [[0, 1], [0, 1], [0, 1]];
    parts[key].documentation = {
      variant: "Módulo infravermelho reflexivo genérico · 3 pinos · saída " + (digital ? "digital" : "analógica"),
      notes: [
        "Na orientação desenhada: VCC, GND e " + output + ". O módulo combina emissor e receptor de infravermelho para detectar luz refletida.",
        digital ? "DOUT é uma saída do comparador; o trimpot ajusta o limiar. Não representa uma medida analógica de distância."
          : "AOUT é o sinal analógico do receptor condicionado pelo módulo. A leitura depende da superfície e da iluminação; não é uma distância calibrada.",
        "Modelo genérico com apenas a saída indicada, distinto do FC-51 já existente. A referência mostra o princípio e um módulo que expõe AOUT e DOUT; confira a pinagem da sua placa.",
      ],
      sources: [{ title: "Waveshare · infravermelho reflexivo, saídas analógica e digital", url: "https://www.waveshare.com/product/infrared-reflective-sensor.htm" }],
    };
  }
}
