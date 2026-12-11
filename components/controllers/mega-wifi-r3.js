{
  const key = "mega-wifi";
  const defaults = {
    dip: [false, false, true, true, false, false, false, false],
    serialPort: 3,
  };
  const fixedConnections = [
    [16, 24],
    [17, 25],
    [80, 86],
    [82, 88],
    [81, 89],
    [36, 90],
    [35, 38, 50, 51, 87],
    [27, 39, 40, 84, 85, 91, 98, 104],
    [37, 93],
  ];
  const dipDescriptions = [
    "ESP TX ↔ RX do Mega selecionado",
    "TX do Mega selecionado ↔ ESP RX",
    "Mega TX0 ↔ USB RX",
    "USB TX ↔ Mega RX0",
    "ESP TX ↔ USB RX",
    "USB TX ↔ ESP RX",
    "GPIO0 do ESP ↔ GND",
    "Reservada · sem conexão",
  ];
  function logic(configuration) {
    const { dip, serialPort } = configuration;
    const megaRx = serialPort === 3 ? 22 : 42,
      megaTx = serialPort === 3 ? 23 : 43;
    const usbTx = "USB TX / CH340G",
      usbRx = "USB RX / CH340G";
    const pairs = [
      [99, megaRx],
      [megaTx, 92],
      [43, usbRx],
      [usbTx, 42],
      [99, usbRx],
      [usbTx, 92],
      [94, 98],
      null,
    ];
    const graph = new ConnectionMap(fixedConnections);
    const routes = [];
    for (let i = 0; i < 8; i++)
      if (dip[i] && pairs[i]) {
        graph.join(pairs[i]);
        routes.push({
          switch: i + 1,
          from: pairs[i][0],
          to: pairs[i][1],
          description: dipDescriptions[i],
        });
      }
    const warnings = [];
    const outputs = [
      [usbTx, "TX do USB"],
      [43, "TX0 do Mega"],
      [23, "TX3 do Mega"],
      [99, "TX do ESP8266"],
    ];
    for (const group of graph.groups(outputs.map(([terminal]) => terminal))) {
      if (group.length > 1)
        warnings.push(
          "Conflito de transmissores: " +
            group
              .map((terminal) => outputs.find(([id]) => id === terminal)[1])
              .join(" + ") +
            ". Reveja as chaves DIP.",
        );
    }
    return {
      routes,
      warnings,
      connections: graph
        .groups(Array.from({ length: 106 }, (_, i) => i))
        .filter((group) => group.length > 1),
      usbMega: dip[2] && dip[3],
      usbEsp: dip[4] && dip[5],
      megaEsp: dip[0] && dip[1],
      gpio0Grounded: graph.connected(94, 98),
      receiver: "RX" + serialPort,
      transmitter: "TX" + serialPort,
      connected: (a, b) => graph.connected(a, b),
    };
  }
  function draw(configuration) {
    const d = new BoardDrawing(390, 193);
    d.board("#222c2d");
    // Subtle PCB routes run underneath the mounted devices.
    for (let i = 0; i < 13; i++) {
      const x = 98 + i * 16;
      d.line(x, 24, x, 43 + (i % 3) * 8, "#31433e", 0.6);
      d.line(x, 160, x, 146 - (i % 4) * 5, "#31433e", 0.6);
    }
    d.hole(11, 12);
    d.hole(373, 181);
    d.hole(345, 31);
    d.hole(87, 181);
    d.usb(0, 35, 26, 16);
    d.jack(0, 146);
    d.button(29, 20, 12, 12);
    d.chip(54, 42, 29, 14, "CH340G");
    d.crystal(90, 33, 24, 8, "12.000");
    d.chip(61, 91, 32, 31, "ESP8266EX");
    d.chip(111, 104, 16, 11, "FLASH");
    d.crystal(61, 131, 20, 7, "26.000");
    for (let x = 16; x < 45; x += 7) {
      d.line(x, 92, x, 108, "#b9a769", 1.5);
      d.line(x, x % 2 ? 92 : 108, x + 7, x % 2 ? 92 : 108, "#b9a769", 1.5);
    }
    d.text(28, 118, "ANT", 3, "#a9beb3", "middle");
    d.rect(38, 122, 12, 10, "url(#metal)", 1);
    d.circle(44, 127, 3, "#2d3535");
    d.text(44, 138, "MODE", 3, "#cbd4c7", "middle");
    d.chip(278, 76, 46, 46, "ATMEGA2560");
    d.crystal(290, 139, 23, 8);
    d.capacitor(133, 158, 10);
    d.rect(99, 145, 19, 18, "#384146", 2);
    d.text(108, 157, "100", 5, "#d0d8cd", "middle");
    d.rect(66, 143, 14, 17, "url(#chip)", 1);
    d.rect(67, 140, 12, 4, "url(#metal)", 1);
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 3; col++) {
        d.smd(
          23 + col * 13,
          65 + row * 8,
          row === 1 ? "102" : "",
          false,
          row === 1 ? "#30393a" : "#afa37f",
        );
        d.smd(337, 74 + row * 20, "102", true, "#30393a");
      }
    d.led(124, 27, "#8bb958", "ON");
    d.led(138, 27, "#c4b25e", "L");
    d.led(24, 57, "#d7b157", "TX");
    d.led(24, 65, "#d7b157", "RX");
    d.text(77, 167, "WiFi", 13, "#dce7d9", "middle");
    d.text(229, 62, "MEGA + WiFi R3", 6, "#e0e8db", "middle");
    d.text(229, 71, "ATmega2560 + ESP8266", 3.5, "#bdcdbc", "middle");
    d.text(152, 147, "POWER", 3.5, "#c5d5ca", "middle");
    d.text(265, 169, "ANALOG IN", 4, "#c5d5ca", "middle");
    // First 86 pins share the Mega header ordering, with a single MCU ICSP.
    for (let i = 0; i < 92; i++) {
      const [name, px, py] = parts.mega.pins[i];
      let x = (px * d.width) / 100,
        y = (py * d.height) / 100;
      if (i >= 86) {
        x = 243 + ((i - 86) % 2) * 8;
        y = 98 + Math.floor((i - 86) / 2) * 8;
      }
      d.pin(i, name, x, y, i >= 86 ? "post" : "socket");
      if (y < 18 && i < 50) {
        const label = name.replace(/ PWM|\s*\/.*|^D(?=\d)/g, "");
        if (label.length > 2) {
          d.elements.push(`<g transform="translate(${x + 1} 31) rotate(-90)">`);
          d.text(0, 0, label, 3, "#d8e2d8");
          d.elements.push("</g>");
        } else d.text(x, 22, label, 3.3, "#d8e2d8", "middle");
      }
      if (y > 175 && i < 50) {
        if (x < 190) {
          d.elements.push(
            `<g transform="translate(${x + 1} 175) rotate(-90)">`,
          );
          d.text(0, 0, name, 3.4, "#d8e2d8");
          d.elements.push("</g>");
        } else d.text(x, 175, name, 3.2, "#d8e2d8", "middle");
      }
    }
    for (let row = 0; row < 18; row++) {
      const y = 10 + row * 9;
      d.text(
        353,
        y + 1.2,
        row === 0 ? "5V" : row === 17 ? "G" : String(20 + row * 2),
        3.2,
        "#d5e1d5",
        "end",
      );
      d.text(
        377,
        y + 1.2,
        row === 0 ? "5V" : row === 17 ? "G" : String(21 + row * 2),
        3.2,
        "#d5e1d5",
      );
    }
    d.text(247, 124, "ICSP", 3.5, "#cedccc", "middle");
    // J9 rotated with the board: each column is a pair from the official diagram.
    const espPairs = [
      ["ESP RX / GPIO3", "3V3"],
      ["ESP GPIO0 / BOOT", "ESP RST"],
      ["ESP GPIO2", "ESP EN / CH_PD"],
      ["GND", "ESP TX / GPIO1"],
      ["ESP GPIO16", "ESP GPIO5"],
      ["ESP TOUT / ADC", "ESP GPIO4"],
      ["GND", "ESP GPIO12"],
    ];
    const shortTop = ["3V3", "RST", "EN", "TX", "5", "4", "12"],
      shortBottom = ["RX", "0", "2", "G", "16", "ADC", "G"];
    for (let col = 0; col < 7; col++) {
      const x = 110 + col * 9;
      d.pin(92 + col * 2, espPairs[col][0], x, 69, "post");
      d.pin(93 + col * 2, espPairs[col][1], x, 61, "post");
      d.text(x, 55, shortTop[col], 2.6, "#d5e1d5", "middle");
      d.text(x, 79, shortBottom[col], 2.6, "#d5e1d5", "middle");
    }
    d.text(138, 87, "ESP8266 J9 · 3V3", 3.3, "#d7e3d6", "middle");
    // DIP numbering is 1 at the lower end, 8 at the upper end in this orientation.
    d.rect(173, 92, 26, 65, "#0e181b", 2);
    d.text(174, 89, "ON", 3, "#d2c163");
    for (let i = 0; i < 8; i++) {
      const y = 94 + (7 - i) * 7.5;
      d.rect(176, y, 20, 5.5, "#6b622d", 0.6);
      d.rect(configuration.dip[i] ? 177 : 187, y + 0.4, 8, 4.7, "#d7c243", 0.5);
      d.text(201, y + 4, String(i + 1), 3.4, "#e1dfbc");
    }
    d.text(210, 104, "7 · GPIO0-GND", 2.8, "#bdcbbc");
    d.text(210, 118, "5/6 USB-ESP", 2.8, "#bdcbbc");
    d.text(210, 133, "3/4 USB-MCU", 2.8, "#bdcbbc");
    d.text(210, 151, "1/2 MCU-ESP", 2.8, "#bdcbbc");
    d.rect(277, 39, 33, 14, "#131e20", 1);
    d.rect(
      configuration.serialPort === 3 ? 293 : 279,
      41,
      14,
      10,
      "#d2b95a",
      1,
    );
    d.text(
      293,
      36,
      "RX/TX " + configuration.serialPort,
      3.4,
      "#d9e3d5",
      "middle",
    );
    d.text(276, 59, "0", 3, "#d9e3d5");
    d.text(307, 59, "3", 3, "#d9e3d5");
    return d;
  }
  draw(defaults).register(
    key,
    "Mega + WiFi R3",
    "ATmega2560 + ESP8266 · CH340G",
    "Microcontroladores",
    390,
    "U",
  );
  models[key].keywords = [
    "mega wifi",
    "mega2560 wifi",
    "robotdyn",
    "esp8266",
    "ch340g",
  ];
  const part = parts[key];
  part.configurationDefaults = defaults;
  part.validConfiguration = (cfg) =>
    !!cfg &&
    typeof cfg === "object" &&
    !Array.isArray(cfg) &&
    Object.keys(cfg).every((k) => ["dip", "serialPort"].includes(k)) &&
    Array.isArray(cfg.dip) &&
    cfg.dip.length === 8 &&
    cfg.dip.every((value) => typeof value === "boolean") &&
    [0, 3].includes(cfg.serialPort);
  part.imageFor = (cfg) => draw(cfg).image();
  part.connections = fixedConnections;
  part.connectionsFor = (cfg) => logic(cfg).connections;
  part.logicFor = logic;
  part.switchDescriptions = dipDescriptions;
  part.controlRegions = [
    ...Array.from({ length: 8 }, (_, i) => ({
      kind: "dip",
      index: i,
      x: 175,
      y: 94 + (7 - i) * 7.5,
      width: 22,
      height: 5.5,
    })),
    { kind: "serial", x: 277, y: 39, width: 33, height: 14 },
  ];
  part.documentation = {
    variant:
      "RobotDyn Mega+WiFi R3, ATmega2560 + ESP8266 + CH340G, USB à esquerda, 106 contatos de headers",
    notes: [
      "São 86 contatos dos headers compatíveis com Mega, um ICSP de 6 vias do ATmega2560 e o header J9 do ESP8266 com 14 contatos. O CH340G substitui o ATmega16U2 de uma Mega R3 convencional.",
      "O Mega trabalha com lógica de 5 V; o ESP8266 trabalha com 3,3 V. Os pinos J9 pertencem ao ESP8266. TOUT é a entrada ADC do ESP8266, cuja faixa deve ser conferida no datasheet.",
      "DIP 1 une ESP TX ao RX do Mega selecionado; DIP 2 une o TX selecionado ao ESP RX. O seletor escolhe Serial0 (D0/D1) ou Serial3 (D15/D14).",
      "DIP 3 e 4 ligam USB ao Mega Serial0. DIP 5 e 6 ligam USB ao ESP8266. DIP 7 aterra GPIO0 para seleção do bootloader no próximo reset. DIP 8 é reservada e não altera conexões.",
      "As rotas UART representam ligações de sinal e incluem a adaptação de nível indicada no esquema da placa. O editor identifica configurações que unem transmissores concorrentes.",
      "A configuração inicial representa USB ligado ao Mega, com DIP 3/4 ON e seletor na posição 3. Ajuste as chaves na placa ou no painel; cada instância mantém sua própria configuração.",
      "As chaves alteram as conexões do esquema. Gravação de firmware e comunicação USB ou Wi-Fi com equipamentos físicos exigem as ferramentas correspondentes.",
    ],
    sources: [
      {
        title: "RobotDyn · esquema Mega+WiFi R3 (cópia Gotronik)",
        url: "https://www.gotronik.pl/images/mega2560-esp32-4.pdf",
      },
      {
        title:
          "RobotDyn · pinout dos headers Mega, ESP8266 e ICSP (cópia Gotronik)",
        url: "https://www.gotronik.pl/images/mega2560-esp32-3.pdf",
      },
      {
        title: "RobotDyn · tabela de configuração Mega+WiFi R3",
        url: "https://robotdyn.com/mega-wifi-r3-atmega2560-esp8266-flash-32mb-usb-ttl-ch340g-micro-usb",
      },
    ],
  };
}
