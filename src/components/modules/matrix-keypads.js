{
  for (const columns of [4, 3]) {
    const width = columns === 4 ? 220 : 176, height = 246;
    const d = new BoardDrawing(width, height);
    d.rect(4, 5, width - 8, 212, "#171b21", 6);
    d.rect(7, 7, width - 14, 205, "#38343e", 5);
    d.rect(14, 18, width - 28, 184, "#1a1c25", 4);
    d.rect(width / 2 - 10, 4, 20, 5, "#10171b", 1);
    for (const x of [12, width - 12])
      for (const y of [14, 205]) {
        d.circle(x, y, 3, "#aaa9a0");
        d.circle(x, y, 1.4, "#4a5050");
      }
    const keys = columns === 4
      ? [['1', '2', '3', 'A'], ['4', '5', '6', 'B'], ['7', '8', '9', 'C'], ['*', '0', '#', 'D']]
      : [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['*', '0', '#']];
    const pitch = (width - 40) / columns;
    keys.forEach((row, r) => row.forEach((key, c) => {
      const x = 21 + c * pitch, y = 29 + r * 41;
      d.rect(x - 1, y + 2, pitch - 7, 33, "#10141c", 5);
      d.rect(x, y, pitch - 9, 29, "#34343e", 4);
      d.rect(x + 2, y + 1, pitch - 13, 3, "#57545e", 2);
      d.text(x + (pitch - 9) / 2, y + 21, key, 17, "#e5e3de", "middle");
    }));
    const names = ['R1', 'R2', 'R3', 'R4', ...Array.from({ length: columns }, (_, i) => 'C' + (i + 1))];
    const start = (width - (names.length - 1) * 19) / 2;
    d.rect(start - 10, 218, (names.length - 1) * 19 + 20, 23, "#24644c", 2);
    names.forEach((name, i) => {
      const x = start + i * 19;
      d.text(x, 227, name, 5, "#d9e5d4", "middle");
      d.circle(x, 236, 4.5, "#b6a371");
      d.pin(i, name, x, 236, "post");
    });
    const key = 'keypad-' + columns + 'x4';
    d.register(key, 'Teclado matricial ' + columns + 'x4',
      (columns * 4) + ' teclas · 4 linhas e ' + columns + ' colunas · ' + names.length + ' pinos',
      'Módulos e alimentação', columns === 4 ? 208 : 174, 'KP');
    models[key].keywords = ['teclado', 'teckado', 'keypad', 'matricial', 'numerico', 'arduino', 'esp32', columns + 'x4', columns === 4 ? 'alfanumerico' : '4x3'];
    parts[key].keyMatrix = { rows: 4, columns, keys };
    parts[key].pinDirections = names.map(() => [0, 1]);
    parts[key].documentation = {
      variant: 'Teclado matricial rígido ' + columns + '×4, com ' + (columns * 4) + ' teclas e conector de ' + names.length + ' pinos',
      notes: [
        'Na orientação desenhada, o conector é ' + names.join(', ') + '. R1 a R4 representam as linhas de cima para baixo; C1 a C' + columns + ' são as colunas da esquerda para a direita.',
        'É uma matriz passiva de contatos: não possui pinos de alimentação VCC/GND nem interface I2C integrada. A leitura usa GPIOs do controlador para varrer as linhas e colunas.',
        'Uma tecla física pressionada fecha o contato entre sua linha e sua coluna. As linhas e colunas ficam isoladas no desenho; o editor não executa a varredura nem simula digitação.',
        'O visual segue a referência de teclado rígido preto. A ordem do cabo varia entre fabricantes; confira o conector da peça real antes de aplicar o mapeamento representado.',
      ],
      sources: [
        { title: 'Adafruit · teclado matricial ' + columns + '×4', url: 'https://www.adafruit.com/product/' + (columns === 4 ? '3844' : '3845') },
        { title: 'Adafruit · linhas, colunas e leitura de teclados matriciais', url: 'https://learn.adafruit.com/matrix-keypad?view=all' },
      ],
    };
  }
}
