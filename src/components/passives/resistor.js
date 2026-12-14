{
  function drawResistor({ value }) {
    const d = new BoardDrawing(150, 44);
    d.rect(5, 20, 140, 3, "url(#metal)", 1);
    d.rect(43, 12, 64, 20, "#ae8d68", 7);
    d.rect(46, 10, 58, 20, "#d8bd8c", 6);
    const exponent = Math.floor(Math.log10(value)) - 1;
    const significant = value / Math.pow(10, exponent);
    // Four-band encoding is displayed only when it represents the chosen value exactly.
    if (
      exponent >= -2 &&
      exponent <= 9 &&
      Math.abs(significant - Math.round(significant)) < 1e-7
    ) {
      const n = Math.round(significant),
        palette = [
          "#24282b",
          "#79503b",
          "#c94f45",
          "#db8a36",
          "#d9bd45",
          "#4d875d",
          "#4277ac",
          "#8c5b9b",
          "#81898a",
          "#eee9d8",
        ];
      const multiplier =
        exponent === -2
          ? "#b5b8b6"
          : exponent === -1
            ? "#baa35f"
            : palette[exponent];
      for (const [i, color] of [
        palette[Math.floor(n / 10)],
        palette[n % 10],
        multiplier,
        "#baa35f",
      ].entries())
        d.rect(53 + i * (i === 3 ? 12 : 10), 10, 4, 20, color, 0.5);
    }
    d.pin(0, "1", 7, 21, "post");
    d.pin(1, "2", 143, 21, "post");
    d.text(
      75,
      41,
      formatComponentValue(value, "resistance"),
      6,
      "#c4d3d2",
      "middle",
    );
    return d;
  }
  drawResistor({ value: 1000 }).register(
    "resistor",
    "Resistor axial",
    "1 kΩ · 5% · valor editável",
    "Resistores e capacitores",
    135,
    "R",
  );
  Object.assign(parts.resistor, {
    defaults: { value: 1000 },
    valueKind: "resistance",
    imageFor: (props) => drawResistor(props).image(),
  });
  parts.resistor.documentation = {
    variant:
      "Resistor axial de dois terminais, marcação de quatro faixas / valor editável",
    notes: [
      "Dois terminais sem polaridade. O valor selecionado aparece na peça e nas camadas.",
      "As quatro faixas representam dois algarismos, multiplicador e tolerância de 5%. Valores personalizados fora dessa codificação aparecem com valor impresso, sem faixas que indiquem um valor diferente.",
      "A resistência editada documenta o esquema. A potência e a tensão admissíveis precisam corresponder ao componente físico.",
    ],
    sources: [
      {
        title: "Vishay · calculadora e código de cores de resistores",
        url: "https://www.vishay.com/en/resistors/color-code-calculator/",
      },
    ],
  };
}
