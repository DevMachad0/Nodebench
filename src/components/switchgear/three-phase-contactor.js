{
  const d = new PanelDrawing(156, 180);
  d.rect(2, 2, 152, 176, "#151d21", 4);
  d.rect(5, 4, 146, 170, "#394449", 3);
  d.rect(8, 48, 140, 83, "#566264", 2);
  d.rect(12, 51, 132, 7, "#439a7c", 1);
  d.text(17, 56, "TeSys · CONTACTOR", 4, "#eff4e9");
  d.text(17, 74, "LC1 D09", 11, "#e8ede4");
  d.text(78, 87, "3P · 9 A AC-3", 3.8, "#d5dfd5", "middle");
  d.rect(59, 94, 37, 25, "#273136", 2);
  d.rect(66, 98, 23, 16, "#99a7a0", 1);
  d.line(77, 100, 77, 112, "#3f4b45", 2);
  d.text(78, 128, "BOBINA 230 V~", 4, "#edf2e7", "middle");
  for (let pole = 0; pole < 3; pole++) {
    const x = 30 + pole * 48;
    d.screw(pole * 2, pole * 2 + 1 + "/L" + (pole + 1), x, 18);
    d.screw(pole * 2 + 1, pole * 2 + 2 + "/T" + (pole + 1), x, 161);
    d.text(x, 36, pole * 2 + 1 + "/L" + (pole + 1), 5, "#f1f2e9", "middle");
    d.text(x, 145, pole * 2 + 2 + "/T" + (pole + 1), 5, "#f1f2e9", "middle");
  }
  for (const [index, name, x, y] of [
    [6, "13 NA", 28, 94],
    [7, "14 NA", 28, 119],
    [8, "21 NF", 126, 94],
    [9, "22 NF", 126, 119],
    [10, "A1", 53, 42],
    [11, "A2", 103, 138],
  ]) {
    d.screw(index, name, x, y);
    d.text(x, y - 11, name, 4, "#f1f2e9", "middle");
  }
  d.register(
    "contactor-3p",
    "Contatora trifásica",
    "3P · 1 NA + 1 NF · bobina 230 V",
    "Comando e proteção",
    172,
    "K",
  );
  parts["contactor-3p"].documentation = {
    variant:
      "Contatora 3P de referência TeSys D LC1D09P7, 1 NA + 1 NF auxiliares, vista frontal simplificada",
    notes: [
      "Três contatos de potência normalmente abertos: 1/L1–2/T1, 3/L2–4/T2 e 5/L3–6/T3. Cada par é um polo separado.",
      "A1 e A2 são os bornes da bobina. A variante P7 usa bobina de 230 V AC. Confira o código da bobina ao reproduzir a montagem física.",
      "13–14 é o auxiliar normalmente aberto (NA / NO). 21–22 é o auxiliar normalmente fechado (NF / NC). O estado normal corresponde à bobina desenergizada.",
      "A energização da bobina fecha os três polos e o auxiliar NA, e abre o auxiliar NF. Os auxiliares têm limites próprios, distintos dos contatos de potência.",
      "Os doze bornes estão disponíveis para fios. A disposição frontal foi simplificada com identificação explícita de cada terminal. O editor documenta as ligações sem calcular a comutação.",
    ],
    sources: [
      {
        title: "Schneider Electric · bornes A1/A2 e auxiliares TeSys D",
        url: "https://www.se.com/tr/tr/faqs/FA110040/",
      },
      {
        title: "Schneider Electric · instruções TeSys D",
        url: "https://iportal.se.com/Contents/docs/SQD-LC1D096F7_INSTRUCTION%20SHEET.PDF",
      },
      {
        title: "Schneider Electric · LC1D09P7",
        url: "https://www.se.com/ww/en/product/LC1D09P7/",
      },
    ],
  };
}
