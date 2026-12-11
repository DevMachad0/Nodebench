{
  const d = new BoardDrawing(280, 194);
  d.board("#176781");
  for (let i = 0; i < 16; i++) {
    d.line(97 + i * 9, 24, 97 + i * 9, 44 + (i % 3) * 6, "#2a7b8d", 0.6);
    d.line(97 + i * 9, 44 + (i % 3) * 6, 150 + i * 3, 111, "#2a7b8d", 0.6);
  }
  d.hole(11, 12);
  d.hole(268, 17);
  d.hole(267, 174);
  d.usb(0, 39, 44, 42);
  d.jack(1, 151);
  // ATmega328P DIP-28: fourteen legs on each long side.
  d.rect(103, 118, 113, 25, "#111a1d", 2);
  for (let i = 0; i < 14; i++) {
    const x = 108 + i * 7.7;
    d.rect(x, 115, 2.8, 5, "url(#metal)", 0.4);
    d.rect(x, 141, 2.8, 5, "url(#metal)", 0.4);
  }
  d.rect(104, 119, 111, 23, "url(#chip)", 2);
  d.circle(108, 123, 1.2, "#73796d");
  d.text(159, 132, "ATMEGA328P-PU", 6, "#aab3a7", "middle");
  d.chip(51, 63, 24, 22, "16U2");
  d.rect(48, 16, 13, 12, "#c2c6c4", 2);
  d.circle(54, 22, 3.7, "#964c48");
  d.capacitor(43, 148, 8);
  d.capacitor(43, 169, 8);
  d.rect(59, 120, 15, 18, "#253034", 1);
  d.rect(60, 118, 13, 4, "url(#metal)");
  d.crystal(82, 91, 19, 8);
  d.crystal(60, 97, 14, 6);
  for (let i = 0; i < 5; i++) {
    d.smd(99 + i * 15, 52, "102", false, "#303538");
    d.smd(97 + i * 15, 151, "", true);
  }
  d.led(96, 65, "#dfb360", "TX");
  d.led(96, 74, "#dfb360", "RX");
  d.led(218, 65, "#a0bb5d", "ON");
  d.text(125, 77, "ARDUINO", 15);
  d.text(126, 98, "UNO  R3", 19);
  d.text(178, 34, "DIGITAL  /  PWM", 4.5);
  d.text(220, 165, "ANALOG IN", 4.5);
  const analog = ["A0", "A1", "A2", "A3", "A4/SDA", "A5/SCL"];
  analog.forEach((n, i) => d.pin(i, n, 203 + i * 10, 185));
  // The ATmega328P ICSP is 2 columns × 3 rows in this board orientation.
  const mainIsp = [
    "D12 / MISO",
    "5V",
    "D13 / SCK",
    "D11 / MOSI",
    "RESET",
    "GND",
  ];
  mainIsp.forEach((name, i) =>
    d.pin(6 + i, name, 250 + (i % 2) * 8, 83 + Math.floor(i / 2) * 8, "post"),
  );
  // The USB ATmega16U2 header is rotated relative to the main ICSP.
  const usbIsp = [
    "MISO2 / ATmega16U2",
    "5V",
    "SCK2 / ATmega16U2",
    "MOSI2 / ATmega16U2",
    "RESET2 / ATmega16U2",
    "GND",
  ];
  usbIsp.forEach((name, i) =>
    d.pin(12 + i, name, 84 - Math.floor(i / 2) * 8, 44 + (i % 2) * 8, "post"),
  );
  d.text(261, 109, "ICSP", 4, "#dce9e5", "middle");
  d.text(76, 39, "ICSP USB", 3.5, "#dce9e5", "middle");
  d.circle(246, 79, 1, "#e2e4d5");
  d.circle(88, 40, 1, "#e2e4d5");
  [
    "D8",
    "D9 PWM",
    "D10 PWM/SS",
    "D11 PWM/MOSI",
    "D12/MISO",
    "D13/SCK",
    "GND",
    "AREF",
    "SDA",
    "SCL",
  ].forEach((n, i) => d.pin(18 + i, n, 173 - 9 * i, 10));
  const digitalLow = [
    "D0 / RX",
    "D1 / TX",
    "D2",
    "D3 PWM",
    "D4",
    "D5 PWM",
    "D6 PWM",
    "D7",
  ];
  digitalLow.forEach((name, i) => d.pin(28 + i, name, 251 - 9 * i, 10));
  ["IOREF", "RESET", "3V3", "5V", "GND", "GND", "VIN", "NC"].forEach((n, i) =>
    d.pin(36 + i, n, i === 7 ? 110 : 119 + i * 9, 185),
  );
  for (const [name, x, y] of d.pins) {
    const px = (x * d.width) / 100,
      py = (y * d.height) / 100;
    if (py < 15) {
      const label = name.replace(/ PWM.*|\s*\/.*|^D(?=\d)/g, "");
      if (label.length > 2) {
        d.elements.push(
          `<g transform="translate(${px + 1.2} 32) rotate(-90)">`,
        );
        d.text(0, 0, label, 3.5, "#dce9e5");
        d.elements.push("</g>");
      } else d.text(px, 23, label, 3.8, "#dce9e5", "middle");
    }
    if (py > 180) {
      const shortName = name.replace(/\s*\/.*/g, "");
      if (px < 195) {
        d.elements.push(
          `<g transform="translate(${px + 1.3} 175) rotate(-90)">`,
        );
        d.text(0, 0, shortName, 4, "#dce9e5");
        d.elements.push("</g>");
      } else d.text(px, 175, shortName, 3.8, "#dce9e5", "middle");
    }
  }
  d.register(
    "uno",
    "Arduino Uno",
    "Rev3 · ATmega328P",
    "Microcontroladores",
    280,
    "U",
  );
  // Fixed aliases and common supply contacts, checked against the board schematic.
  parts.uno.connections = [
    [4, 26],
    [5, 27],
    [6, 22],
    [8, 23],
    [9, 21],
    [10, 37],
    [7, 13, 39],
    [11, 17, 24, 40, 41],
  ];
  parts.uno.documentation = {
    variant:
      "Arduino UNO Rev3 A000066, ATmega328P + ATmega16U2, vista superior com USB à esquerda",
    notes: [
      "Os 44 contatos dos headers estão representados, incluindo os dois conectores ICSP de seis vias.",
      "A4 e SDA são o mesmo sinal, assim como A5 e SCL. O SPI do ATmega328P usa D11 MOSI, D12 MISO e D13 SCK.",
      "PWM disponível em D3, D5, D6, D9, D10 e D11. D0 é RX e D1 é TX.",
      "IOREF e sinais digitais operam em 5 V. NC é um contato sem conexão interna.",
      "ICSP USB pertence ao ATmega16U2. Seus sinais MISO2, MOSI2, SCK2 e RESET2 são distintos dos sinais de programação do ATmega328P.",
      "Entrada recomendada por VIN: 7–12 V. Limites indicados no pinout: 20 mA por GPIO e 50 mA na saída 3V3.",
    ],
    sources: [
      {
        title: "Arduino UNO R3 — pinout oficial",
        url: "https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf",
      },
      {
        title: "Arduino UNO R3 — esquema oficial",
        url: "https://docs.arduino.cc/resources/schematics/A000066-schematics.pdf",
      },
    ],
  };
}
