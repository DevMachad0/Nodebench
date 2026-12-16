{
  const d = new BoardDrawing(234, 190);
  d.rect(54, 3, 126, 180, "#297450", 4);
  d.hole(64, 13); d.hole(170, 13);
  d.rect(68, 33, 98, 98, "#18292c", 4);
  d.rect(75, 40, 84, 84, "#354747", 4);
  d.circle(117, 82, 38, "#111e25");
  d.circle(117, 80, 32, "#263c49");
  d.circle(117, 80, 25, "#132334");
  d.circle(117, 80, 17, "#1e445a");
  d.circle(117, 80, 10, "#0a1723");
  d.circle(110, 72, 6, "#638f9a");
  d.text(117, 143, "OV2640 · NoIR", 7, "#e0ebd9", "middle");
  d.text(117, 154, "SPI + I2C", 6, "#d0e0cf", "middle");
  for (const x of [4, 190]) {
    d.rect(x, 37, 40, 83, "#2d543d", 4);
    d.circle(x + 20, 61, 17, "#5e3d3d");
    d.circle(x + 20, 61, 13, "#ba7173");
    d.circle(x + 16, 56, 5, "#dda4a0");
    d.circle(x + 20, 97, 8, "#aab5a1");
    d.line(x + 15, 93, x + 25, 101, "#73816f", 1);
    d.text(x + 20, 115, "IR", 6, "#d4e0d0", "middle");
  }
  const camera = ["CS", "MOSI", "MISO", "SCLK", "GND", "VCC", "SDA", "SCL"];
  camera.forEach((name, i) => {
    const x = 61 + i * 16;
    d.text(x, 170, name, 3.8, "#e6ecdc", "middle");
    d.rect(x - 1, 172, 2, 11, "url(#metal)");
    d.pin(i, name, x, 179, "post");
  });
  for (const [index, x, label] of [[8, 14, "IR+"], [9, 35, "IR−"]]) {
    d.line(x, 118, x, 137, index === 8 ? "#bf6554" : "#4b626b", 2);
    d.text(x, 131, label, 4.5, "#c9d8c8", "middle");
    d.pin(index, label, x, 142, "post");
  }
  d.register("camera-spi-ir", "Câmera SPI com infravermelho", "OV2640 NoIR · Arduino/ESP · iluminador separado", "Módulos e alimentação", 225, "CAM");
  models["camera-spi-ir"].keywords = ["camera", "cam", "infra", "infravermelho", "ir", "noturna", "noir", "arducam", "ov2640", "spi", "arduino", "esp32", "esp8266"];
  parts["camera-spi-ir"].pinDirections = Array.from({ length: 10 }, () => [0, 1]);
  parts["camera-spi-ir"].documentation = {
    variant: "Conjunto genérico: câmera SPI baseada na ArduCAM Mini OV2640, variante sem filtro IR, e iluminador infravermelho externo",
    notes: [
      "O conector da câmera tem oito sinais: CS, MOSI, MISO, SCLK, GND, VCC, SDA e SCL. SPI transporta comandos e dados; SDA/SCL configuram o sensor por I2C.",
      "A interface da ArduCAM Mini permite ligação a Arduino e ESP com bibliotecas e firmware adequados. O desenho não é um módulo CSI nem um sensor OV2640 paralelo sem adaptador SPI.",
      "NoIR identifica uma variante sem filtro de bloqueio infravermelho. Nem toda OV2640/ArduCAM comum é NoIR; o iluminador sozinho não remove o filtro de uma câmera convencional.",
      "IR+ e IR− são os dois fios de alimentação do iluminador externo, separados do conector de oito pinos da câmera. O conjunto de dez terminais não representa um único conector padrão ArduCAM. Não alimente os LEDs IR diretamente por GPIO.",
      "A composição e as medidas são ilustrativas. O editor planeja as ligações, sem capturar imagens, transmitir vídeo ou simular visão noturna.",
    ],
    sources: [
      { title: "Arducam · Mini 2MP Plus, SPI/I2C e pinagem de oito pinos", url: "https://docs.arducam.com/Arduino-SPI-camera/Legacy-SPI-camera/2MP-Plus/" },
      { title: "Arducam · câmera SPI para Arduino, ESP32 e ESP8266", url: "https://www.youtube.com/watch?v=hybQpjwJ4aA" },
      { title: "OV2640 NoIR · módulo e opções de lente/filtro", url: "https://dlscorp.com/shop/ov2640-2-0-mp-mini-module/" },
    ],
  };
}
