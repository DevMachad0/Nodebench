// Desenhos autorais das duas famílias. A ordem dos bornes segue os datasheets.
class PowerSupplyDrawing extends BoardDrawing {
  terminal(index, name, label, x, y, color = "#548c77") {
    this.rect(x - 9, y - 10, 18, 20, "#254239", 1);
    this.rect(x - 8, y - 9, 16, 17, color, 1);
    this.rect(x - 6, y + 5, 12, 3, "#253a32", 1);
    this.pin(index, name, x, y, "terminal");
    this.text(x, y + 19, label, 6, "#edf2e9", "middle");
  }
  din(voltage, current) {
    this.rect(13, 2, 82, 256, "#404d50", 4);
    this.rect(8, 10, 92, 240, "url(#metal)", 3);
    this.rect(15, 17, 78, 224, "#39766e", 2);
    this.line(18, 18, 18, 239, "#71a398", 1);
    this.rect(21, 29, 66, 25, "#253f38", 1);
    ["−V", "−V", "+V", "+V"].forEach((label, i) =>
      this.terminal(i, "TB2." + (i + 1) + " " + label, label, 27 + i * 18, 31),
    );
    this.circle(73, 71, 5, "#bcc5a6");
    this.line(70, 73, 76, 69, "#495748", 1.5);
    this.text(26, 73, "+V ADJ", 5);
    this.circle(75, 88, 3, "#91c46c");
    this.text(26, 90, "DC OK", 5);
    this.rect(23, 104, 62, 76, "#e2e5db", 1);
    this.text(54, 119, "EDR-120-" + voltage, 7, "#29443f", "middle");
    this.text(54, 140, voltage + " V DC", 12, "#29443f", "middle");
    this.text(54, 155, current + " A · 120 W", 6, "#29443f", "middle");
    this.text(54, 170, "DIN · TS35", 6, "#29443f", "middle");
    for (let i = 0; i < 4; i++) this.rect(25 + i * 15, 189, 9, 6, "#233f3c", 1);
    ["PE", "N", "L"].forEach((label, i) =>
      this.terminal(
        4 + i,
        "TB1." + (i + 1) + " " + label,
        label,
        34 + i * 20,
        219,
      ),
    );
    this.rect(38, 250, 32, 8, "#7c8581", 1);
  }
  enclosed(voltage, current) {
    this.rect(4, 4, 252, 179, "#4f5b61", 4);
    this.rect(6, 5, 248, 174, "url(#metal)", 3);
    this.rect(13, 12, 234, 111, "#b8c2c2", 2);
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 19; col++) {
        const x = 20 + col * 12 + (row % 2) * 4,
          y = 20 + row * 14;
        if (x < 242) {
          this.circle(x, y, 3.9, "#7b8a8c");
          this.circle(x, y - 0.5, 3.1, "#35454b");
        }
      }
    this.rect(64, 34, 130, 62, "#e6e9df", 2);
    this.text(129, 49, "LRS-150-" + voltage, 10, "#304147", "middle");
    this.text(
      129,
      69,
      voltage + " V DC · " + current + " A",
      9,
      "#304147",
      "middle",
    );
    this.text(129, 84, "AC 115 / 230 V", 7, "#304147", "middle");
    this.rect(10, 130, 207, 36, "#242b2b", 2);
    ["L", "N", "PE", "−V", "−V", "+V", "+V"].forEach((label, i) => {
      this.terminal(
        i,
        "TB." + (i + 1) + " " + label,
        label,
        25 + i * 29,
        145,
        "#6b6951",
      );
      if (i < 6) this.rect(38 + i * 29, 130, 2, 37, "#1b2628");
    });
    this.circle(233, 140, 5, "#b6bf92");
    this.line(230, 143, 236, 137, "#53614a", 1.5);
    this.text(233, 159, "+V ADJ", 5, "#304147", "middle");
    this.circle(233, 118, 3, "#639a48");
    this.hole(12, 12);
    this.hole(248, 175);
  }
}

function registerSwitchingSupply(key, family, voltage, current) {
  const din = family === "EDR-120";
  const d = new PowerSupplyDrawing(din ? 108 : 260, din ? 260 : 188);
  if (din) d.din(voltage, current);
  else d.enclosed(voltage, current);
  d.register(
    key,
    "Fonte " + (din ? "DIN " : "metálica ") + voltage + " V",
    family + "-" + voltage + " · " + current + " A",
    "Fontes e baterias",
    din ? 110 : 240,
    "PS",
  );
  parts[key].connections = din
    ? [
        [0, 1],
        [2, 3],
      ]
    : [
        [3, 4],
        [5, 6],
      ];
  parts[key].pinDirections = din
    ? [
        [0, -1],
        [0, -1],
        [0, -1],
        [0, -1],
        [0, 1],
        [0, 1],
        [0, 1],
      ]
    : Array.from({ length: 7 }, () => [0, 1]);
  parts[key].documentation = {
    variant:
      family +
      "-" +
      voltage +
      ", saída nominal " +
      voltage +
      " V DC / " +
      current +
      " A",
    notes: [
      din
        ? "TB2, em cima: 1 e 2 = −V, 3 e 4 = +V. TB1, embaixo: 1 = PE/FG, 2 = N, 3 = L."
        : "Régua frontal: 1 = L, 2 = N, 3 = PE/FG, 4 e 5 = −V, 6 e 7 = +V.",
      "Os dois bornes −V compartilham o mesmo retorno e os dois +V compartilham a mesma saída. L, N, PE, −V e +V permanecem em redes distintas no editor.",
      din
        ? "Entrada AC universal de 90 a 264 V. Montagem em trilho TS35."
        : "A fonte física possui seletor de entrada 115/230 V AC. Confira sua posição antes de energizar. O desenho representa a vista superior com acesso à régua frontal.",
      "PE/FG é o terra de proteção da carcaça. Não representa o negativo DC. A saída alimenta circuitos e barramentos. A fonte não é um carregador de bateria.",
      "O editor representa terminais e continuidade. Não simula regulação, isolamento, corrente máxima ou carregamento.",
    ],
    sources: [
      {
        title: "MEAN WELL · " + family + ", especificações e bornes",
        url:
          "https://www.meanwell.com/Upload/PDF/" +
          family +
          "/" +
          family +
          "-SPEC.PDF",
      },
    ],
  };
  models[key].keywords = [
    "fonte chaveada",
    "alimentação",
    "AC DC",
    family,
    "terra",
    "barramento",
  ];
}
