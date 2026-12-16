{
  const d = new BoardDrawing(224, 140);
  d.rect(4, 4, 216, 65, "#26373f", 5);
  d.rect(9, 9, 206, 53, "url(#metal)", 3);
  for (const y of [20, 37]) d.rect(42, y, 141, 10, "#526468", 1);
  d.hole(23, 35); d.hole(202, 35);
  d.rect(13, 82, 180, 42, "#8c9c9b", 4);
  d.rect(16, 85, 174, 35, "url(#metal)", 3);
  d.hole(101, 102);
  d.text(112, 77, "ELETROÍMÃ · CONTRAPLACA", 6, "#afc0b7", "middle");
  for (const [i, x, color, name] of [[0, 197, "#c35e4d", "+V"], [1, 215, "#344e5c", "−"]]) {
    d.line(x, 63, x, 131, color, 2.5);
    d.pin(i, i === 0 ? "+V" : "− / 0V", x, 131, "post");
    d.text(x, 121, name, 5, "#d3dfd5", "middle");
  }
  d.register("lock-electromagnetic", "Trava eletromagnética", "Eletroímã · 2 fios · retém energizada", "Atuadores", 202, "Y");
  models["lock-electromagnetic"].keywords = ["trava eletronica", "fechadura", "eletromagnetica", "eletroima", "maglock", "porta"];
  models["lock-electromagnetic"].legacy = true;
  parts["lock-electromagnetic"].pinDirections = [[0, 1], [0, 1]];
  parts["lock-electromagnetic"].documentation = {
    variant: "Trava eletromagnética de dois fios e contraplaca · representação genérica",
    notes: [
      "Nesta trava, o eletroímã retém a contraplaca enquanto recebe alimentação; a retenção é liberada quando a alimentação é removida. É diferente da trava solenoide que recolhe o trinco ao energizar.",
      "Os fios +V e − / 0V são alimentação da carga, não sinais lógicos. A contraplaca não tem terminal elétrico. Use acionamento, tensão e proteção compatíveis com o modelo real.",
      "O desenho mostra o conjunto com a contraplaca ao lado para planejamento. Medidas e disposição são ilustrativas; o editor não simula força de retenção ou controle de acesso.",
    ],
    sources: [{ title: "SECO-LARM · eletroímã e contraplaca, alimentação de dois fios", url: "https://www.seco-larm.com/product/e-941sa-80q/" }],
  };
}
