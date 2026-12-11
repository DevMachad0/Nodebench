{
  const d = new BoardDrawing(270, 142);
  d.line(205, 46, 253, 46, "#dd594e", 5);
  d.line(205, 97, 253, 97, "#303b42", 5);
  d.rect(8, 9, 203, 126, "#153c77", 14);
  d.rect(10, 6, 196, 122, "url(#relay)", 12);
  d.rect(15, 11, 185, 111, "#2279cf", 10);
  d.line(24, 17, 191, 17, "#6da5df", 2);
  for (let i = 0; i < 3; i++)
    d.line(25, 35 + i * 35, 190, 35 + i * 35, "#347ece", 1.6);
  d.rect(35, 37, 145, 57, "#1d5895", 4);
  d.text(108, 58, "PACK Li-ion 3S", 11, "#e7eff3", "middle");
  d.text(108, 77, "11.1 V / 12.6 V", 13, "#e7eff3", "middle");
  d.text(108, 110, "CLASSE COMERCIAL 12 V", 6, "#e7eff3", "middle");
  [
    [0, "PACK+ · 11,1 V nominal", 253, 46, "+"],
    [1, "PACK− · negativo", 253, 97, "−"],
  ].forEach(([i, n, x, y, label]) => {
    d.rect(x - 8, y - 6, 15, 12, "#192329", 2);
    d.pin(i, n, x, y, "post");
    d.text(x - 18, y - 11, label, 10);
  });
  d.register(
    "battery-li-ion-3s",
    "Pack lítio 12 V · 3S",
    "11,1 V nominal · 12,6 V carregado",
    "Fontes e baterias",
    215,
    "BT",
  );
  parts["battery-li-ion-3s"].documentation = {
    variant:
      "Pack azul ilustrativo de três células Li-ion em série, classe comercial 12 V",
    notes: [
      "PACK+ e PACK− são os dois cabos acessíveis. 3S corresponde a 11,1 V nominais e 12,6 V na carga completa.",
      "Requer carregador próprio para Li-ion 3S, com proteção e balanceamento adequados ao pack físico. TP4056 é para 1S e não carrega este pack.",
      "A embalagem azul não identifica a eletrônica interna. O desenho não presume BMS, terminais de balanceamento expostos ou capacidade não informada.",
    ],
    sources: [
      {
        title: "BatterySpace · gerenciamento de carga 3S, 11,1 V / 12,6 V",
        url: "https://www.batteryspace.com/prod-specs/4889-CMB-S3A3.pdf",
      },
    ],
  };
  models["battery-li-ion-3s"].keywords = [
    "bateria 12v",
    "pack azul",
    "recarregável",
  ];
}
