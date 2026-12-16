{
  for (const digital of [false, true]) {
    const d = new SensorDrawing(84, 116), output = digital ? "DOUT" : "AOUT";
    d.rect(4, 22, 76, 88, digital ? "#245b7a" : "#24695c", 4);
    d.hallHead(28, 2);
    d.hole(13, 40); d.hole(71, 40);
    if (digital) {
      d.adjuster(44, 44);
      d.chip(13, 53, 22, 15, "393");
    } else {
      d.smd(25, 55, "103"); d.smd(58, 55, "");
      d.line(14, 78, 25, 70, "#9bd880", 1);
      d.line(25, 70, 37, 78, "#9bd880", 1);
      d.line(37, 78, 49, 70, "#9bd880", 1);
      d.line(49, 70, 63, 78, "#9bd880", 1);
    }
    d.led(16, 86, "#9fd268");
    d.text(48, 88, digital ? "HALL · D" : "HALL · A", 6, "#dfebdf", "middle");
    d.header(["VCC", "GND", output], 108);
    const key = digital ? "magnetic-digital" : "magnetic-analog";
    d.register(key, "Sensor magnético " + (digital ? "digital" : "analógico"),
      digital ? "Hall + comparador · VCC, GND, DOUT" : "Hall linear · VCC, GND, AOUT", "Sensores", 84, "S");
    models[key].keywords = ["magnetico", "sensor hall", "ima", digital ? "digital" : "analogico"];
    models[key].legacy = true;
    parts[key].pinDirections = [[0, 1], [0, 1], [0, 1]];
    parts[key].documentation = {
      variant: "Módulo Hall genérico de 3 pinos · saída " + (digital ? "digital com comparador" : "analógica linear"),
      notes: [
        "Conector desenhado: VCC, GND, " + output + ". Confira a ordem serigrafada no módulo físico; existem placas com conectores diferentes.",
        digital ? "DOUT indica a detecção conforme o limiar do comparador. O ajuste do limiar não transforma DOUT em uma saída analógica."
          : "AOUT varia conforme o campo magnético. A polaridade e a orientação do ímã afetam a leitura; não é uma saída binária de contato.",
        "O desenho representa uma variante genérica com apenas a saída indicada. A referência Hall 49E descreve o princípio de funcionamento e variantes que também expõem ambas as saídas.",
      ],
      sources: [{ title: "Waveshare · Hall Sensor, AOUT e DOUT", url: "https://www.waveshare.com/wiki/Hall_Sensor" }],
    };
  }
}
