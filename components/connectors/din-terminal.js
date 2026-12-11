{
  const d = new BoardDrawing(60, 130);
  d.rect(3, 3, 54, 124, "#46545b", 3);
  d.rect(7, 5, 46, 116, "#bcc1ba", 2);
  d.rect(14, 17, 32, 95, "#b39455", 2);
  d.rect(12, 53, 36, 23, "#737f79", 2);
  for (const [i, y] of [
    [0, 25],
    [1, 102],
  ]) {
    d.rect(14, y - 11, 32, 22, "#687870", 2);
    d.pin(i, i === 0 ? "A" : "B", 30, y, "terminal");
    d.text(
      30,
      y === 25 ? 11 : 121,
      i === 0 ? "A" : "B",
      5,
      "#edf1e5",
      "middle",
    );
  }
  d.text(30, 67, "X", 8, "#e4e7db", "middle");
  d.rect(20, 122, 20, 6, "#333f44", 1);
  d.register(
    "terminal-din",
    "Borne de passagem",
    "DIN · 2 conexões · mesmo potencial",
    "Bornes e barramentos",
    62,
    "X",
  );
  parts["terminal-din"].connections = [[0, 1]];
  parts["terminal-din"].documentation = {
    variant: "Representação de borne de passagem DIN de duas conexões",
    notes: [
      "Os bornes A e B são unidos pela barra condutora interna. Cada peça representa um único potencial.",
      "Pode interligar fios de alimentação e de comando entre disjuntores, contatores, fontes e outros componentes. Peças adjacentes só compartilham potencial se houver uma ponte prevista na montagem.",
      "O modelo é genérico. Dimensione borne, condutor e proteção conforme os equipamentos físicos.",
    ],
    sources: [
      {
        title:
          "Phoenix Contact · bornes de passagem e distribuição de potenciais",
        url: "https://www.phoenixcontact.com/assets/7412c45d-9275-46a5-8e65-168a1223de67/index.html",
      },
    ],
  };
}
