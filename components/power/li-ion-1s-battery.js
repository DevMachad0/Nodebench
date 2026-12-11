{
  const d = new BoardDrawing(240, 100);
  d.line(175, 36, 226, 36, "#d7584b", 5);
  d.line(175, 64, 226, 64, "#303c42", 5);
  d.rect(8, 11, 171, 79, "#718087", 10);
  d.rect(15, 14, 157, 72, "url(#shield)", 7);
  d.rect(23, 23, 139, 53, "#e6e8dc", 3);
  d.text(92, 44, "Li-ion 1S", 14, "#34484d", "middle");
  d.text(92, 64, "3.7 V · carga 4.2 V", 8, "#34484d", "middle");
  [
    [0, "B+ · 3,7 V", 226, 36, "+"],
    [1, "B− · negativo", 226, 64, "−"],
  ].forEach(([i, n, x, y, label]) => {
    d.rect(x - 7, y - 5, 14, 10, "#172327", 2);
    d.pin(i, n, x, y, "post");
    d.text(212, y - 9, label, 8, "#dfe9e0");
  });
  d.register(
    "battery-li-ion-1s",
    "Bateria Li-ion 1S",
    "3,7 V · compatível com TP4056",
    "Fontes e baterias",
    195,
    "BT",
  );
  parts["battery-li-ion-1s"].documentation = {
    variant: "Célula Li-ion/LiPo 1S, 3,7 V nominal e 4,2 V de carga final",
    notes: [
      "Os dois contatos correspondem aos cabos positivo e negativo. A bateria não possui conversor de saída de 5 V.",
      "A quantidade de células, a química e a tensão de carga devem coincidir com o carregador. A presença de proteção e a corrente permitida dependem da célula física.",
    ],
    sources: [
      {
        title: "TP4056 · aplicação com célula única de lítio",
        url: "https://cdn.sparkfun.com/datasheets/Prototyping/TP4056.pdf",
      },
    ],
  };
}
