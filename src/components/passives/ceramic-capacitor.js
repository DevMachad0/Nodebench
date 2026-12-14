{
  function drawCeramic({ value, voltage }) {
    const d = new BoardDrawing(76, 104);
    for (const x of [24, 52]) d.rect(x - 1.2, 44, 2.4, 49, "url(#metal)", 1);
    d.circle(38, 35, 28, "#895437");
    d.circle(38, 33, 27, "#ba8152");
    d.circle(36, 30, 23, "#c18b5c");
    const label = formatComponentValue(value, "capacitance");
    d.text(
      38,
      33,
      label,
      Math.min(6, 42 / (label.length * 0.6)),
      "#473d30",
      "middle",
    );
    d.text(38, 44, voltage + " V", 4.5, "#473d30", "middle");
    d.pin(0, "1", 24, 94, "post");
    d.pin(1, "2", 52, 94, "post");
    return d;
  }
  drawCeramic({ value: 1e-7, voltage: 50 }).register(
    "capacitor-ceramic",
    "Capacitor cerâmico",
    "100 nF · 50 V · sem polaridade",
    "Resistores e capacitores",
    66,
    "C",
  );
  Object.assign(parts["capacitor-ceramic"], {
    defaults: { value: 1e-7, voltage: 50 },
    valueKind: "capacitance",
    imageFor: (props) => drawCeramic(props).image(),
  });
  parts["capacitor-ceramic"].documentation = {
    variant: "Capacitor cerâmico radial de dois terminais, valores editáveis",
    notes: [
      "Dois terminais sem polaridade. A capacitância e a tensão nominal podem ser alteradas no painel de valores.",
      "O valor escolhido deve corresponder ao componente físico. A tensão nominal é um limite do componente; o editor registra essa especificação no esquema.",
    ],
    sources: [
      {
        title: "Murata · polaridade de capacitores cerâmicos",
        url: "https://www.murata.com/en-sg/support/faqs/capacitor/ceramiccapacitor/mnt/0032",
      },
    ],
  };
}
