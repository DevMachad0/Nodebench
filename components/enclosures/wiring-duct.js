{
  registerMechanicalPart(
    "wiring-duct",
    "Canaleta para fios",
    "200 mm · seção 25 × 25 mm · aberta",
    "duct",
    { width: 200, height: 25, depth: 25 },
    "CD",
  );
  parts["wiring-duct"].documentation = {
    variant:
      "Canaleta recortada aberta, seção de referência 25 × 25 mm e comprimento inicial de 200 mm",
    notes: [
      "A canaleta organiza cabos pelo canal central. Os recortes laterais permitem a entrada e a saída de condutores. A vista superior está sem tampa para expor o percurso dos fios.",
      "A canaleta é uma peça mecânica sem terminais elétricos. A passagem conjunta de fios não cria continuidade entre eles.",
      "O trilho DIN é a peça de fixação dos disjuntores e contatores. A canaleta é a peça destinada ao encaminhamento dos cabos. O desenho não calcula capacidade de ocupação ou separação elétrica.",
    ],
    sources: [
      {
        title: "HellermannTyton · canaleta recortada HTWD-HF 25 × 25",
        url: "https://www.hellermanntyton.us/products/wiring-duct/htwd-hf-25x25/183-22525",
      },
    ],
  };
}
