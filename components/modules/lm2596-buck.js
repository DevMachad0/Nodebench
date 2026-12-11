{
  const d = new BoardDrawing(250, 128);
  d.board("#246d91");
  d.hole(12, 12);
  d.hole(238, 116);
  d.capacitor(50, 41, 22);
  d.capacitor(204, 88, 18);
  d.rect(76, 62, 31, 30, "url(#chip)", 2);
  d.rect(78, 57, 27, 8, "url(#metal)", 1);
  for (let i = 0; i < 5; i++) d.rect(77 + i * 6, 90, 2.5, 10, "url(#metal)");
  d.text(91, 75, "LM2596S", 4, "#c7d4cb", "middle");
  d.text(91, 84, "ADJ", 4, "#c7d4cb", "middle");
  d.circle(151, 62, 30, "#27323a");
  d.circle(151, 62, 26, "#82673c");
  for (let r = 12; r < 25; r += 3) d.circle(151, 62, r, "none");
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    d.line(
      151 + Math.cos(a) * 18,
      62 + Math.sin(a) * 18,
      151 + Math.cos(a) * 25,
      62 + Math.sin(a) * 25,
      "#b18c49",
      2,
    );
  }
  d.circle(151, 62, 15, "#394449");
  d.text(151, 65, "470", 7, "#aab6a9", "middle");
  d.rect(92, 12, 45, 27, "#12394f", 2);
  d.rect(94, 14, 41, 23, "#438ec7", 1);
  d.circle(124, 20, 5, "#c5ae56");
  d.line(121, 23, 127, 17, "#625627", 1.4);
  d.rect(151, 100, 24, 9, "#252f34", 1);
  d.line(156, 101, 156, 108, "#a3ada6", 2);
  d.smd(196, 29, "103");
  d.smd(212, 44, "", true);
  for (const [i, name, x, y] of [
    [0, "IN+", 12, 37],
    [1, "IN−", 12, 95],
    [2, "OUT+", 238, 37],
    [3, "OUT−", 238, 95],
  ]) {
    d.circle(x, y, 6, "#baab76");
    d.pin(i, name, x, y, "post");
    d.text(x, y < 60 ? y - 12 : y + 15, name, 4.3, "#e6ede3", "middle");
  }
  d.text(125, 119, "12 V DC → 5 V DC", 6, "#e3eade", "middle");
  d.register(
    "buck-lm2596",
    "Regulador LM2596",
    "Step-down · 12 V → 5 V DC",
    "Módulos e alimentação",
    220,
    "U",
  );
  parts["buck-lm2596"].connections = [[1, 3]];
  parts["buck-lm2596"].documentation = {
    variant:
      "Módulo DC-DC LM2596 ajustável, representado com entrada 12 V e saída ajustada para 5 V",
    notes: [
      "IN+ e IN− recebem alimentação DC. OUT+ e OUT− são a saída regulada. IN− e OUT− compartilham o retorno interno.",
      "O LM2596 é um conversor abaixador. Nesta montagem de referência, a entrada é 12 V DC e a saída desejada é 5 V DC.",
      "No módulo físico ajustável, a tensão precisa ser acertada no trimpot e conferida com um multímetro antes de conectar a carga. As especificações dependem da placa e dos componentes instalados.",
      "O editor documenta os quatro terminais e o retorno comum. A regulação de tensão e a capacidade de corrente exigem verificação no circuito físico.",
    ],
    sources: [
      {
        title: "Texas Instruments · LM2596, datasheet e aplicação",
        url: "https://www.ti.com/lit/ds/symlink/lm2596.pdf",
      },
      {
        title: "HTC Korea · módulo LM2596, terminais de entrada/saída",
        url: "https://www.htckorea.co.kr/image/DK/LM2596_Module_R1.0.pdf",
      },
    ],
  };
}
