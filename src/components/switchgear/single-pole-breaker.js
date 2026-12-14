{
  const d = new PanelDrawing(58, 180);
  d.enclosure();
  d.text(29, 57, "S201", 7, "#39483d", "middle");
  d.text(29, 68, "C16", 10, "#39483d", "middle");
  d.text(29, 78, "1P · 230 V~", 4, "#5e6c60", "middle");
  d.rect(11, 88, 33, 35, "#bbc1b8", 2);
  d.rect(14, 90, 27, 28, "#283b41", 2);
  d.rect(15, 91, 25, 12, "#4b6873", 1);
  d.line(18, 95, 37, 95, "#8faaa9", 0.7);
  d.text(28, 112, "I", 6, "#e9eede", "middle");
  d.contactSymbol(23, 128, "1–2");
  d.screw(0, "1", 29, 19, "#8d988d");
  d.screw(1, "2", 29, 161, "#8d988d");
  d.text(29, 8, "1", 5, "#39483d", "middle");
  d.text(29, 177, "2", 5, "#39483d", "middle");
  d.register(
    "breaker-1p",
    "Disjuntor monofásico",
    "1P · C16 · termomagnético",
    "Comando e proteção",
    65,
    "Q",
  );
  parts["breaker-1p"].documentation = {
    variant:
      "Disjuntor termomagnético unipolar, referência ABB S201-C16, vista frontal",
    notes: [
      "Um polo com dois bornes: 1 e 2. A variante monofásica escolhida é unipolar. O neutro não é um segundo polo deste componente.",
      "O mecanismo abre o polo ao desligar ou disparar. A proteção de referência é curva C, 16 A. A seleção real depende da instalação e dos condutores.",
      "O desenho representa a alavanca e os bornes de um S201. Estado, disparo e proteção termomagnética exigem verificação física; o editor permite documentar os fios.",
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
