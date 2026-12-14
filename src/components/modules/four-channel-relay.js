{
  // Handson 4-channel low-level module, top view, K4 at the top.
  const d = new BoardDrawing(156, 212);
  d.board("#224f64");
  for (const [x, y] of [
    [8, 8],
    [148, 8],
    [8, 204],
    [148, 204],
  ])
    d.hole(x, y);
  // Historical connector IDs retained: each row is [NC, COM, NO].
  const terminals = [
    [1, 5, 6],
    [8, 7, 9],
    [12, 11, 13],
    [15, 14, 16],
  ];
  for (let channel = 0; channel < 4; channel++) {
    const y = 20 + (3 - channel) * 44;
    d.rect(5, y, 26, 41, "#347da2", 2);
    d.relay(35, y + 1, 65, 39);
    for (let k = 0; k < 3; k++) {
      const py = y + 7 + k * 13;
      d.pin(
        terminals[channel][k],
        "K" + (channel + 1) + " " + ["NC", "COM", "NO"][k],
        18,
        py,
        "terminal",
      );
      d.text(32, py + 1, ["NC", "COM", "NO"][k], 2.8);
    }
    d.chip(108, y + 8, 12, 8, "817");
    d.smd(113, y + 25, "102", false, "#303638");
    d.led(134, y + 28, "#b3332e");
    d.text(105, y + 38, "K" + (channel + 1), 4);
  }
  ["VCC", "IN4", "IN3", "IN2", "IN1", "GND"].forEach((n, i) => {
    d.pin([0, 10, 17, 4, 3, 2][i], n, 146, 30 + i * 8, "post");
    d.text(140, 31 + i * 8, n, 3.4, "#fff", "end");
  });
  // Separate coil supply and optocoupler supply, joined only by the jumper.
  d.pin(18, "JD-VCC", 109, 9, "post");
  d.pin(19, "VCC", 119, 9, "post");
  d.rect(105, 5, 18, 8, "#d6c03c", 1);
  d.rect(108, 7, 12, 3, "#6e6029", 0.5);
  d.text(104, 18, "JD-VCC  VCC", 3);
  d.text(78, 205, "4 CHANNEL · ACTIVE LOW", 4, "#dce5dd", "middle");
  d.register(
    "relay4",
    "Relé 4 canais",
    "5 V · LOW · JD-VCC",
    "Módulos e alimentação",
    224,
    "K",
  );
  parts.relay4.connections = [[0, 19]]; // Logic VCC only. JD-VCC depends on the jumper.
  parts.relay4.documentation = {
    variant:
      "Handson 4 canais, 5 V, optoacoplado e acionamento LOW, K4 no topo",
    notes: [
      "VCC alimenta os optoacopladores. JD-VCC alimenta as bobinas de 5 V. O jumper une essas duas linhas.",
      "IN1 a IN4 acionam os canais correspondentes em nível LOW. GND é o retorno da alimentação das bobinas.",
      "Em cada canal, COM é o borne central. Sem energização COM-NC fecha e COM-NO abre. Energizado, COM-NO fecha.",
      "Os bornes não fornecem tensão. Comutam uma alimentação externa ligada ao COM.",
      "Pinagem e orientação representam esta variante. Outros módulos de quatro canais podem inverter os bornes ou mudar o jumper.",
    ],
    sources: [
      {
        title:
          "Handson Technology · 4 Channel 5V Optical Isolated Relay Module",
        url: "https://www.handsontec.com/dataspecs/4Ch-relay.pdf",
      },
    ],
  };
}
