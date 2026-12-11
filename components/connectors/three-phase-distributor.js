{
  const d = new BoardDrawing(200, 154);
  d.rect(2, 2, 196, 150, "#25363e", 5);
  const groups = [];
  for (let row = 0; row < 3; row++) {
    const y = 25 + row * 48;
    d.rect(7, y - 18, 186, 37, "#3c4a4b", 3);
    d.rect(40, y - 13, 145, 26, "#ac874d", 2);
    d.rect(12, y - 13, 22, 26, ["#947351", "#34383b", "#798189"][row], 2);
    d.text(23, y + 3, "L" + (row + 1), 6, "#f3ede0", "middle");
    const group = [];
    for (let col = 0; col < 4; col++) {
      const index = row * 4 + col,
        x = 58 + col * 38;
      d.pin(index, "L" + (row + 1) + " / " + (col + 1), x, y, "terminal");
      group.push(index);
    }
    groups.push(group);
  }
  d.register(
    "distribution-3p",
    "Distribuidor trifásico",
    "3 barras isoladas · 4 bornes por fase",
    "Bornes e barramentos",
    220,
    "X",
  );
  parts["distribution-3p"].connections = groups;
  parts["distribution-3p"].documentation = {
    variant: "Distribuidor genérico tripolar com quatro conexões por barra",
    notes: [
      "L1/1 a L1/4 estão ligados entre si. O mesmo vale separadamente para L2/1–L2/4 e L3/1–L3/4. As três barras são isoladas entre si.",
      "Permite representar a distribuição das saídas 2, 4 e 6 de um disjuntor trifásico para as entradas 1/L1, 3/L2 e 5/L3 de uma ou mais contatoras.",
      "É uma representação funcional genérica. Corrente, tensão, proteção e bitolas precisam ser dimensionadas para o equipamento físico.",
    ],
    sources: [
      {
        title: "Phoenix Contact · bornes e distribuição de potenciais",
        url: "https://www.phoenixcontact.com/assets/7412c45d-9275-46a5-8e65-168a1223de67/index.html",
      },
    ],
  };
}
