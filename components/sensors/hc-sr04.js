{
  // HC-SR04, component side facing the viewer, four-pin header pointing down.
  // ELECFREAKS module sheet: VCC, Trig, Echo, GND from left to right.
  const d = new BoardDrawing(184, 91);
  d.rect(2, 2, 180, 74, "#205778", 4);
  for (const x of [41, 143]) {
    d.circle(x, 38, 32, "#acb5b9");
    d.circle(x, 38, 29, "#e0e3dc");
    d.circle(x, 38, 25, "#4c5659");
    d.circle(x, 38, 22, "#252d2f");
    for (let offset = -16; offset <= 16; offset += 4) {
      const half = Math.sqrt(400 - offset * offset);
      d.line(x + offset, 38 - half, x + offset, 38 + half, "#697476", 0.8);
      d.line(x - half, 38 + offset, x + half, 38 + offset, "#697476", 0.8);
    }
  }
  d.text(92, 40, "HC-SR04", 7, "#fff", "middle");
  for (const x of [8, 176]) for (const y of [9, 66]) d.hole(x, y);
  ["VCC", "TRIG", "ECHO", "GND"].forEach((name, index) => {
    const x = 73 + 13 * index;
    d.rect(x - 1, 72, 2, 15, "#bbc1bc");
    d.text(x, 71, name, 4, "#fff", "middle");
    d.pin(index, name, x, 86, "post");
  });
  d.register("hc", "HC-SR04", "Ultrassônico · 5 V", "Sensores", 184, "S");
  parts.hc.documentation = {
    variant: "HC-SR04 de 4 pinos · vista frontal dos transdutores",
    notes: [
      "Da esquerda para a direita, com os pinos para baixo: VCC, TRIG, ECHO e GND.",
      "VCC alimenta o módulo com 5 V. TRIG recebe o pulso de disparo e ECHO fornece o pulso de retorno.",
      "Ao conectar ECHO a uma entrada de 3,3 V, use a adaptação de nível apropriada para o circuito físico.",
    ],
    sources: [
      {
        title: "ELECFREAKS · HC-SR04 module user guide",
        url: "https://gzhls.at/blob/ldb/a/f/8/d/3d41c9a2c62a80a00d10ed24111df3fa6f43.pdf",
      },
    ],
  };
}
