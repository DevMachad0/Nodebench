{
  function drawPotentiometer({ value, position }) {
    const d = new BoardDrawing(112, 120);
    for (const x of [28, 56, 84])
      d.rect(x - 1.2, 63, 2.4, 46, "url(#metal)", 1);
    d.circle(56, 47, 38, "#725b3d");
    d.circle(56, 46, 35, "url(#metal)");
    d.circle(56, 46, 29, "#9f916b");
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      d.line(
        56 + Math.cos(a) * 29,
        46 + Math.sin(a) * 29,
        56 + Math.cos(a) * 34,
        46 + Math.sin(a) * 34,
        "#606d68",
        1.2,
      );
    }
    d.circle(56, 46, 21, "#8b9999");
    d.circle(56, 46, 17, "url(#metal)");
    const a = ((-135 + position * 2.7) * Math.PI) / 180;
    d.line(56, 46, 56 + Math.cos(a) * 15, 46 + Math.sin(a) * 15, "#304444", 3);
    d.text(
      56,
      91,
      "B · " + formatComponentValue(value, "resistance"),
      5,
      "#c8d5ce",
      "middle",
    );
    for (const [i, x] of [
      [0, 28],
      [1, 56],
      [2, 84],
    ]) {
      d.pin(i, ["1 / extremo", "2 / cursor", "3 / extremo"][i], x, 109, "post");
      d.text(x - 5, 102, String(i + 1), 4, "#d9e4dc", "end");
    }
    return d;
  }
  drawPotentiometer({ value: 10000, position: 50 }).register(
    "potentiometer",
    "Potenciômetro rotativo",
    "Linear · 10 kΩ · posição ajustável",
    "Resistores e capacitores",
    100,
    "RV",
  );
  Object.assign(parts.potentiometer, {
    valueKind: "resistance",
    defaults: { value: 10000, position: 50 },
    adjustable: true,
    imageFor: (props) => drawPotentiometer(props).image(),
  });
  parts.potentiometer.documentation = {
    variant:
      "Potenciômetro rotativo linear de três terminais, representação frontal identificada, referência funcional Bourns PDB18 linear",
    notes: [
      "1 e 3 são os extremos da trilha resistiva. 2 é o cursor. A resistência total entre 1 e 3 é o valor configurado.",
      "A posição pode ser ajustada de 0 a 100% no painel. Em 0%, o cursor coincide com o extremo 1; em 100%, com o extremo 3. Em 50%, cada trecho ideal tem metade da resistência total.",
      "A biblioteca representa uma lei linear. As resistências dos trechos são valores ideais de referência, sem simulação da carga conectada.",
      "A disposição mecânica dos pinos muda entre modelos. Os terminais da representação estão explicitamente numerados; confira o modelo físico antes da montagem.",
    ],
    sources: [
      {
        title: "Bourns · PDB18, variantes de lei linear",
        url: "https://bourns.com/products/potentiometers/product-detail/commercial-panel-controls/pdb18",
      },
      {
        title: "Bourns · desenho PDB18 e terminais",
        url: "https://www.bourns.com/docs/Product-Datasheets/PDB18.pdf",
      },
    ],
  };
}
