// Diagram entry points for conductors arriving from outside the assembly.
{
  const entries = [
    { key: "input-phase", name: "Entrada de fase", detail: "L · alimentação AC externa",
      symbol: "L", color: "#e7a96a", prefix: "L", pins: ["L · fase externa"],
      keywords: ["entrada", "fase", "rede", "AC", "L1", "L2", "L3", "alimentação", "alimentacao"] },
    { key: "input-neutral", name: "Entrada de neutro", detail: "N · neutro da rede externa",
      symbol: "N", color: "#7eb9e6", prefix: "N", pins: ["N · neutro externo"],
      keywords: ["entrada", "neutro", "rede", "AC", "alimentação", "alimentacao"] },
    { key: "input-dc", name: "Entrada DC externa", detail: "+V e 0V · alimentação externa",
      symbol: "DC", color: "#a4dd83", prefix: "DC", pins: ["+V · DC externo", "0V / − · DC externo"],
      keywords: ["entrada", "DC", "CC", "externa", "positivo", "negativo", "GND", "alimentação", "alimentacao"] },
  ];
  for (const entry of entries) {
    const dc = entry.pins.length === 2, width = dc ? 96 : 72, height = dc ? 64 : 52;
    const d = new BoardDrawing(width, height);
    d.rect(1, 1, width - 2, height - 2, "#50615e", 7);
    d.rect(2, 2, width - 4, height - 4, "#202c30", 6);
    d.rect(3, 8, 3, height - 16, entry.color, 1);
    d.text(width / 2, dc ? 23 : 24, entry.symbol, dc ? 18 : 21, entry.color, "middle");
    if (dc) {
      d.text(29, 38, "+V", 9, "#edbca9", "middle");
      d.text(67, 38, "0V / −", 9, "#a6c5da", "middle");
    }
    entry.pins.forEach((name, index) => {
      const x = dc ? 29 + index * 38 : width / 2, y = height - 10;
      d.line(x, dc ? 42 : 29, x, y, entry.color, 2);
      d.pin(index, name, x, y, "terminal");
    });
    d.register(entry.key, entry.name, entry.detail, "Entradas", width, entry.prefix);
    models[entry.key].keywords = entry.keywords;
    parts[entry.key].inputMarker = true;
    parts[entry.key].pinDirections = entry.pins.map(() => [0, 1]);
    parts[entry.key].documentation = {
      variant: entry.name + " · marcador de alimentação externa",
      notes: [
        "Representa um condutor ou alimentação que chega de fora da montagem. Conecte os terminais aos componentes do projeto.",
        ...(dc ? ["Os terminais +V e 0V / − são independentes. A entrada não une os polos nem define uma tensão fixa."]
          : ["Cada marcador tem um único terminal. Duplique e nomeie as entradas para identificar os condutores da montagem."]),
      ],
      sources: [],
    };
  }
}
