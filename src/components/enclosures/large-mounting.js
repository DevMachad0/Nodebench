{
  const variants = [
    ['enclosure-large', 'Caixa grande', 'enclosure', 400, 500, 200, 'BX'],
    ['enclosure-xl', 'Painel grande', 'enclosure', 600, 800, 250, 'BX'],
    ['enclosure-industrial', 'Painel industrial', 'enclosure', 800, 1000, 300, 'BX'],
    ['enclosure-cabinet', 'Gabinete de comando', 'enclosure', 1000, 1200, 300, 'BX'],
    ['rail-din-500', 'Trilho DIN TS35 500 mm', 'rail', 500, 35, 7.5, 'TR'],
    ['rail-din-1000', 'Trilho DIN TS35 1000 mm', 'rail', 1000, 35, 7.5, 'TR'],
    ['wiring-duct-50', 'Canaleta 50 × 50 mm', 'duct', 500, 50, 50, 'CD'],
    ['wiring-duct-80', 'Canaleta 80 × 80 mm', 'duct', 1000, 80, 80, 'CD'],
  ];
  for (const [key, name, kind, width, height, depth, prefix] of variants) {
    const dimensions = { width, height, depth };
    const detail = kind === 'enclosure'
      ? `${width} × ${height} × ${depth} mm · sem tampa`
      : kind === 'rail'
        ? `${width} mm · perfil 35 × 7,5 mm`
        : `${width} mm · seção ${height} × ${depth} mm · aberta`;
    registerMechanicalPart(key, name, detail, kind, dimensions, prefix);
    models[key].keywords.push('grande', 'maior', String(width), String(height));
    parts[key].documentation = {
      variant: `${name} · modelo genérico · ${detail}`,
      notes: kind === 'enclosure' ? [
        `Dimensões externas: ${width} × ${height} × ${depth} mm. Área útil inicial: ${width - 24} × ${height - 24} mm, com reserva de 12 mm por lado.`,
        'Largura, altura e profundidade podem ser ajustadas em Montagem e medidas. Trilhos, canaletas e equipamentos usam suas proporções físicas dentro da caixa.',
        'Modelo genérico aberto, sem declaração de grau IP. Confira as medidas, fixação, ventilação e folgas do gabinete físico.',
      ] : kind === 'rail' ? [
        `Trilho de montagem TS35 com comprimento inicial de ${width} mm e perfil de 35 × 7,5 mm. O comprimento pode ser ajustado em Montagem e medidas.`,
        'Sustenta equipamentos compatíveis com encaixe DIN. Os componentes atribuídos acompanham o deslocamento do trilho.',
      ] : [
        `Canaleta aberta com comprimento inicial de ${width} mm e seção de ${height} × ${depth} mm. As medidas podem ser ajustadas em Montagem e medidas.`,
        'Organiza o percurso dos fios; não possui terminais elétricos. A passagem conjunta de condutores não cria continuidade entre eles.',
      ],
      sources: parts[kind === 'enclosure' ? 'enclosure-panel' : kind === 'rail' ? 'rail-din' : 'wiring-duct'].documentation.sources,
    };
  }
}
