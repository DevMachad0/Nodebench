{
  const d = new BoardDrawing(106, 207);
  d.board("#232c31");
  d.rect(23, 5, 59, 93, "#717c74", 3);
  d.rect(24, 6, 57, 24, "#263c38");
  for (let i = 0; i < 5; i++) {
    d.line(29 + i * 9, 11, 29 + i * 9, 24, "#d4b566", 2);
    d.line(
      29 + i * 9,
      i % 2 ? 11 : 24,
      38 + i * 9,
      i % 2 ? 11 : 24,
      "#d4b566",
      2,
    );
  }
  for (let i = 0; i < 12; i++) {
    d.rect(20, 33 + i * 5, 4, 2, "url(#metal)");
    d.rect(81, 33 + i * 5, 4, 2, "url(#metal)");
  }
  d.rect(24, 31, 57, 65, "url(#shield)", 2);
  d.line(26, 33, 79, 33, "#e6e9dd", 0.8);
  d.line(26, 34, 26, 93, "#e2e8dd", 0.7);
  d.text(52, 45, "Espressif", 6, "#5d6864", "middle");
  d.text(52, 61, "ESP32", 13, "#515a58", "middle");
  d.text(52, 75, "WROOM-32", 7, "#515a58", "middle");
  d.chip(38, 122, 27, 21, "CP2102");
  d.rect(37, 152, 16, 14, "#30383b", 1);
  d.rect(39, 150, 12, 3, "url(#metal)");
  for (let i = 0; i < 4; i++) {
    d.smd(26 + i * 15, 109, "", true);
  }
  // Keep the small passives clear of the regulator body and switch labels.
  for (const [x, y] of [
    [27, 155],
    [63, 155],
    [27, 168],
    [78, 168],
  ])
    d.smd(x, y, "102", true, "#2e3436");
  d.button(22, 181, 10, 10);
  d.button(74, 181, 10, 10);
  d.text(27, 176, "EN", 3, "#e6efec", "middle");
  d.text(79, 176, "BOOT", 3, "#e6efec", "middle");
  d.led(72, 155, "#aa3934");
  d.text(53, 176, "ESP32 DEVKITC", 2.5, "#cbd5ca", "middle");
  d.usb(37, 183, 31, 22);
  const leftLabels = [
    "3V3",
    "EN",
    "VP",
    "VN",
    "34",
    "35",
    "32",
    "33",
    "25",
    "26",
    "27",
    "14",
    "12",
    "GND",
    "13",
    "SD2",
    "SD3",
    "CMD",
    "5V",
  ];
  const rightLabels = [
    "GND",
    "23",
    "22",
    "TX",
    "RX",
    "21",
    "GND",
    "19",
    "18",
    "5",
    "17",
    "16",
    "4",
    "0",
    "2",
    "15",
    "SD1",
    "SD0",
    "CLK",
  ];
  const pinNamesLeft = [
    "3V3",
    "EN / RESET",
    "GPIO36 / VP / ADC1_CH0",
    "GPIO39 / VN / ADC1_CH3",
    "GPIO34 / ADC1_CH6",
    "GPIO35 / ADC1_CH7",
    "GPIO32 / ADC1_CH4",
    "GPIO33 / ADC1_CH5",
    "GPIO25 / DAC1",
    "GPIO26 / DAC2",
    "GPIO27",
    "GPIO14",
    "GPIO12",
    "GND",
    "GPIO13",
    "GPIO9 / D2 / FLASH",
    "GPIO10 / D3 / FLASH",
    "GPIO11 / CMD / FLASH",
    "5V",
  ];
  const pinNamesRight = [
    "GND",
    "GPIO23",
    "GPIO22",
    "GPIO1 / TX0",
    "GPIO3 / RX0",
    "GPIO21",
    "GND",
    "GPIO19",
    "GPIO18",
    "GPIO5",
    "GPIO17",
    "GPIO16",
    "GPIO4",
    "GPIO0 / BOOT",
    "GPIO2",
    "GPIO15",
    "GPIO8 / D1 / FLASH",
    "GPIO7 / D0 / FLASH",
    "GPIO6 / CLK / FLASH",
  ];

  for (let i = 0; i < 19; i++) {
    const y = 29 + i * 9.2;
    const leftName = leftLabels[i],
      rightName = rightLabels[i];
    // Preserve the original counter-clockwise indices (right side 37→19).
    d.pin(i, pinNamesLeft[i], 7, y, "post");
    d.pin(37 - i, pinNamesRight[i], 99, y, "post");
    d.text(13, 30 + i * 9.2, leftName, 3.6);
    d.text(93, 30 + i * 9.2, rightName, 3.6, "#e6efec", "end");
  }
  d.register(
    "esp",
    "ESP32 DevKitC V4",
    "38 pinos · WROOM-32E",
    "Microcontroladores",
    102,
    "U",
  );
  // Fixed aliases and common supply contacts, checked against the board schematic.
  parts.esp.connections = [[13, 31, 37]];
  parts.esp.documentation = {
    variant:
      "Espressif ESP32-DevKitC V4, 38 pinos, módulo ESP32-WROOM-32E, antena acima e USB abaixo",
    notes: [
      "Os 19 contatos de J2 e os 19 de J3 seguem a ordem da Espressif. Os nomes dos pinos funcionais incluem o GPIO e a função correspondente.",
      "GPIO34, GPIO35, GPIO36 (VP) e GPIO39 (VN) são somente entradas. Os sinais GPIO operam em 3,3 V.",
      "D0, D1, D2, D3, CMD e CLK pertencem ao barramento SPI da memória flash. Não devem ser usados para periféricos comuns.",
      "GPIO0 é BOOT. Os pinos de configuração de inicialização incluem GPIO0, GPIO2, GPIO5, GPIO12 e GPIO15.",
      "A alimentação pode vir de USB, 5V/GND ou 3V3/GND. A Espressif orienta usar uma única fonte por vez.",
      "GPIO16 e GPIO17 estão disponíveis nesta variante WROOM; a variante WROVER reserva esses sinais para uso interno.",
    ],
    sources: [
      {
        title: "Espressif ESP32-DevKitC V4 — tabelas J2 e J3",
        url: "https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html",
      },
      {
        title: "ESP32-WROOM-32E — datasheet do módulo",
        url: "https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.pdf",
      },
    ],
  };
}
