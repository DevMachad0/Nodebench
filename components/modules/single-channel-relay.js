{
  const d = new BoardDrawing(173, 84);
  d.board("#186568");
  d.relay(44, 11, 84, 61);
  d.chip(28, 32, 11, 11, "817");
  d.smd(27, 52, "102", true, "#293234");
  d.led(28, 65, "#a8ce3f");
  d.led(28, 20, "#c54e42");
  d.text(49, 80, "1 CHANNEL RELAY  •  5V", 4);
  d.rect(134, 5, 34, 74, "#24688c", 3);
  for (let i = 0; i < 3; i++) {
    d.rect(136, 7 + i * 24, 29, 21, "#3794bf", 1);
    d.rect(159, 10 + i * 24, 6, 14, "#174b68", 1);
  }

  d.hole(9, 9);
  d.hole(9, 75);
  ["IN", "GND", "VCC"].forEach((n, i) => {
    d.pin(i, n, 10, 25 + 16 * i, "post");
    d.text(17, 28 + 16 * i, n, 4);
  });
  ["NO", "COM", "NC"].forEach((n, i) => {
    const y = 65 - i * 23;
    d.pin(3 + i, n, 151, y, "terminal");
    d.text(134, y + 2, n, 4);
  });
  d.text(49, 7, "ACTIVE LOW · 5V", 3.5);
  d.register(
    "relay",
    "Relé 1 canal",
    "Módulo 5 V",
    "Módulos e alimentação",
    178,
    "K",
  );
  parts.relay.documentation = {
    variant:
      "Relé optoacoplado de 1 canal, 5 V, ativo LOW, entrada IN/GND/VCC e 3 bornes",
    notes: [
      "VCC recebe 5 V e GND é o retorno. IN em nível LOW energiza o relé na variante representada.",
      "O borne central · COM. Na orientação do desenho, NC fica acima e NO abaixo.",
      "Sem energização COM-NC fecha e COM-NO abre. Energizado, COM-NO fecha.",
      "Este modelo de seis terminais tem alimentação compartilhada e não possui jumper JD-VCC. Módulos Hi/Lo com jumper são variantes diferentes.",
    ],
    sources: [
      {
        title:
          "Handson Technology · 1 Channel 5V Optical Isolated Relay Module MDU1091",
        url: "https://www.handsontec.com/dataspecs/relay/1Ch-relay.pdf",
      },
    ],
  };
}
