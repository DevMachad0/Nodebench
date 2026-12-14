{
  const d = new BoardDrawing(220, 155);
  d.rect(8, 32, 204, 119, "#191f24", 7);
  d.rect(11, 29, 198, 21, "#30393e", 4);
  d.line(16, 52, 16, 143, "#424b4f", 2);
  d.rect(23, 15, 33, 29, "#1a252a", 3);
  d.rect(164, 15, 33, 29, "#ac4b40", 3);
  d.rect(33, 6, 14, 24, "url(#metal)", 1);
  d.rect(174, 6, 14, 24, "url(#metal)", 1);
  d.pin(0, "B− · negativo", 40, 15, "terminal");
  d.pin(1, "B+ · 12 V", 181, 15, "terminal");
  d.text(63, 30, "−", 14);
  d.text(150, 30, "+", 14);
  d.rect(35, 64, 150, 66, "#e4e5db", 2);
  d.text(110, 82, "VRLA · AGM", 10, "#303e43", "middle");
  d.text(110, 106, "12 V · 7 Ah", 19, "#303e43", "middle");
  d.text(110, 120, "CHUMBO-ÁCIDO SELADA", 6, "#303e43", "middle");
  d.register(
    "battery-sla-12v",
    "Bateria chumbo 12 V",
    "AGM / VRLA · 7 Ah",
    "Fontes e baterias",
    190,
    "BT",
  );
  parts["battery-sla-12v"].documentation = {
    variant: "Bateria AGM/VRLA de 12 V e 7 Ah, dois terminais Faston",
    notes: [
      "Os dois terminais são positivo e negativo. O desenho distingue esta bateria de chumbo dos packs de lítio 3S.",
      "Requer carregador adequado a chumbo-ácido VRLA e ao regime de uso. A fonte chaveada de 12 V e o TP4056 não representam esse carregador.",
    ],
    sources: [
      {
        title: "Yuasa · NP7-12, referência de bateria VRLA 12 V / 7 Ah",
        url: "https://www.yuasa.com/uk/np7-12",
      },
    ],
  };
}
