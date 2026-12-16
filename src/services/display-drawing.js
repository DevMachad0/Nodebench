class DisplayDrawing extends BoardDrawing {
  pcb() {
    this.board("#287252");
    for (const x of [9, this.width - 9])
      for (const y of [9, this.height - 9]) this.hole(x, y);
  }
  bezel(x, y, width, height, color = "#18367d") {
    this.rect(x, y, width, height, "#17262a", 5);
    this.rect(x + 4, y + 4, width - 8, height - 8, "#4d6265", 4);
    this.rect(x + 9, y + 9, width - 18, height - 18, color, 2);
  }
  connector(names, y, start, pitch, numbered = false) {
    names.forEach((name, i) => {
      const x = start + i * pitch;
      this.rect(x - 4, y - 5, 8, 10, "#15292a", 1);
      this.pin(i, name, x, y, "post");
      this.text(x, y - 9, numbered ? String(i + 1) : name, numbered ? 4 : 5, "#e3e9dc", "middle");
    });
  }
}
function registerCharacterDisplay(columns, rows) {
  const width = rows === 2 ? 256 : 280, height = rows === 2 ? 116 : 172;
  const d = new DisplayDrawing(width, height);
  d.pcb();
  const screen = { x: 25, y: 18, width: width - 50, height: height - 52 };
  d.bezel(screen.x, screen.y, screen.width, screen.height);
  const pitchX = (screen.width - 28) / columns, pitchY = (screen.height - 24) / rows;
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < columns; col++)
      d.rect(screen.x + 14 + col * pitchX, screen.y + 12 + row * pitchY,
        pitchX * .68, pitchY * .72, "#274a96", 1);
  d.text(width / 2, height - 22, columns + "×" + rows + " · I2C", 7, "#ebefde", "middle");
  d.connector(["GND", "VCC", "SDA", "SCL"], height - 9, 27, 24);
  d.rect(width - 73, height - 17, 44, 12, "#172b28", 2);
  d.text(width - 51, height - 8, "PCF8574", 5, "#c1d1bf", "middle");
  const key = "lcd-" + columns + "x" + rows + "-i2c";
  d.register(key, "LCD " + columns + "x" + rows + " I2C", "HD44780 + backpack PCF8574 · 4 pinos", "Displays", width, "DS");
  models[key].keywords = ["display arduino", "tela", "lcd", "iic", "i2x", columns + "x" + rows, columns === 16 ? "1602" : "2004"];
  parts[key].pinDirections = Array.from({ length: 4 }, () => [0, 1]);
  parts[key].documentation = {
    variant: "LCD de " + columns + " colunas e " + rows + " linhas, com backpack I2C PCF8574 genérico",
    notes: [
      "Conector do backpack representado na borda inferior: GND, VCC, SDA e SCL. A ordem física varia entre placas; a referência descreve o adaptador I2C e sua compatibilidade com LCDs de caracteres.",
      "SDA é a linha de dados e SCL é o clock. O conector expõe a interface I2C; o header paralelo do LCD fica ligado ao backpack e não é um segundo conector externo neste desenho.",
      "O endereço depende do expansor e dos jumpers A0/A1/A2. Não assuma um endereço fixo. Use alimentação e níveis lógicos compatíveis com o seu módulo.",
      "A imagem identifica o display; o editor não executa programas Arduino nem emula o conteúdo da tela.",
    ],
    sources: [{ title: "DFRobot · adaptador I2C para LCD1602 e LCD2004", url: "https://www.dfrobot.com/product-593.html" }],
  };
}
