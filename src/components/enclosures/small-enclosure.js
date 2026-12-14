{
  registerMechanicalPart(
    "enclosure-small",
    "Caixa eletrônica compacta",
    "140 × 100 × 80 mm · sem tampa",
    "enclosure",
    { width: 140, height: 100, depth: 80 },
    "BX",
  );
  parts["enclosure-small"].documentation = {
    variant:
      "Caixa genérica de projeto, vista superior aberta, 140 × 100 × 80 mm",
    notes: [
      "A largura, a altura e a profundidade são medidas externas em milímetros. A faixa interna de 12 mm reserva espaço para parede, vedação e torres da tampa.",
      "As peças dentro da caixa usam proporção física. A área útil do modelo inicial é de 116 × 76 mm. A profundidade é uma referência para conferência da montagem física.",
      "Desenho autoral de uma caixa genérica. A referência de fabricante ilustra a construção de caixas para eletrônica, sem atribuir certificação IP ou um código comercial a este modelo.",
    ],
    sources: [
      {
        title: "Hammond · caixas plásticas industriais e construção interna",
        url: "https://www.hammfg.com/electronics/small-case/plastic/1554",
      },
    ],
  };
}
