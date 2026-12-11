{
  const d = new BoardDrawing(390, 193);
  d.board("#195984");
  // Copper routes and vias underneath the surface-mounted devices.
  for (let i = 0; i < 20; i++) {
    const x = 132 + i * 8;
    d.line(x, 24, x, 48 + (i % 4) * 8, "#226c83", 0.7);
    d.line(x, 48 + (i % 4) * 8, 220 + (i - 10) * 3, 82, "#226c83", 0.7);
    d.circle(x, 28, 1, "#54918c");
    d.circle(x, 28, 0.4, "#1e5167");
    d.line(x, 165, x, 143 - (i % 5) * 5, "#246c7f", 0.6);
  }
  d.hole(11, 12);
  d.hole(373, 181);
  d.hole(345, 31);
  d.hole(87, 181);
  d.usb(0, 36, 42, 40);
  d.jack(1, 146);
  d.chip(194, 81, 46, 45, "ATMEGA2560");
  d.chip(58, 59, 23, 23, "ATMEGA16U2");
  d.crystal(61, 91, 20, 8);
  d.crystal(208, 139, 18, 7);
  d.capacitor(41, 135, 8);
  d.capacitor(41, 157, 8);
  d.rect(63, 127, 17, 21, "#252d31", 1);
  d.rect(64, 125, 15, 5, "url(#metal)");
  d.button(54, 21, 13, 12);
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 4; col++) {
      d.smd(
        105 + col * 17,
        47 + row * 10,
        row === 1 ? "103" : "",
        false,
        row === 1 ? "#303639" : "#bba57c",
      );
      if (col > 0) d.smd(269 + col * 18, 91 + row * 17, "102", true, "#30373a");
    }
  for (let i = 0; i < 7; i++) {
    d.smd(164, 69 + i * 12, "", true);
    d.smd(246 + i * 12, 149, "", true);
  }
  d.led(99, 31, "#93b455", "ON");
  d.led(99, 90, "#ddb362", "TX");
  d.led(99, 100, "#ddb362", "RX");
  d.led(165, 31, "#d6b95e", "L");
  d.text(118, 113, "ARDUINO", 10);
  d.text(118, 129, "MEGA 2560", 12);
  d.text(112, 140, "REV3  •  MADE IN ITALY", 3.5);
  d.text(218, 22, "DIGITAL / PWM", 4.5);
  d.text(253, 168, "ANALOG IN", 5);
  d.text(145, 153, "POWER", 4);
  for (let i = 0; i < 16; i++)
    d.pin(
      i,
      "A" + ((i + 8) % 16),
      i < 8 ? 274 + 9 * i : 197 + 9 * (i - 8),
      183,
    );
  const communication = [
    "D21 / SCL",
    "D20 / SDA",
    "D19 / RX1",
    "D18 / TX1",
    "D17 / RX2",
    "D16 / TX2",
    "D15 / RX3",
    "D14 / TX3",
  ];
  communication.forEach((name, i) => d.pin(16 + i, name, 340 - 9 * i, 10));
  [
    "SCL / D21",
    "SDA / D20",
    "AREF",
    "GND",
    "D13 PWM",
    "D12 PWM",
    "D11 PWM",
    "D10 PWM",
    "D9 PWM",
    "D8 PWM",
  ].forEach((n, i) => d.pin(24 + i, n, 93 + i * 9, 10));
  ["NC", "IOREF", "RESET", "3V3", "5V", "GND", "GND", "VIN"].forEach((n, i) =>
    d.pin(34 + i, n, 120 + 9 * i, 183),
  );
  const lowDigital = [
    "D0 / RX0",
    "D1 / TX0",
    "D2 PWM",
    "D3 PWM",
    "D4 PWM",
    "D5 PWM",
    "D6 PWM",
    "D7 PWM",
  ];
  lowDigital.forEach((name, i) => d.pin(42 + i, name, 261 - 9 * i, 10));
  for (let i = 0; i < 36; i++)
    d.pin(
      50 + i,
      i < 2 ? "5V" : i > 33 ? "GND" : "D" + (20 + i),
      360 + (i % 2) * 9,
      10 + Math.floor(i / 2) * 9,
    );
  // Both installed ICSP headers have their own six connectable contacts.
  const mainIsp = [
    "D50 / MISO",
    "5V",
    "D52 / SCK",
    "D51 / MOSI",
    "RESET",
    "GND",
  ];
  mainIsp.forEach((name, i) =>
    d.pin(86 + i, name, 267 + (i % 2) * 8, 90 + Math.floor(i / 2) * 8, "post"),
  );
  const usbIsp = [
    "MISO2 / ATmega16U2",
    "5V",
    "SCK2 / ATmega16U2",
    "MOSI2 / ATmega16U2",
    "RESET2 / ATmega16U2",
    "GND",
  ];
  usbIsp.forEach((name, i) =>
    d.pin(92 + i, name, 84 - Math.floor(i / 2) * 8, 38 + (i % 2) * 8, "post"),
  );
  d.text(271, 116, "ICSP", 4, "#d7e4df", "middle");
  d.circle(263, 86, 1, "#e0e4cf");
  d.text(76, 32, "ICSP USB", 3.4, "#d7e4df", "middle");
  d.circle(88, 34, 1, "#e0e4cf");
  // D44–D46 are PWM, and D50–D53 expose the SPI signals.
  const dualNames = {
    44: "D44 PWM",
    45: "D45 PWM",
    46: "D46 PWM",
    50: "D50 / MISO",
    51: "D51 / MOSI",
    52: "D52 / SCK",
    53: "D53 / SS",
  };
  for (let i = 52; i < 84; i++) {
    const number = i - 30;
    if (dualNames[number]) d.pins[i][0] = dualNames[number];
  }
  for (let row = 0; row < 18; row++) {
    const y = 10 + row * 9;
    const even = row === 0 ? "5V" : row === 17 ? "GND" : String(20 + row * 2);
    const odd = row === 0 ? "5V" : row === 17 ? "GND" : String(21 + row * 2);
    d.text(353, y + 1.3, even, 3.6, "#d7e4df", "end");
    d.text(377, y + 1.3, odd, 3.6, "#d7e4df", "start");
  }
  for (const [name, x, y] of d.pins) {
    const px = (x * d.width) / 100,
      py = (y * d.height) / 100;
    if (py < 18)
      d.text(
        px,
        22,
        name.replace(/ PWM|\s*\/.*|^D(?=\d)/g, ""),
        3.5,
        "#d7e4df",
        "middle",
      );
    if (py > 175) {
      if (px < 190) {
        d.elements.push(
          `<g transform="translate(${px + 1.3} 174) rotate(-90)">`,
        );
        d.text(0, 0, name, 4, "#d7e4df");
        d.elements.push("</g>");
      } else d.text(px, 174, name, 3.8, "#d7e4df", "middle");
    }
  }
  d.register(
    "mega",
    "Arduino Mega",
    "Rev3 · ATmega2560",
    "Microcontroladores",
    380,
    "U",
  );
  // Fixed aliases and common supply contacts, checked against the board schematic.
  parts.mega.connections = [
    [16, 24],
    [17, 25],
    [80, 86],
    [82, 88],
    [81, 89],
    [36, 90],
    [38, 50, 51, 87, 93],
    [27, 39, 40, 84, 85, 91, 97],
  ];
  parts.mega.documentation = {
    variant:
      "Arduino Mega 2560 Rev3 A000067, vista superior com USB à esquerda",
    notes: [
      "98 contatos de headers: D0–D53, A0–A15, alimentação, I2C duplicado e dois ICSP de seis vias.",
      "PWM em D2–D13 e D44–D46. D0 RX0 / D1 TX0, D14 TX3 / D15 RX3, D16 TX2 / D17 RX2, D18 TX1 / D19 RX1.",
      "SDA é D20 e SCL é D21, também disponíveis no header perto de AREF. SPI: D50 MISO, D51 MOSI, D52 SCK, D53 SS.",
      "A0–A15 também correspondem a D54–D69. NC é um contato sem conexão interna. IOREF e GPIO usam 5 V.",
      "ICSP USB é ligado ao ATmega16U2, com RESET2 e SPI próprios. O ICSP principal usa RESET e SPI do ATmega2560.",
      "Limites indicados no pinout oficial: 20 mA por GPIO e 50 mA na saída 3V3.",
    ],
    sources: [
      {
        title: "Arduino Mega 2560 Rev3 — pinout oficial",
        url: "https://docs.arduino.cc/resources/pinouts/A000067-full-pinout.pdf",
      },
      {
        title: "Arduino Mega 2560 Rev3 — esquema oficial",
        url: "https://docs.arduino.cc/resources/schematics/A000067-schematics.pdf",
      },
    ],
  };
}
