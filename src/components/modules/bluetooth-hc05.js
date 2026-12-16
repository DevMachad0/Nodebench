{
  const d = new BoardDrawing(102, 242);
  d.board("#245b83");
  // HC-05 breakout, component side: antenna above and six-pin header below.
  d.rect(13, 5, 76, 163, "#7f9b74", 2);
  d.rect(16, 7, 70, 158, "#287a52", 1);
  d.rect(17, 8, 68, 39, "#375e49", 1);
  const antenna = [[21, 43], [21, 13], [29, 13], [29, 35], [37, 35], [37, 13],
    [45, 13], [45, 35], [53, 35], [53, 13], [61, 13], [61, 35], [69, 35], [69, 13], [81, 13]];
  for (let i = 1; i < antenna.length; i++)
    d.line(...antenna[i - 1], ...antenna[i], "#d9bf70", 3);
  for (let y = 57; y < 162; y += 12) {
    d.rect(12, y, 5, 6, "#c6b17b", 1);
    d.rect(85, y, 5, 6, "#c6b17b", 1);
  }
  d.chip(28, 78, 46, 46, "CSR");
  d.text(51, 110, "BC417", 6, "#bccac1", "middle");
  d.crystal(39, 140, 30, 11, "26.000");
  d.smd(27, 59, "", true);
  d.smd(52, 60, "102");
  d.smd(73, 64, "", true);
  d.smd(25, 138, "103", true);
  d.text(52, 178, "HC-05", 10, "#e2eadb", "middle");
  d.button(10, 184, 22, 18);
  d.text(21, 181, "KEY", 4, "#d1e2df", "middle");
  d.rect(51, 185, 21, 17, "#17252d", 2);
  for (const x of [54, 61, 68]) d.rect(x, 201, 2, 5, "url(#metal)");
  d.text(62, 196, "3V3", 5, "#c4d3c5", "middle");
  d.led(88, 193, "#ce6655");
  d.rect(3, 211, 96, 10, "#17232b", 1);
  const names = ["STATE", "RXD", "TXD", "GND", "VCC", "EN / KEY"];
  names.forEach((name, index) => {
    const x = 11 + index * 16;
    d.rect(x - 1, 219, 2, 18, "url(#metal)");
    d.pin(index, name, x, 234, "post");
    d.text(x, 208, index === 5 ? "EN" : name, 4, "#e0e9df", "middle");
  });
  d.register("bluetooth-hc05", "Módulo Bluetooth HC-05", "UART · placa adaptadora · 6 pinos", "Módulos e alimentação", 94, "BT");
  models["bluetooth-hc05"].keywords = ["bluetooth", "bluetoof", "bluetooth serial", "hc05", "hc-05", "uart", "serial", "arduino", "sem fio"];
  parts["bluetooth-hc05"].pinDirections = names.map(() => [0, 1]);
  parts["bluetooth-hc05"].documentation = {
    variant: "HC-05 com placa adaptadora, regulador e conector de 6 pinos · face dos componentes, antena acima",
    notes: [
      "Na orientação desenhada, o conector inferior é STATE, RXD, TXD, GND, VCC e EN / KEY, da esquerda para a direita. Há placas com outra disposição; confira a serigrafia da sua variante.",
      "TXD transmite dados do módulo e liga ao RX do controlador. RXD recebe os dados vindos do TX do controlador; as linhas UART são cruzadas.",
      "A placa adaptadora representada tem regulador para alimentar o rádio. O VCC da adaptadora não deve ser confundido com os níveis lógicos de 3,3 V do módulo; ao usar um TX de 5 V, adapte o nível antes de RXD.",
      "STATE informa o estado da conexão. EN / KEY e o botão são usados para configuração em variantes compatíveis; a função depende da placa e do firmware.",
      "Representa um módulo de comunicação Bluetooth serial. O editor permite planejar os fios, mas não pareia dispositivos nem transmite dados pelo rádio.",
    ],
    sources: [
      { title: "UTCN · laboratório de Bluetooth e pinagem HC-05", url: "https://users.utcluj.ro/~rdanescu/pmp-lab8-Bluetooth-EN.pdf" },
      { title: "Studiopieters · HC-05, orientação do conector e níveis lógicos", url: "https://www.studiopieters.nl/hc-05-pinout/" },
    ],
  };
}
