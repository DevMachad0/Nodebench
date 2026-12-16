{
  const d = new DisplayDrawing(128, 128);
  d.board("#235875");
  for (const x of [9, 119]) for (const y of [9, 119]) d.hole(x, y);
  d.rect(15, 23, 98, 82, "#0d151e", 4);
  d.rect(22, 29, 84, 64, "#071019", 2);
  d.text(64, 55, "OLED", 14, "#7cd8ed", "middle");
  d.text(64, 73, "128 × 64", 9, "#7cd8ed", "middle");
  d.text(64, 101, "SSD1306 · 0.96″", 5, "#c8d8d9", "middle");
  d.connector(["GND", "VCC", "SCL", "SDA"], 115, 28, 24);
  d.register("oled-128x64-i2c", "Display OLED I2C", "SSD1306 · 0,96″ · 128x64 · 4 pinos", "Displays", 114, "DS");
  models["oled-128x64-i2c"].keywords = ["display arduino", "oled", "iic", "i2x", "128x64", "ssd1306", "0.96", "0,96", "tela"];
  parts["oled-128x64-i2c"].pinDirections = Array.from({ length: 4 }, () => [0, 1]);
  parts["oled-128x64-i2c"].documentation = {
    variant: "OLED SSD1306 128×64, módulo I2C genérico de 0,96 polegada e 4 pinos",
    notes: [
      "Conector representado: GND, VCC, SCL e SDA. Esta é a variante I2C de quatro pinos; não é a versão SPI de seis ou sete pinos.",
      "Existem módulos com VCC e GND invertidos e diferentes circuitos de alimentação. Confira a serigrafia e os níveis aceitos pela sua placa.",
      "O endereço I2C depende de SA0 e da implementação do módulo; não é fixado pelo desenho. O editor não simula a imagem exibida.",
    ],
    sources: [
      { title: "SSD1306 · documentação da interface I2C de quatro pinos", url: "https://ssd1306.readthedocs.io/en/latest/hardware.html" },
      { title: "Solomon Systech · datasheet SSD1306", url: "https://cdn-shop.adafruit.com/datasheets/SSD1306.pdf" },
    ],
  };
}
