{
  const reed = new SensorDrawing(160, 82);
  reed.rect(3, 5, 96, 52, "#9daaa4", 7);
  reed.rect(5, 7, 92, 46, "#e0e1d8", 6);
  reed.rect(113, 5, 43, 52, "#b2bdb5", 6);
  reed.rect(115, 7, 39, 46, "#e9e8df", 5);
  reed.hole(17, 30); reed.hole(86, 30);
  reed.text(53, 29, "REED", 8, "#52645c", "middle");
  reed.text(53, 41, "PORTA", 5, "#52645c", "middle");
  reed.text(134, 34, "ÍMÃ", 6, "#52645c", "middle");
  reed.line(36, 53, 36, 72, "#a95249", 2);
  reed.line(70, 53, 70, 72, "#354c58", 2);
  reed.pin(0, "REED A", 36, 72, "post");
  reed.pin(1, "REED B", 70, 72, "post");
  reed.register("door-magnetic-digital", "Porta magnética digital", "Contato reed · 2 fios · ímã separado", "Sensores", 154, "S");
  parts["door-magnetic-digital"].pinDirections = [[0, 1], [0, 1]];
  parts["door-magnetic-digital"].documentation = {
    variant: "Sensor de porta com contato reed normalmente aberto e ímã · 2 fios",
    notes: [
      "REED A e REED B são os dois lados de um contato sem polaridade; não são VCC e GND. O contato fecha quando o ímã se aproxima.",
      "Para uma entrada digital de Arduino, o contato pode ser usado com polarização de entrada, como pull-up. O contato reed não fornece uma saída analógica proporcional à distância.",
      "O desenho inclui a peça magnética sem terminais. A biblioteca não simula a abertura e o fechamento da porta.",
    ],
    sources: [{ title: "Adafruit · contato magnético de porta", url: "https://www.adafruit.com/product/375" }],
  };

  const hall = new SensorDrawing(160, 92);
  hall.rect(3, 20, 101, 68, "#26696e", 5);
  hall.hallHead(35, 3);
  hall.hole(15, 57); hall.hole(94, 57);
  hall.smd(36, 53, "103"); hall.smd(70, 53, "");
  hall.text(54, 67, "PORTA · HALL", 6, "#e3eadd", "middle");
  hall.rect(117, 3, 39, 75, "#8d9b98", 6);
  hall.rect(120, 6, 33, 69, "#dce0d6", 5);
  hall.text(136, 43, "ÍMÃ", 7, "#465d56", "middle");
  hall.header(["VCC", "GND", "AOUT"], 83, 25, 28);
  hall.register("door-magnetic-analog", "Porta magnética analógica", "Hall linear + ímã · VCC, GND, AOUT", "Sensores", 154, "S");
  parts["door-magnetic-analog"].pinDirections = [[0, 1], [0, 1], [0, 1]];
  parts["door-magnetic-analog"].documentation = {
    variant: "Conjunto genérico de sensor Hall linear para porta e ímã · conector de 3 pinos",
    notes: [
      "Esta versão usa efeito Hall para medir variações do campo magnético. É diferente do contato reed de dois fios.",
      "Na orientação desenhada, os terminais são VCC, GND e AOUT. AOUT fornece um sinal analógico; sua relação com a posição depende do ímã e da montagem.",
      "A pinagem e as medidas representam um conjunto genérico. Confira o módulo físico; a referência descreve o princípio do Hall 49E, não um contato reed analógico.",
    ],
    sources: [{ title: "Waveshare · sensor Hall 49E e saída analógica", url: "https://www.waveshare.com/wiki/Hall_Sensor" }],
  };
  for (const [key, type] of [["door-magnetic-digital", "digital"], ["door-magnetic-analog", "analogico"]])
    models[key].keywords = ["sensor magnetico de porta " + type, "sensor de porta " + type, "porta", "janela", "magnetico", "ima", type];
  // Retained only to open projects saved before the pictured reed replaced these variants.
  models["door-magnetic-digital"].legacy = true;
  models["door-magnetic-analog"].legacy = true;
}
