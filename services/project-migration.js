{
  const d = new BoardDrawing(306, 177);
  d.rect(1, 1, 304, 175, "#e0dfd7", 4);
  d.rect(3, 85, 300, 7, "#c1c1ba", 2);
  for (let bank = 0; bank < 2; bank++)
    for (let col = 0; col < 32; col++)
      for (let row = 0; row < 5; row++) {
        const i = bank * 160 + col * 5 + row,
          x = 12 + col * 9.1,
          y = 40 + bank * 62 + row * 8;
        d.pin(i, "ABCDEFGHIJ"[bank * 5 + row] + (col + 1), x, y, "bread");
        if (!bank && !row && (col + 1) % 5 === 0)
          d.text(x, 35, col + 1, 5, "#535955", "middle");
      }
  for (let rail = 0; rail < 4; rail++) {
    const y = [12, 21, 156, 165][rail],
      color = rail % 2 ? "#4c83ac" : "#cc665d";
    d.line(8, y - 4, 298, y - 4, color, 0.8);
    for (let hole = 0; hole < 25; hole++) {
      const x = 18 + (hole + Math.floor(hole / 5)) * 9.4;
      d.pin(320 + rail * 25 + hole, "WXYZ"[rail] + (hole + 1), x, y, "bread");
    }
  }
  d.register(
    "bread-legacy",
    "Protoboard legado · revisar",
    "Modelo antigo de 420 contatos",
    "Prototipagem",
    295,
    "B",
  );
  models["bread-legacy"].legacy = true;
  parts["bread-legacy"].documentation = {
    variant: "Modelo legado de 420 contatos — revisar montagem",
    notes: [
      "Este desenho foi mantido para preservar ligações de um projeto antigo que usava colunas 31 ou 32. A meia protoboard de referência tem 30 colunas. Refaça essas ligações em uma protoboard de 400 contatos antes de montar o circuito físico.",
    ],
    sources: [],
  };
}

const projectSchemaVersion = 2;
function upgradeProject(value) {
  if (
    !value ||
    typeof value !== "object" ||
    !Array.isArray(value.nodes) ||
    !Array.isArray(value.wires)
  )
    return value;
  const upgraded = structuredClone(value);
  if (upgraded.schemaVersion === undefined || upgraded.schemaVersion < 2) {
    for (const node of upgraded.nodes) {
      if (node.key !== "bread") continue;
      const endpoints = [];
      for (const wire of upgraded.wires) {
        if (wire.a === node.id) endpoints.push([wire, "p"]);
        if (wire.b === node.id) endpoints.push([wire, "q"]);
      }
      const usesExtraColumns = endpoints.some(
        ([wire, key]) =>
          (wire[key] >= 150 && wire[key] < 160) ||
          (wire[key] >= 310 && wire[key] < 320),
      );
      if (usesExtraColumns) {
        node.key = "bread-legacy";
        continue;
      }
      for (const [wire, key] of endpoints) {
        const index = wire[key];
        if (index >= 320) wire[key] = index - 20;
        else if (index >= 160) wire[key] = index - 10;
      }
    }
    const review = [];
    if (upgraded.nodes.some((n) => n.key === "power"))
      review.push(
        "A pinagem da fonte MB102 foi corrigida. Confira os fios de 3,3 V, 5 V, GND e OUT no painel de pinagem antes de usar esta montagem.",
      );
    if (upgraded.nodes.some((n) => n.key === "bread-legacy"))
      review.push(
        "Esta montagem usa contatos de colunas extras do desenho antigo. Substitua a protoboard legado por uma de 400 contatos e refaça essas ligações.",
      );
    if (review.length) upgraded.reviewNotes = review;
    upgraded.schemaVersion = 2;
  }
  return upgraded;
}
