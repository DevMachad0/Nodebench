{
  // Top view of the common four-header-pin ZMPT101B / LM358 module.
  const d = new BoardDrawing(250, 98);
  d.board("#1c647b");
  for (const x of [15, 239]) for (const y of [10, 87]) d.hole(x, y);

  // Low-voltage conditioning side, kept separate from the AC screw terminals.
  d.rect(10, 19, 10, 61, "#161e21", 1);
  ["VCC", "OUT", "GND", "GND"].forEach((name, index) => {
    const y = 27 + 15 * index;
    d.rect(6, y - 1, 12, 2, "url(#metal)");
    d.pin(index, name, 7, y, "post");
    d.text(23, y + 1.5, name, 4, "#e9efe5");
  });
  d.chip(57, 44, 25, 16, "LM358");
  d.smd(41, 39, "103", true, "#30383b");
  d.smd(43, 66, "102", true, "#30383b");
  d.smd(65, 73, "103", false, "#30383b");
  d.smd(94, 43, "", true, "#b4a17d");
  d.smd(93, 65, "102", true, "#30383b");
  d.smd(40, 17, "", false, "#b4a17d");
  d.led(39, 81, "#b83731");
  d.text(46, 83, "PWR", 3.4);

  // Multi-turn gain trimmer with its brass adjustment screw.
  d.rect(54, 10, 34, 23, "#154e86", 2);
  d.rect(56, 11, 30, 20, "#2475ae", 1);
  d.text(62, 25, "3296", 3, "#dbe8dc");
  d.rect(77, 9, 9, 12, "#2a4956", 1);
  d.circle(81.5, 14.5, 4, "#d7bd69");
  d.line(79, 17, 84, 12, "#675527", 1.2);
  d.text(91, 18, "GAIN", 3.2);

  // Encapsulated precision transformer. No exposed coil legs are drawn as headers.
  d.rect(111, 16, 94, 66, "#123c49", 3);
  d.rect(109, 12, 94, 66, "#239fae", 3);
  d.rect(111, 13, 90, 62, "#31a9b6", 2);
  d.line(114, 15, 198, 15, "#71c5cc", 0.8);
  d.text(156, 37, "ZMPT101B", 10, "#216370", "middle");
  d.text(156, 49, "VOLTAGE TRANSFORMER", 3.5, "#216370", "middle");
  d.text(156, 61, "2 mA : 2 mA", 5, "#216370", "middle");

  // Each AC contact is a separate circuit endpoint, isolated from the signal header.
  d.rect(214, 19, 32, 61, "#2e674f", 2);
  for (let i = 0; i < 2; i++) {
    const y = 35 + i * 29;
    d.rect(216, y - 13, 28, 26, "#4c9671", 1.5);
    d.rect(236, y - 8, 7, 16, "#244f40", 1);
    d.pin(4 + i, "AC" + (i + 1), 227, y, "terminal");
  }
  d.text(226, 14, "AC IN", 4, "#e9efe5", "middle");
  d.text(209, 37, "~", 5, "#e9efe5", "middle");
  d.text(209, 66, "~", 5, "#e9efe5", "middle");
  d.text(156, 91, "AC VOLTAGE SENSOR", 4, "#e2eadd", "middle");
  d.register("zmpt101b", "ZMPT101B", "Tensão AC · 220 V", "Sensores", 230, "S");
  parts.zmpt101b.connections = [[2, 3]];
  parts.zmpt101b.documentation = {
    variant:
      "ZMPT101B / LM358 · módulo de tensão AC com header de 4 pinos, vista superior",
    notes: [
      "Seis terminais funcionais: VCC, OUT, dois GND e dois bornes AC. Com o conector de sinal à esquerda, o desenho identifica VCC, OUT, GND e GND de cima para baixo.",
      "AC1 e AC2 representam os dois bornes da tensão alternada medida. A variante documentada mede até 250 V AC e permite representar uma rede de 220 V AC.",
      "VCC alimenta o circuito de sinal em corrente contínua, tipicamente 5 V. Os dois GND estão ligados internamente. O transformador separa a entrada AC do circuito de sinal.",
      "OUT é uma forma de onda analógica centrada aproximadamente em VCC/2. O trimpot ajusta o ganho. A medição RMS exige amostragem e calibração no equipamento físico.",
      "Confira a faixa de OUT antes de conectar a um ADC de 3,3 V. Os bornes AC operam com tensão de rede perigosa e exigem proteção e montagem adequadas.",
      "O editor permite documentar as ligações. Ganho, tensão de saída e comportamento elétrico exigem verificação no circuito físico.",
    ],
    sources: [
      {
        title: "Mantech / Banggood · ZMPT101B, ficha do módulo",
        url: "https://www.mantech.co.za/datasheets/products/ZMPT101B_BG.pdf",
      },
      {
        title: "ShillehTek · pinagem e funcionamento do módulo ZMPT101B",
        url: "https://shillehtek.com/blogs/shillehtek-product-manuals/ac-voltage-sensor-zmpt101b-arduino-esp32-raspberry-pi-manual",
      },
    ],
  };
}
