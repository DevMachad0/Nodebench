{
  registerMechanicalPart(
    "enclosure-medium",
    "Caixa de montagem",
    "235 × 185 × 82 mm · sem tampa",
    "enclosure",
    { width: 235, height: 185, depth: 82 },
    "BX",
  );
  parts["enclosure-medium"].documentation = {
    variant:
      "Caixa genérica de montagem, vista superior aberta, 235 × 185 × 82 mm",
    notes: [
      "As medidas externas são 235 × 185 × 82 mm. A reserva interna de 12 mm por lado resulta em uma área útil inicial de 211 × 161 mm.",
      "Trilhos, canaletas e equipamentos devem caber na área útil em sua proporção física. A profundidade serve para conferência da montagem física, incluindo conectores, cabos e tampa.",
      "Modelo genérico com desenho autoral. Consulte a caixa física antes de definir furos, fixação ou requisitos de proteção ambiental.",
    ],
    sources: [
      {
        title: "Hammond · caixas plásticas industriais e placas de montagem",
        url: "https://www.hammfg.com/electronics/small-case/plastic/1554",
      },
    ],
  };
}
