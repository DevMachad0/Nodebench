{
  // Original top-view drawing of the MB102 module, in a 300 × 184 coordinate system.
  const d = new BoardDrawing(300, 184);
  d.elements.push(
    '<path d="M3 181V26L12 9H31L51 28H247L267 7H287L297 26V181Z" fill="#101416" stroke="#555d56" stroke-width="1.5"/>',
  );
  d.elements.push(
    '<path d="M7 177V28L15 13H29L50 32H249L269 11H284L293 28V177Z" fill="#191d1c"/>',
  );

  // Traces are below the connector and device bodies.
  for (const [x, y, u, v] of [
    [26, 51, 88, 63],
    [88, 63, 88, 115],
    [132, 61, 151, 112],
    [187, 50, 187, 104],
    [270, 50, 235, 68],
    [235, 68, 235, 120],
    [24, 86, 70, 124],
    [270, 85, 263, 148],
  ]) {
    d.line(x, y, u, v, "#30372f", 1.6);
  }
  d.text(12, 123, "YwRobot", 9, "#e2e2cc");
  d.text(13, 133, "Breadboard Power", 3.4, "#adb6a4");
  d.text(283, 145, "DC IN", 5, "#e5e5d2", "middle");
  d.text(145, 175, "MB102", 4, "#c5ccb9", "middle");

  // Preserve the eight existing terminal indices for saved wiring.
  const contacts = [
    [0, "OUT1 (JP1)", 18, 31],
    [1, "OUT2 (JP2)", 274, 27],
    [2, "OUT1 (JP1)", 18, 91],
    [3, "OUT2 (JP2)", 274, 86],
    [4, "GND", 31, 31],
    [5, "GND", 287, 27],
    [6, "GND", 31, 91],
    [7, "GND", 287, 86],
  ];
  for (const [index, name, x, y] of contacts) {
    d.circle(x, y, 5, "#a8aa8d");
    d.circle(x, y, 3.9, "#454e43");
    d.pin(index, name, x, y, "post");
  }
  d.text(18, 21, "+", 5);
  d.text(30, 21, "−", 5);
  d.text(274, 18, "+", 5);
  d.text(286, 18, "−", 5);

  // Four-contact selectors: OFF bridges two contacts already on the same OUT net.
  for (let side = 0; side < 2; side++) {
    const x = 9 + side * 232;
    d.rect(x, 47, 54, 13, "#cab938", 1.5);
    const names = [
      "3.3V",
      "OUT" + (side + 1) + " (JP" + (side + 1) + ")",
      "OUT" + (side + 1) + " (JP" + (side + 1) + ")",
      "5V",
    ];
    const ids = side === 0 ? [16, 17, 22, 18] : [19, 20, 23, 21];
    for (let col = 0; col < 4; col++) {
      d.rect(x + 2 + col * 13, 49, 10, 9, "#e6d55a", 0.8);
      d.pin(ids[col], names[col], x + 7 + col * 13, 53.5, "post");
    }
    d.rect(x + 1, 46, 25, 13, "#ebce42", 1);
    d.rect(x + 5, 49, 17, 5, "#806524", 0.5);
    d.text(x + 1, 69, "3.3V  OFF  5V", 4.3, "#e7e4ca");
    d.text(x + 20, 77, "JP" + (side + 1), 3.5, "#e7e4ca");
  }
  d.rect(179, 40, 29, 57, "#111812", 1);
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 2; col++) {
      const x = 182 + col * 14,
        y = 42 + row * 13;
      d.rect(x, y, 12, 12, "#e8d44f", 1);
      d.rect(x + 4, y + 4, 4, 4, "#a88b36", 0.5);
      d.rect(x + 5, y + 5, 2, 2, "#e7d593");
    }
  d.text(179, 35, "J6", 3.5);
  d.text(188, 102, "3.3/5V", 3.4, "#e7e4ca", "middle");
  d.text(202, 102, "GND", 3.4, "#e7e4ca", "middle");

  // Exposed output header pins. Keep the legacy 0–7 indices above intact.
  const outputRows = ["3.3V", "3.3V", "5V", "5V"];
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 2; col++) {
      const x = 188 + col * 14,
        y = 48 + row * 13;
      d.pins[8 + row * 2 + col] = [
        col === 0 ? outputRows[row] : "GND",
        (100 * x) / d.width,
        (100 * y) / d.height,
      ];
    }
  // The two SOT-223 regulators, including their metal tabs and three legs.
  for (const x of [81, 124]) {
    d.rect(x + 5, 57, 15, 12, "url(#metal)", 1);
    for (let pin = 0; pin < 3; pin++)
      d.rect(x + 3 + pin * 8, 65, 3, 9, "url(#metal)", 0.5);
    d.rect(x, 72, 26, 19, "url(#chip)", 1);
    d.text(x + 13, 80, "AMS1117", 3.4, "#9fa79d", "middle");
    d.text(x + 13, 86, x === 81 ? "3.3" : "5.0", 3, "#9fa79d", "middle");
    d.rect(x + 6, 91, 14, 8, "url(#metal)", 1);
  }
  d.smd(92, 48, "102");
  d.smd(114, 48, "102");
  d.smd(136, 48, "102");
  d.capacitor(153, 122, 17);
  d.circle(153, 122, 12, "#b2b8bc");
  d.line(145, 114, 161, 130, "#8c9394", 0.6);
  d.line(145, 130, 161, 114, "#8c9394", 0.6);
  d.text(153, 124, "100", 4, "#545e60", "middle");
  d.smd(128, 157, "102", true, "#353a34");
  d.rect(187, 110, 30, 16, "#bac0b4", 1);
  d.rect(190, 113, 24, 10, "url(#chip)", 1);
  d.line(194, 113, 194, 123, "#b0b6a8", 2);

  // USB-A shell, facing the lower edge, with latch windows.
  d.rect(34, 104, 81, 77, "#101511", 2);
  d.rect(36, 103, 77, 76, "url(#metal)", 2);
  d.rect(39, 106, 71, 69, "#a1aaa9", 1);
  d.rect(42, 108, 65, 65, "url(#metal)", 1);
  d.line(45, 108, 45, 171, "#f0f0e1", 1);
  d.line(105, 108, 105, 171, "#727b79", 1);
  for (const x of [50, 81]) {
    d.rect(x, 141, 12, 26, "#828e8a", 2);
    d.rect(x + 2, 142, 8, 22, "#c8cebf", 1);
    d.line(x + 3, 144, x + 3, 162, "#f2f2db", 1);
  }
  d.rect(46, 174, 58, 5, "#606c67", 0.5);

  // Latching white power switch.
  d.rect(177, 133, 48, 48, "#7d8989", 2);
  d.rect(179, 134, 44, 44, "url(#metal)", 2);
  d.rect(187, 143, 27, 27, "#c0cbc9", 1);
  d.rect(190, 140, 22, 27, "#edf0e5", 1);
  d.rect(196, 142, 10, 3, "#3e4a48", 0.5);
  d.line(191, 166, 211, 166, "#9caeab", 1);

  // Barrel power jack with a molded body and visible round opening.
  d.rect(231, 105, 56, 76, "#080c0e", 3);
  d.rect(233, 104, 52, 71, "url(#chip)", 4);
  d.rect(237, 103, 44, 6, "#707773", 2);
  d.rect(234, 163, 50, 17, "#111718", 2);
  d.rect(240, 170, 38, 11, "#070a0a", 3);
  d.rect(250, 174, 17, 4, "#444d49", 1);
  d.line(236, 111, 236, 163, "#4d5552", 1);
  d.line(282, 110, 282, 164, "#090d0e", 2);

  // Green power LED lens.
  d.circle(152, 159, 12, "#737e60");
  d.circle(152, 158, 10, "#286b3f");
  d.circle(151, 156, 8, "#428b4a");
  d.circle(149, 153, 3, "#91b47c");
  d.text(169, 160, "ON", 3, "#d5dec3", "middle");
  d.register(
    "power",
    "Fonte YwRobot",
    "MB102 · 3,3 V / 5 V",
    "Módulos e alimentação",
    225,
    "P",
  );
  parts.power.connections = [
    [8, 10, 16, 19], // Fixed 3.3 V rail.
    [12, 14, 18, 21], // Fixed 5 V rail.
    [4, 5, 6, 7, 9, 11, 13, 15], // Ground.
    [0, 2, 17, 22], // OUT1, selected by JP1.
    [1, 3, 20, 23], // OUT2, selected by JP2.
  ];
  parts.power.documentation = {
    variant:
      "YwRobot/Addicore MB102 V2, USB à esquerda e conector DC à direita",
    notes: [
      "J6 tem 2 colunas de 4 contatos. à esquerda, de cima para baixo: 3,3 V, 3,3 V, 5 V, 5 V. Os quatro contatos da direita são GND. As duas colunas não podem ser unidas por jumper.",
      "Cada seletor JP tem quatro contatos: 3,3 V, OUT, OUT, 5 V. Os dois centrais são a mesma saída. A posição OFF une apenas os dois centrais, sem alimentação da saída.",
      "As saídas OUT1 e OUT2 para os trilhos da protoboard dependem dos jumpers JP1 e JP2. Os quatro retornos desses trilhos são GND.",
      "O conector DC é entrada de 6,5–12 V com centro positivo. O USB-A tem a linha de 5 V ligada à fonte, sem proteção da linha USB segundo o esquema V2. Não conectar duas fontes simultaneamente.",
      "Este editor representa os terminais e as conexões. A escolha do jumper e o interruptor estão desenhados, sem simulação de tensão ou proteção elétrica.",
    ],
    sources: [
      {
        title: "Handson/Addicore · MB102 V2, esquema J6 e JP1/JP2 na página 3",
        url: "https://www.datasheethub.com/datasheets/others/mb102-breadboard-power-supply-module-datasheet.pdf",
      },
    ],
  };
}
