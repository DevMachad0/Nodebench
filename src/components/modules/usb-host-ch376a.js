{
  const d = new BoardDrawing(154, 236);
  d.board('#225b73');
  d.hole(10, 14); d.hole(144, 14);
  d.hole(10, 177); d.hole(144, 177);
  // USB-A female socket, viewed from above with its opening at the upper edge.
  d.usb(39, 4, 76, 74);
  d.rect(43, 6, 68, 15, '#39454a', 1);
  d.rect(48, 12, 58, 6, '#e2dfc9', 1);
  for (let i = 0; i < 4; i++) d.rect(57 + i * 11, 12, 4, 6, '#c7ab65');
  d.rect(52, 33, 13, 9, '#66787e', 1);
  d.rect(88, 33, 13, 9, '#66787e', 1);
  d.line(44, 72, 110, 72, '#738990', 1);
  d.text(77, 88, 'USB HOST', 7, '#e4eeea', 'middle');
  d.chip(47, 112, 78, 35, 'CH376');
  d.crystal(69, 158, 39, 10, '12.000');
  for (const [x, y] of [[36, 103], [133, 107], [133, 155], [40, 159]]) d.smd(x, y);
  d.circle(131, 90, 3, '#a6c86e');
  d.text(77, 181, 'CH376A', 8, '#e4eeea', 'middle');
  // Logical header numbering follows the referenced CH376S module schematic.
  const names = ['D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0',
    'A0', 'RD#', 'WR#', 'RST', 'INT#', 'CS#', 'GND', 'VCC', 'RXD', 'TXD', 'GND'];
  names.slice(0, 16).forEach((name, i) => {
    const x = 14 + (i % 8) * 18, y = i < 8 ? 200 : 225;
    d.rect(x - 7, y - 7, 14, 14, '#18262a', 1);
    d.text(x, y - 10, name, 5.2, '#e4eeea', 'middle');
    d.pin(i, name, x, y, 'post');
  });
  names.slice(16).forEach((name, i) => {
    const y = 106 + i * 24;
    d.pin(16 + i, name, 12, y, 'post');
    d.text(19, y + 2, name, 5.5);
  });
  d.register('usb-host-ch376a', 'Módulo USB Host CH376A', 'USB-A fêmea · UART e paralelo · CH376', 'Módulos e alimentação', 154, 'USB');
  models['usb-host-ch376a'].keywords = ['usb', 'host', 'ch376', 'ch376a', 'ch376s', 'serial', 'uart', 'paralelo', 'pendrive', 'pen drive', 'arduino', 'esp32'];
  parts['usb-host-ch376a'].pinDirections = names.map((_, i) => i >= 16 ? [-1, 0] : [0, 1]);
  parts['usb-host-ch376a'].connections = [[14, 18]];
  parts['usb-host-ch376a'].documentation = {
    variant: 'CH376A comercial / controlador CH376 · headers paralelo de 16 vias e UART de 3 vias',
    notes: [
      'Representação ilustrativa com terminais lógicos conforme o módulo CH376S da referência. A posição física e os jumpers variam entre placas: confira a serigrafia do seu módulo.',
      'D0–D7 são o barramento paralelo; A0 seleciona dados/comando; RD#, WR#, CS# e INT# são sinais ativos em nível baixo. RST é o reset. Os sinais paralelos permanecem isolados entre si.',
      'Para UART, TXD do módulo liga ao RX do controlador e RXD ao TX. Os dois GND são comuns. Selecione a interface nos jumpers da placa antes de usar.',
      'VCC alimenta a placa. Verifique a alimentação exigida pela variante, a alimentação USB de 5 V e a compatibilidade dos níveis lógicos com o Arduino ou ESP utilizado.',
      'A porta USB-A é representada visualmente; seus contatos internos não são terminais de ligação do editor. O editor não acessa dispositivos USB nem simula leitura de arquivos.',
    ],
    sources: [
      { title: 'DinoBoards · esquema com terminais do módulo CH376S', url: 'https://www.dinoboards.com.au/assets/usb-for-rc/schematic.pdf' },
      { title: 'WCH · datasheet CH376, interfaces e sinais', url: 'https://akizukidenshi.com/goodsaffix/CH376.pdf' },
    ],
  };
}
