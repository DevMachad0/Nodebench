{
  // Standard 400-contact half-size board: 30 × 10 terminal holes + 4 × 25 rails.
  const d = new BoardDrawing(306, 177);
  d.rect(1, 1, 304, 175, "#e0dfd7", 4);
  d.rect(3, 85, 300, 7, "#c1c1ba", 2);
  const connections = [];
  const rowLetters = "ABCDEFGHIJ";
  for (let bank = 0; bank < 2; bank++) {
    for (let column = 0; column < 30; column++) {
      const group = [];
      const x = 19 + column * 9.2;
      for (let row = 0; row < 5; row++) {
        const index = bank * 150 + column * 5 + row;
        const y = 40 + bank * 62 + row * 8;
        d.pin(index, rowLetters[bank * 5 + row] + (column + 1), x, y, "bread");
        group.push(index);
      }
      connections.push(group);
      if (column === 0 || (column + 1) % 5 === 0) {
        d.text(x, bank ? 143 : 34, column + 1, 4, "#535955", "middle");
      }
    }
    for (let row = 0; row < 5; row++) {
      const y = 41 + bank * 62 + row * 8;
      d.text(8, y, rowLetters[bank * 5 + row], 4, "#59645b", "middle");
      d.text(297, y, rowLetters[bank * 5 + row], 4, "#59645b", "middle");
    }
  }
  for (let rail = 0; rail < 4; rail++) {
    const y = [12, 21, 156, 165][rail];
    const positive = rail % 2 === 0;
    const color = positive ? "#cc665d" : "#4c83ac";
    d.line(8, y - 4, 298, y - 4, color, 0.8);
    d.text(7, y + 2, positive ? "+" : "−", 5, color, "middle");
    d.text(299, y + 2, positive ? "+" : "−", 5, color, "middle");
    const group = [];
    for (let hole = 0; hole < 25; hole++) {
      const x = 19 + (hole + Math.floor(hole / 5)) * 9.2;
      const index = 300 + rail * 25 + hole;
      d.pin(
        index,
        (rail < 2 ? "Superior " : "Inferior ") +
          (positive ? "+ " : "− ") +
          (hole + 1),
        x,
        y,
        "bread",
      );
      group.push(index);
    }
    connections.push(group);
  }
  d.register(
    "bread",
    "Protoboard",
    "400 pontos · 30 colunas",
    "Prototipagem",
    295,
    "B",
  );
  parts.bread.connections = connections;
  parts.bread.documentation = {
    variant: "Protoboard de meia placa · 400 contatos · barramentos contínuos",
    notes: [
      "São 30 colunas, cada uma com dois grupos isolados de 5 contatos: A–E e F–J. O canal central separa os dois grupos.",
      "Cada uma das quatro linhas de alimentação liga seus 25 furos entre si. As linhas superior e inferior são independentes.",
      "As marcas + e − identificam os barramentos. Eles só recebem alimentação quando conectados a uma fonte.",
      "Esta variante tem barramentos contínuos. Outras protoboards podem ter interrupções e precisam ser conferidas fisicamente.",
    ],
    sources: [
      {
        title: "Adafruit · half-size breadboards, 30 rows and 400 points",
        url: "https://learn.adafruit.com/breadboards-for-beginners/other-breadboard-sizes",
      },
      {
        title: "Adafruit · terminal strips and power-rail connections",
        url: "https://learn.adafruit.com/breadboards-for-beginners/breadboards",
      },
    ],
  };
}
