{
  const d = new BoardDrawing(92, 246);
  d.rect(24, 3, 44, 153, "#152124", 4);
  d.rect(35, 148, 22, 48, "#152124", 2);
  d.rect(4, 189, 84, 38, "#152124", 4);
  d.hole(14, 199); d.hole(78, 199);
  for (const [y, base, face, light] of [
    [30, "#66342c", "#cf4437", "#f49b76"],
    [80, "#71682b", "#dbc24f", "#f4e5a0"],
    [130, "#2e6642", "#5bc16e", "#b4e6a8"],
  ]) {
    d.circle(46, y + 3, 20, "#102023");
    d.circle(46, y, 19, base);
    d.circle(46, y - 1, 16, face);
    d.circle(41, y - 7, 7, light);
    d.line(34, y + 10, 57, y + 10, base, 1);
  }
  for (const x of [33, 46, 59]) d.smd(x, 209, "221", true, "#64766c");
  const names = ["GND", "R", "Y", "G"];
  names.forEach((name, i) => {
    const x = 17 + i * 20;
    d.text(x, 224, name, 5, "#e5eadb", "middle");
    d.rect(x - 1, 226, 2, 14, "url(#metal)");
    d.pin(i, name, x, 237, "post");
  });
  d.register("led-traffic-light", "Módulo LED semáforo", "3 LEDs de 8 mm · vermelho, amarelo e verde", "Módulos e alimentação", 86, "HL");
  models["led-traffic-light"].keywords = ["led", "3 leds", "semaforo", "sinaleiro", "traffic light", "8mm", "vermelho", "amarelo", "verde"];
  parts["led-traffic-light"].pinDirections = names.map(() => [0, 1]);
  parts["led-traffic-light"].documentation = {
    variant: "Semáforo de três LEDs de 8 mm, resistores na placa e comum GND · conector GND/R/Y/G",
    notes: [
      "Os LEDs ficam em coluna: vermelho acima, amarelo ao centro e verde abaixo, como no módulo da referência visual.",
      "GND é o retorno comum. R controla o vermelho, Y o amarelo e G o verde. Cada cor tem controle independente; G não é um segundo terra.",
      "A variante inclui resistores limitadores na placa. Os terminais de cor são cargas LED, não conexões diretas entre GPIO e GND. Confira tensão e corrente da sua variante.",
      "As cores identificam os LEDs no desenho; o editor não simula a sequência nem acende as luzes pelo programa do Arduino.",
    ],
    sources: [{ title: "BerryBase · semáforo de três LEDs de 8 mm e conector de quatro pinos", url: "https://www.berrybase.ch/en/product-datasheet/019234a4e0fd70e09ff75ea1eae9b9e9/create" }],
  };
}
