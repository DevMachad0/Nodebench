{
  // Model a documented three-pin module rather than treating every DHT11
  // breakout as interchangeable. Preserve saved indices 0=VCC, 1=GND, 2=data.
  const d = new BoardDrawing(76, 122);
  d.rect(3, 4, 70, 101, "#233337", 5);
  d.hole(10, 88);
  d.hole(66, 88);
  d.rect(15, 8, 50, 66, "#3697c3", 4);
  for (let y = 16; y < 66; y += 10)
    for (let x = 21; x < 61; x += 10) d.rect(x, y, 6, 6, "#185675", 1);
  d.line(17, 10, 63, 10, "#78bfde", 1);
  d.text(8, 75, "DHT11", 3.5, "#e2e8dc");
  // Pull-up resistor and bypass capacitor are passive parts on the breakout.
  d.smd(28, 81, "472", false, "#30393b");
  d.smd(45, 81, "", false, "#b6a783");
  d.smd(28, 91, "102", false, "#30393b");
  d.led(48, 91, "#a23b30");
  const header = [
    { index: 2, name: "DOUT", x: 23 },
    { index: 1, name: "GND", x: 38 },
    { index: 0, name: "VCC", x: 53 },
  ];
  for (const { index, name, x } of header) {
    d.text(x, 102, name, 2.8, "#e2e8dc", "middle");
    d.rect(x - 1, 104, 2, 14, "#c2c6bc");
    d.pin(index, name, x, 118, "post");
  }
  d.register("dht", "DHT11", "Módulo Waveshare · 3 pinos", "Sensores", 78, "S");
  parts.dht.documentation = {
    variant: "DHT11 · módulo Waveshare de 3 pinos",
    notes: [
      "Conector de 3 pinos, na orientação desenhada: DOUT, GND e VCC. VCC aceita 3,3 a 5,5 V conforme o manual do módulo.",
      "DOUT é a linha digital de dados. O módulo inclui a polarização dessa linha.",
      "A ordem dos pinos varia entre módulos DHT11. O sensor avulso de 4 pernas usa VCC, DATA, NC e GND e tem pinagem diferente.",
    ],
    sources: [
      {
        title: "Waveshare - esquema do modulo DHT11",
        url: "https://files.waveshare.com/upload/1/14/Temperature-Humidity-Sensor-Schematic.pdf",
      },
      {
        title: "Waveshare · DHT11 Temperature-Humidity Sensor",
        url: "https://www.waveshare.com/wiki/DHT11_Temperature-Humidity_Sensor",
      },
      {
        title: "Waveshare · manual do módulo, tabela de interface",
        url: "https://cdck-file-uploads-europe1.s3.dualstack.eu-west-1.amazonaws.com/arduino/original/3X/1/c/1c64155ec20c2ad33f723522d72ac04a523617d0.pdf",
      },
      {
        title: "Waveshare · ficha do sensor DHT11 avulso",
        url: "https://files.waveshare.com/upload/c/c7/DHT11_datasheet.pdf",
      },
    ],
  };
}
