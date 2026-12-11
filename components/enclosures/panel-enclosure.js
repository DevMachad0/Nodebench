{
  registerMechanicalPart(
    "enclosure-panel",
    "Caixa para painel",
    "300 × 250 × 150 mm · sem tampa",
    "enclosure",
    { width: 300, height: 250, depth: 150 },
    "BX",
  );
  parts["enclosure-panel"].documentation = {
    variant:
      "Caixa genérica para painel de comando, vista superior aberta, 300 × 250 × 150 mm",
    notes: [
      "Dimensões externas de 300 × 250 × 150 mm, com uma área útil inicial de 276 × 226 mm. A margem de 12 mm é uma reserva do modelo para a construção periférica.",
      "Use trilhos DIN para fixação de equipamentos compatíveis e canaletas para o percurso dos fios. Canaleta e trilho têm funções mecânicas distintas.",
      "A caixa é genérica e possui desenho autoral. A profundidade, a dissipação e a montagem física precisam ser conferidas com o gabinete e os equipamentos escolhidos.",
    ],
    sources: [
      {
        title: "Hammond · construção de caixas industriais para eletrônica",
        url: "https://www.hammfg.com/electronics/small-case/industrial",
      },
    ],
  };
}
