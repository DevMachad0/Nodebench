{
  const d = new PanelDrawing(156, 180);
  d.enclosure();
  for (let pole = 0; pole < 3; pole++) {
    const x = 28 + pole * 50;
    if (pole) d.line(3 + pole * 50, 8, 3 + pole * 50, 172, "#b9bfb7", 1);
    d.screw(pole * 2, String(pole * 2 + 1), x, 19, "#8d988d");
    d.screw(pole * 2 + 1, String(pole * 2 + 2), x, 161, "#8d988d");
    d.text(x, 8, String(pole * 2 + 1), 5, "#39483d", "middle");
    d.text(x, 177, String(pole * 2 + 2), 5, "#39483d", "middle");
    d.rect(x - 16, 88, 32, 35, "#bbc1b8", 2);
    d.rect(x - 13, 90, 26, 28, "#283b41", 2);
    d.contactSymbol(x - 3, 128, pole * 2 + 1 + "–" + (pole * 2 + 2));
  }
  d.text(16, 57, "S203", 8, "#39483d");
  d.text(16, 72, "C16", 11, "#39483d");
  d.text(84, 57, "3P", 7, "#39483d");
  d.text(84, 70, "400 V~", 5, "#5e6c60");
  d.rect(15, 92, 126, 12, "#4b6873", 1);
  d.line(20, 96, 136, 96, "#8faaa9", 0.7);
  d.text(78, 114, "I", 6, "#e9eede", "middle");
  d.register(
    "breaker-3p",
    "Disjuntor trifásico",
    "3P · C16 · termomagnético",
    "Comando e proteção",
    174,
    "Q",
  );
  parts["breaker-3p"].documentation = {
    variant:
      "Disjuntor termomagnético tripolar, referência ABB S203-C16, vista frontal",
    notes: [
      "Três polos, com pares de contatos 1–2, 3–4 e 5–6. Os seis bornes são separados. A entrada está representada acima e a saída abaixo.",
      "A alavanca comum e o mecanismo de disparo atuam nos três polos. A referência S203-C16 é tripolar, curva C e 16 A.",
      "Esta variante usa três polos de fase. Ela não possui um quarto polo de neutro.",
      "O editor permite representar as ligações e a identificação. Disparo, corrente e coordenação da proteção exigem dimensionamento e verificação no equipamento físico.",
    ],
    sources: [
      {
        title: "ABB · catálogo System pro M compact S200",
        url: "https://library.e.abb.com/public/580e60db881d42ce8320ee8fa38a5ca0/102468_1SXU400208C0201_1116.pdf",
      },
      {
        title: "ABB · diagramas de contatos S200",
        url: "https://library.e.abb.com/public/cb2705b4429446beace83c3a75a2905e/2CDC400610B0101_Rev_C_Anwendungshandbuch_06-2021_72dpi.pdf",
      },
    ],
  };
}
