{
  const d = new BoardDrawing(264, 144);
  d.board('#27758b');
  for (const [x, y] of [[9, 10], [9, 134], [254, 10], [254, 134]]) d.hole(x, y);
  // RJ45 socket with integral magnetics, opening towards the left.
  d.rect(4, 30, 90, 86, '#62767b', 3);
  d.rect(6, 28, 85, 84, 'url(#metal)', 2);
  d.rect(10, 32, 76, 76, '#d3d8ce', 1);
  d.rect(5, 41, 18, 58, '#33464b', 1);
  d.rect(5, 48, 10, 44, '#121c23', 1);
  for (let i = 0; i < 8; i++) d.line(8, 51 + i * 5, 15, 51 + i * 5, '#c9b875', 1.5);
  d.rect(9, 31, 12, 7, '#9ebd6a', 1);
  d.rect(9, 102, 12, 7, '#d8b76d', 1);
  d.text(55, 59, 'HANRUN', 9, '#405054', 'middle');
  d.text(55, 75, 'HR911105A', 6, '#405054', 'middle');
  d.text(55, 95, 'RJ45', 6, '#405054', 'middle');
  d.chip(117, 46, 66, 41, 'ENC28J60');
  d.crystal(132, 105, 38, 11, '25.000');
  for (const [x, y] of [[108, 26], [135, 26], [161, 26], [189, 30], [193, 102], [108, 119]]) d.smd(x, y);
  d.text(153, 133, 'ETHERNET · SPI', 6, '#d8efe6', 'middle');
  const names = ['CLKOUT', 'INT#', 'WOL', 'SO / MISO', 'SI / MOSI', 'SCK', 'CS#', 'RST#', 'VCC', 'GND'];
  names.forEach((name, i) => {
    const x = i % 2 ? 250 : 222, y = 27 + Math.floor(i / 2) * 23;
    d.rect(x - 8, y - 8, 16, 16, '#1c2e35', 1);
    d.pin(i, name, x, y, 'post');
    const label = ['CLK', 'INT', 'WOL', 'SO', 'SI', 'SCK', 'CS', 'RST', 'VCC', 'GND'][i];
    d.text(x, y - 9, label, 4.8, '#e0efea', 'middle');
  });
  d.register('ethernet-enc28j60', 'Módulo Ethernet RJ45', 'ENC28J60 · SPI · header de 10 pinos', 'Módulos e alimentação', 240, 'ETH');
  models['ethernet-enc28j60'].keywords = ['ethernet', 'rj45', 'rj-45', 'rede', 'lan', 'enc28j60', 'internet', 'spi', 'arduino', 'esp32'];
  parts['ethernet-enc28j60'].pinDirections = names.map(() => [1, 0]);
  parts['ethernet-enc28j60'].documentation = {
    variant: 'Mini módulo ENC28J60 com RJ45 e header 2 × 5 · CLK/INT, WOL/SO, SI/SCK, CS/RST, VCC/GND',
    notes: [
      'Interface SPI: SI recebe MOSI, SO envia para MISO, SCK recebe o clock e CS# seleciona o módulo. INT# é a interrupção; RST# é o reset. CLKOUT é uma saída de clock, diferente de SCK.',
      'O desenho segue a variante de dez pinos da referência. A ordem do header e a alimentação variam entre placas; confira a serigrafia e o regulador da sua unidade antes de ligar VCC.',
      'O conector RJ45 é representado visualmente; os contatos internos de rede não são pinos de ligação ao microcontrolador no editor.',
      'O editor representa a montagem e a pinagem. Não transmite pacotes, não cria uma conexão de rede e não executa bibliotecas Ethernet.',
    ],
    sources: [
      { title: 'Electrodragon · módulo ENC28J60, variantes e pinagem', url: 'https://w2.electrodragon.com/Board-dat/NWI/NWI1048-dat/NWI1048-dat.md' },
    ],
  };
}
