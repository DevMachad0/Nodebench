{
  const d = new BoardDrawing(280, 128);
  d.line(109, 31, 227, 31, "#dd5b4c", 4);
  d.line(109, 21, 119, 21, "#445056", 4);
  d.line(119, 21, 119, 59, "#445056", 4);
  d.line(119, 59, 227, 59, "#445056", 4);
  d.rect(8, 13, 98, 108, "#28343a", 8);
  d.rect(10, 40, 94, 77, "url(#metal)", 4);
  d.rect(16, 47, 82, 63, "#254f65", 2);
  d.text(57, 70, "ALKALINE", 8, "#e4eade", "middle");
  d.text(57, 96, "9 V", 27, "#e4eade", "middle");
  d.rect(9, 10, 102, 25, "#1a252b", 7);
  d.circle(32, 22, 6, "#65767a");
  d.circle(77, 22, 8, "#65767a");
  d.rect(227, 21, 35, 49, "#19252b", 4);
  d.rect(252, 26, 16, 39, "url(#metal)", 1);
  d.line(259, 26, 259, 65, "#5c696d", 1);
  d.pin(0, "Centro do plugue · +9 V", 270, 36, "post");
  d.pin(1, "Camisa do plugue · GND", 270, 55, "post");
  d.line(263, 36, 270, 36, "#c4c9be", 2);
  d.line(263, 55, 270, 55, "#c4c9be", 2);
  d.text(182, 82, "P4 · 5.5 × 2.1 mm", 7, "#dfe9e0", "middle");
  d.text(182, 98, "CENTRO + / CAMISA −", 6, "#dfe9e0", "middle");
  d.register(
    "battery-9v-arduino",
    "Bateria 9 V para Arduino",
    "Clip PP3 + plugue P4 · centro positivo",
    "Fontes e baterias",
    220,
    "BT",
  );
  parts["battery-9v-arduino"].documentation = {
    variant:
      "Bateria alcalina PP3 de 9 V com clip e adaptador DC 5,5 × 2,1 mm, centro positivo",
    notes: [
      "Os dois pontos do plugue representam contatos distintos: centro = +9 V, camisa externa = negativo/GND. Não são pinos extras de um regulador.",
      "Para esquema por fios em Arduino UNO/Mega compatível, use o contato positivo no VIN e o negativo no GND. Na placa física, o plugue vai ao jack DC centro positivo. Não aplicar 9 V ao pino 5V, 3V3 ou USB.",
      "A bateria alcalina de referência não é recarregável. A autonomia e a corrente disponível dependem da bateria e da carga. O conjunto não gera saída regulada de 5 V.",
    ],
    sources: [
      {
        title: "Arduino · UNO R3, alimentação externa",
        url: "https://docs.arduino.cc/hardware/uno-rev3/",
      },
      {
        title: "Energizer · bateria alcalina 522, 9 V",
        url: "https://data.energizer.com/pdfs/522.pdf",
      },
    ],
  };
  models["battery-9v-arduino"].keywords = [
    "módulo bateria",
    "9v",
    "adaptador",
    "clip",
    "Arduino",
  ];
}
