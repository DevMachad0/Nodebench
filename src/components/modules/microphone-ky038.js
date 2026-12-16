{
  const d = new BoardDrawing(96, 146);
  d.board("#8b3e3c");
  d.circle(48, 24, 21, "#788c8d");
  d.circle(48, 22, 19, "url(#metal)");
  d.circle(48, 21, 15, "#aab7b1");
  for (let y = 13; y <= 29; y += 5)
    for (let x = 40; x <= 56; x += 5) d.circle(x, y, 1, "#485f63");
  d.rect(56, 51, 29, 28, "#20659a", 2);
  d.circle(70, 65, 9, "#c9ceba");
  d.line(64, 71, 76, 59, "#667365", 2);
  d.chip(15, 56, 27, 17, "393");
  d.smd(21, 88, "102"); d.smd(58, 88, "103");
  d.led(22, 107, "#acb967"); d.led(69, 107, "#a7c868");
  d.text(48, 124, "KY-038", 6, "#e1e4d3", "middle");
  const names = ["AO", "GND", "VCC", "DO"];
  names.forEach((name, i) => {
    const x = 15 + i * 22;
    d.text(x, 133, name, 4.5, "#ebecda", "middle");
    d.rect(x - 1, 134, 2, 9, "url(#metal)");
    d.pin(i, name, x, 138, "post");
  });
  d.register("microphone-ky038", "Módulo microfone KY-038", "Sensor de som · AO e DO · 4 pinos", "Módulos e alimentação", 95, "MIC");
  models["microphone-ky038"].keywords = ["microfone", "microphone", "sensor de som", "audio", "ky038", "ky-038", "palmas", "analogico", "digital"];
  parts["microphone-ky038"].pinDirections = names.map(() => [0, 1]);
  parts["microphone-ky038"].documentation = {
    variant: "KY-038 com microfone de eletreto, comparador LM393 e conector AO/GND/VCC/DO",
    notes: [
      "Os terminais desenhados são AO, GND, VCC e DO; correspondem às marcações A0, G, + e D0 encontradas nesta variante.",
      "AO fornece o sinal analógico do microfone e DO é a saída do comparador, cujo limiar é ajustado pelo trimpot. AO e DO não devem ser unidos entre si.",
      "É um detector de som, não uma interface de áudio I2S nem um medidor de decibéis calibrado. A alimentação e os níveis dos sinais precisam ser compatíveis com as entradas do controlador.",
      "O editor não acessa o microfone do computador nem simula o sinal captado.",
    ],
    sources: [{ title: "Joy-IT · KY-038, saídas analógica e digital", url: "https://sensorkit.joy-it.net/en/sensors/ky-038" }],
  };
}
