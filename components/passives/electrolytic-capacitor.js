{
  function drawElectrolytic({ value, voltage }) {
    const d = new BoardDrawing(82, 118);
    d.rect(25, 76, 2.5, 32, "url(#metal)", 1);
    d.rect(55, 76, 2.5, 32, "url(#metal)", 1);
    d.rect(10, 23, 62, 62, "#17262e", 5);
    d.rect(12, 24, 58, 57, "#284454", 3);
    d.rect(51, 27, 12, 50, "#a0b2b3", 1);
    for (let y = 35; y < 74; y += 13) d.line(54, y, 60, y, "#344c55", 1.7);
    d.elements.push(
      '<ellipse cx="41" cy="24" rx="30" ry="12" fill="url(#metal)"/><ellipse cx="41" cy="23" rx="25" ry="9" fill="#c8d0c9"/>',
    );
    d.line(24, 17, 58, 29, "#818e8b", 0.8);
    d.line(24, 29, 58, 17, "#818e8b", 0.8);
    const label = formatComponentValue(value, "capacitance");
    d.text(
      30,
      50,
      label,
      Math.min(5.5, 32 / (label.length * 0.6)),
      "#d1dddb",
      "middle",
    );
    d.text(30, 62, voltage + " V", 5, "#d1dddb", "middle");
    d.text(25, 96, "+", 7, "#d4e3df", "middle");
    d.text(57, 96, "−", 7, "#d4e3df", "middle");
    d.pin(0, "+ / positivo", 26, 109, "post");
    d.pin(1, "− / negativo", 56, 109, "post");
    return d;
  }
  drawElectrolytic({ value: 1e-4, voltage: 25 }).register(
    "capacitor-electrolytic",
    "Capacitor eletrolítico",
    "100 µF · 25 V · polarizado",
    "Resistores e capacitores",
    72,
    "C",
  );
  Object.assign(parts["capacitor-electrolytic"], {
    defaults: { value: 1e-4, voltage: 25 },
    valueKind: "capacitance",
    imageFor: (props) => drawElectrolytic(props).image(),
  });
  parts["capacitor-electrolytic"].documentation = {
    variant:
      "Capacitor eletrolítico de alumínio radial, polarizado, valores editáveis",
    notes: [
      "O terminal marcado + é o positivo. A faixa clara com sinais − identifica o lado negativo. Os dois terminais aceitam fios.",
      "A capacitância e a tensão nominal podem ser editadas para documentar o componente escolhido. Observe a polaridade e os limites do capacitor no circuito físico.",
    ],
    sources: [
      {
        title: "TDK · informações técnicas de capacitores eletrolíticos",
        url: "https://www.tdk-electronics.tdk.com/download/185386/11a9011cd3cac4ccfbc490fbd4ce88b4/pdf-generaltechnicalinformation.pdf",
      },
    ],
  };
}
