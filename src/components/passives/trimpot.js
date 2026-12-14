{
  function drawTrimpot({ value, position }) {
    const d = new BoardDrawing(90, 118);
    for (const x of [22, 45, 68])
      d.rect(x - 1.2, 61, 2.4, 47, "url(#metal)", 1);
    d.rect(9, 11, 72, 75, "#124575", 4);
    d.rect(11, 12, 68, 69, "#2784bc", 3);
    d.line(15, 15, 76, 15, "#70b3d6", 1);
    d.text(45, 25, "3362", 7, "#13577b", "middle");
    d.circle(45, 48, 22, "#165576");
    d.circle(45, 48, 17, "#c5c8b6");
    const a = ((-135 + position * 2.7) * Math.PI) / 180;
    d.line(
      45 - Math.cos(a) * 14,
      48 - Math.sin(a) * 14,
      45 + Math.cos(a) * 14,
      48 + Math.sin(a) * 14,
      "#4e5a4c",
      3,
    );
    d.line(
      45 + Math.sin(a) * 7,
      48 - Math.cos(a) * 7,
      45 - Math.sin(a) * 7,
      48 + Math.cos(a) * 7,
      "#4e5a4c",
      2,
    );
    d.text(
      45,
      76,
      formatComponentValue(value, "resistance"),
      5,
      "#d0e3dd",
      "middle",
    );
    for (const [i, x] of [
      [0, 22],
      [1, 45],
      [2, 68],
    ]) {
      d.pin(i, ["1 / extremo", "2 / cursor", "3 / extremo"][i], x, 109, "post");
      d.text(x - 5, 98, String(i + 1), 4, "#d9e4dc", "end");
    }
    return d;
  }
  drawTrimpot({ value: 10000, position: 50 }).register(
    "trimpot",
    "Trimpot ajustável",
    "3362 · 10 kΩ · cursor ajustável",
    "Resistores e capacitores",
    75,
    "RV",
  );
  Object.assign(parts.trimpot, {
    valueKind: "resistance",
    defaults: { value: 10000, position: 50 },
    adjustable: true,
    imageFor: (props) => drawTrimpot(props).image(),
  });
  parts.trimpot.documentation = {
    variant:
      "Trimpot de ajuste único, família 3362, representação frontal com terminais identificados",
    notes: [
      "1 e 3 são os extremos resistivos; 2 é o cursor. Altere a resistência total e a posição no painel de valores.",
      "O controle 0–100% representa o percurso elétrico ideal do cursor entre os extremos 1 e 3. A seta visual acompanha a posição configurada.",
      "O fabricante oferece variantes com disposições de pinos diferentes. O desenho é uma representação funcional; a montagem física deve seguir a variante exata do trimpot.",
      "O editor calcula os dois trechos resistivos ideais. As tolerâncias, o contato do cursor e a carga do circuito precisam ser considerados no equipamento físico.",
    ],
    sources: [
      {
        title: "Bourns · 3362, dimensões e esquema 1–2–3",
        url: "https://www.bourns.com/docs/product-datasheets/3362.pdf",
      },
    ],
  };
}
