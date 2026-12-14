{
  const d = new BoardDrawing(100, 90);
  for (const x of [28, 72]) d.rect(x - 1.5, 53, 3, 29, "url(#metal)", 1);
  d.rect(5, 5, 90, 55, "#276b51", 4);
  d.rect(8, 7, 84, 47, "#499a70", 2);
  for (let i = 0; i < 2; i++) {
    const x = 28 + i * 44;
    d.rect(x - 17, 10, 34, 40, "#58a77c", 2);
    d.rect(x - 12, 37, 24, 13, "#1d4738", 1);
    d.pin(i, String(i + 1) + " / borne", x, 23, "terminal");
    d.pin(i + 2, String(i + 1) + " / PCB", x, 82, "post");
    d.text(x, 56, String(i + 1), 4.5, "#dce9df", "middle");
  }
  d.register(
    "terminal-pcb-2p",
    "Borne PCB 2 polos",
    "2 vias isoladas · parafuso / pino",
    "Bornes e barramentos",
    90,
    "X",
  );
  parts["terminal-pcb-2p"].connections = [
    [0, 2],
    [1, 3],
  ];
  parts["terminal-pcb-2p"].documentation = {
    variant:
      "Borne de parafuso para PCB, 2 polos, referência funcional MKDS 1,5/2-5,08",
    notes: [
      "Cada borne de parafuso se liga ao seu próprio pino de solda. Borne 1 e PCB 1 são o mesmo potencial; borne 2 e PCB 2 são outro potencial separado.",
      "Os dois polos não têm ponte interna entre si. Os quatro pontos expostos aceitam fios no editor.",
      "Use os terminais para representar a ligação entre uma placa, fonte, contatora, disjuntor ou barramento. Corrente, tensão e bitola dependem do borne físico.",
    ],
    sources: [
      {
        title:
          "Phoenix Contact · MKDS 1,5/2-5,08, dois potenciais e um pino por potencial",
        url: "https://www.phoenixcontact.com/en-us/products/printed-circuit-board-terminal-mkds-15-2-508-bk-1718760",
      },
    ],
  };
}
