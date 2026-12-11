{
  registerMechanicalPart(
    "rail-din",
    "Trilho DIN TS35",
    "200 mm · perfil 35 × 7,5 mm",
    "rail",
    { width: 200, height: 35, depth: 7.5 },
    "TR",
  );
  parts["rail-din"].documentation = {
    variant:
      "Trilho de montagem perfurado TS35 × 7,5, comprimento inicial de 200 mm",
    notes: [
      "A largura do perfil é de 35 mm e a altura do perfil é de 7,5 mm. No desenho superior, o comprimento corre na horizontal e a faixa do trilho mede 35 mm.",
      "O trilho sustenta disjuntores, contatores, fontes e bornes que possuam encaixe DIN compatível. Ele não representa uma canaleta para fios.",
      "Os rasgos oblongos de fixação medem 15 × 6,2 mm com repetição de 25 mm. São furos mecânicos e não recebem conexões elétricas no editor.",
    ],
    sources: [
      {
        title: "Phoenix Contact · NS 35/7,5 perfurado, dimensões do perfil",
        url: "https://www.phoenixcontact.com/en-us/products/din-rail-ns-35-75-perf-1208131",
      },
    ],
  };
}
