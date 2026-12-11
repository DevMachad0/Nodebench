{
  const d = new BoardDrawing(174, 112);
  d.board("#256b95");
  for (const [x, y] of [
    [17, 17],
    [17, 95],
    [157, 17],
    [157, 95],
  ])
    d.circle(x, y, 7, "#d0c394");
  d.usb(2, 40, 34, 32);
  d.rect(3, 47, 5, 18, "#253337", 1);
  // SOP-8: quatro terminais em cada lado, sem fileiras fictícias no topo/base.
  for (let i = 0; i < 4; i++) {
    d.rect(83, 44 + i * 6, 7, 2.8, "url(#metal)", 0.4);
    d.rect(120, 44 + i * 6, 7, 2.8, "url(#metal)", 0.4);
  }
  d.rect(88, 41, 34, 28, "url(#chip)", 2);
  d.circle(92, 45, 1, "#9ba9a8");
  d.text(105, 54, "TP4056", 4.8, "#d5dddb", "middle");
  d.text(105, 62, "42", 3.5, "#d5dddb", "middle");
  d.smd(59, 39, "122", true, "#252f34");
  d.smd(69, 72, "", true);
  d.smd(135, 51, "", true);
  d.smd(50, 79, "102");
  d.smd(50, 91, "102");
  d.led(72, 86, "#db5c50", "CHRG");
  d.led(113, 86, "#5eaad7", "FULL");
  d.text(81, 17, "TP4056", 10, "#e9f0e8", "middle");
  d.text(84, 103, "1S · 3.7 V / 4.2 V", 6, "#e9f0e8", "middle");
  [
    [0, "IN+ · 5 V", 17, 17, "IN+", 34, 24],
    [1, "IN− · GND", 17, 95, "IN−", 25, 102],
    [2, "B+ · célula 1S", 157, 17, "B+", 136, 24],
    [3, "B− · célula 1S", 157, 95, "B−", 137, 102],
  ].forEach(([i, name, x, y, label, lx, ly]) => {
    d.pin(i, name, x, y, "post");
    d.text(lx, ly, label, 5);
  });
  d.register(
    "charger-tp4056",
    "Carregador TP4056",
    "Micro-USB · lítio 1S · 4,2 V",
    "Fontes e baterias",
    170,
    "U",
  );
  parts["charger-tp4056"].connections = [[1, 3]];
  parts["charger-tp4056"].documentation = {
    variant:
      "TP4056 básico, quatro ilhas, micro-USB e sem proteção DW01A/8205A",
    notes: [
      "IN+ e IN− recebem 5 V DC, em paralelo com a alimentação micro-USB. B+ e B− conectam uma única célula de lítio de 3,7 V nominal, com carga final em 4,2 V.",
      "Compatível com a bateria Li-ion 1S do catálogo. Não conecta packs 3S de 11,1/12,6 V, baterias de chumbo de 12 V ou pilhas alcalinas de 9 V para recarga.",
      "Esta variante não possui OUT+/OUT−, proteção de descarga nem circuito de compartilhamento de carga. IN− e B− compartilham GND. IN+ e B+ não são curto-circuitados.",
      "A corrente de carga depende de RPROG e da dissipação. O desenho não garante uma corrente adequada a qualquer célula. O editor documenta conexões, sem simular o ciclo CC/CV.",
    ],
    sources: [
      {
        title: "NanJing Top Power · TP4056, datasheet",
        url: "https://cdn.sparkfun.com/datasheets/Prototyping/TP4056.pdf",
      },
      {
        title: "KTRON · módulo TP4056 básico, sem proteção",
        url: "https://www.ktron.in/product/tp4056-battery-charging-module-without-protection/",
      },
    ],
  };
  models["charger-tp4056"].keywords = [
    "carregador bateria",
    "lítio",
    "5V",
    "USB",
  ];
}
