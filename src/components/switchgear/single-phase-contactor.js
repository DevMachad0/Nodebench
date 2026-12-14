{
  // A 2NO modular contactor can switch the two conductors of a single-phase load.
  const d = new PanelDrawing(82, 180);
  d.enclosure();
  d.rect(10, 51, 60, 7, "#559b83", 1);
  d.text(14, 56, "MODULAR CONTACTOR", 3.7, "#fff");
  d.text(14, 73, "iCT", 13, "#364d49");
  d.text(14, 85, "25 A · 2 NA", 5, "#364d49");
  d.text(14, 94, "230–240 V~ 50 Hz", 4, "#56675c");
  d.rect(13, 103, 12, 6, "#485849", 1);
  d.rect(15, 104, 8, 4, "#74a477");
  d.contactSymbol(39, 103, "1–2");
  d.contactSymbol(57, 103, "3–4");
  d.line(13,121,29,121,'#5c6962',.7);
  d.line(29,121,29,131,'#5c6962',.7);
  d.line(29,131,13,131,'#5c6962',.7);
  d.line(13,131,13,121,'#5c6962',.7);
  d.line(13, 121, 29, 131, "#5c6962", 0.7);
  d.text(15, 138, "A1–A2", 3.8, "#56675c");
  for (const [index, name, x, y] of [
    [0, "1", 23, 17],
    [1, "3", 58, 17],
    [2, "2", 23, 161],
    [3, "4", 58, 161],
    [4, "A1", 23, 40],
    [5, "A2", 58, 140],
  ]) {
    d.screw(index, name, x, y, "#afb6ac");
    d.text(x, y < 90 ? y - 11 : y + 14, name, 5, "#34433b", "middle");
  }
  d.register(
    "contactor-2p",
    "Contatora monofásica",
    "2P · 2 NA · bobina 230–240 V",
    "Comando e proteção",
    92,
    "K",
  );
  parts["contactor-2p"].documentation = {
    variant:
      "Contatora modular 2P / 2 NA, referência Acti9 iCT A9C20732, vista frontal",
    notes: [
      "Dois contatos principais normalmente abertos: 1–2 e 3–4. Podem comutar os dois condutores de um circuito monofásico. São quatro bornes de potência separados.",
      "A1 e A2 alimentam a bobina. A variante de referência usa bobina 230–240 V AC, 50 Hz. A tensão de bobina depende do código do equipamento real.",
      "Os contatos fecham quando a bobina é energizada e abrem em repouso. O comando é comum aos dois polos. Esta variante não inclui contato auxiliar.",
      "O desenho documenta os bornes. Acionamento da bobina, carga e proteções precisam ser verificados no equipamento físico.",
    ],
    sources: [
      {
        title: "Schneider Electric · iCT A9C20732, 2P 2NO",
        url: "https://www.se.com/uk/en/product/A9C20732/ict-25a-2no-230-240v-50hz-contactor/",
      },
      {
        title: "Schneider Electric · catálogo Acti9, diagramas iCT 2P",
        url: "https://download.se.com/files?p_Doc_Ref=Acti-9-Catalogue-EN&p_File_Name=Acti-9-Miniature-Circuit-Breaker-Catalogue.pdf&p_enDocType=Catalog",
      },
    ],
  };
}
