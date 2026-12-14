{
  const d = new BoardDrawing(300, 70);
  d.rect(3, 4, 294, 62, "#25353e", 5);
  d.rect(18, 13, 264, 43, "#b28e48", 3);
  d.rect(20, 15, 260, 16, "#d8b965", 2);
  d.hole(10, 35);
  d.hole(290, 35);
  for (let i = 0; i < 8; i++) {
    const x = 34 + i * 33;
    d.pin(i, "COM " + (i + 1), x, 35, "terminal");
    d.text(x, 62, String(i + 1), 4, "#c5d6d3", "middle");
  }
  d.register(
    "busbar-common",
    "Barramento comum",
    "8 bornes · um potencial",
    "Bornes e barramentos",
    260,
    "X",
  );
  parts["busbar-common"].connections = [[0, 1, 2, 3, 4, 5, 6, 7]];
  parts["busbar-common"].documentation = {
    variant:
      "Barramento de distribuição genérico de 8 parafusos, um único potencial",
    notes: [
      "Todos os oito bornes pertencem à mesma barra metálica. Um fio conectado em qualquer borne distribui esse potencial aos demais.",
      "Use uma barra por potencial, por exemplo uma para o retorno DC ou uma para uma fase. Fases distintas exigem barras isoladas entre si.",
      "Pode ligar diretamente aos bornes de disjuntores e contatores por fios do editor. O desenho não atribui corrente nominal, bitola ou classe de isolação a um produto específico.",
    ],
    sources: [
      {
        title: "Blue Sea Systems · função e arquitetura de barramentos comuns",
        url: "https://www.bluesea.com/products/category/18/4/BusBars/Common_BusBar",
      },
    ],
  };
}
