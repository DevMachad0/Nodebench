{
  // Transducer installed on a tee; the pipe connections are mechanical only.
  const d = new BoardDrawing(280, 190);
  d.rect(5, 132, 270, 39, "#5c747c", 8);
  d.rect(6, 133, 268, 33, "url(#metal)", 7);
  d.rect(9, 143, 262, 15, "#9fb4ba", 3);
  for (const x of [12, 248]) {
    d.rect(x, 128, 20, 47, "#6a848b", 3);
    d.rect(x + 2, 130, 16, 43, "url(#metal)", 2);
  }
  d.rect(127, 109, 29, 43, "url(#metal)", 2);
  for (let y = 109; y < 129; y += 3) d.line(128, y, 155, y, "#738382", 0.7);
  d.elements.push(
    '<path d="M118 95L127 84H156L165 95V108L156 119H127L118 108Z" fill="url(#metal)" stroke="#7b8c8a"/>',
  );
  d.rect(121, 53, 40, 40, "url(#metal)", 7);
  d.rect(123, 41, 36, 20, "#242c30", 4);
  d.rect(123, 30, 36, 17, "#11191c", 2);
  d.text(141, 71, "PRESSURE", 4, "#566764", "middle");
  d.text(141, 80, "0–1.2 MPa", 4, "#566764", "middle");
  const leads = [
    { name: "VCC / 5V", label: "VCC", color: "#dd5a54", x: 127 },
    { name: "OUT", label: "OUT", color: "#e9c451", x: 141 },
    { name: "GND", label: "GND", color: "#78858b", x: 155 },
  ];
  leads.forEach(({ name, label, color, x }, index) => {
    d.line(x, 33, x, 9, color, 3);
    d.pin(index, name, x, 9, "post");
    d.text(x, 4, label, 2.8, "#c1d4d6", "middle");
  });
  d.text(140, 184, "TUBULAÇÃO · SENSOR G1/4", 5, "#91a5aa", "middle");
  d.register(
    "pressure-pipe",
    "Pressão na tubulação",
    "HK1100C · G1/4 · 0–1,2 MPa",
    "Sensores",
    260,
    "S",
  );
  parts["pressure-pipe"].documentation = {
    variant:
      "Transdutor analógico HK1100C G1/4, 0–1,2 MPa, representado em um tê de tubulação",
    notes: [
      "Três terminais elétricos: VCC 5 V, OUT e GND. Nesta variante os condutores são vermelho, amarelo e preto, respectivamente.",
      "OUT varia aproximadamente de 0,5 a 4,5 V no intervalo 0–1,2 MPa (0–12 bar). A leitura em ADC de 3,3 V exige adaptação de nível apropriada.",
      "A tubulação e a rosca são conexões mecânicas. Os fios são ligados apenas aos três terminais do cabo. As dimensões da tubulação no desenho são ilustrativas.",
      "Confira a faixa gravada no transdutor real, o material da tubulação e a compatibilidade com o fluido. A montagem no editor documenta o circuito e a posição do sensor.",
    ],
    sources: [
      {
        title: "TinyTronics · HK1100C 1,2 MPa, especificações e fios",
        url: "https://www.tinytronics.nl/en/sensors/liquid/hk1100c-water-pressure-sensor-0-12bar-g1-4",
      },
      {
        title: "Hestore · transdutor G1/4 1,2 MPa, ficha técnica",
        url: "https://www.hestore.hu/prod_getfile.php?id=20698",
      },
    ],
  };
}
