{
  const d = new BoardDrawing(174, 242);
  // Front/top view: raised rear housing, optical window below, connector above.
  d.rect(23, 34, 128, 126, '#101419', 3);
  d.rect(27, 38, 120, 117, '#1c2126', 2);
  d.rect(33, 46, 108, 65, '#090d12', 2);
  d.line(34, 48, 140, 48, '#4b5157', 2);
  d.line(34, 51, 140, 51, '#232a30', 2);
  d.rect(36, 102, 102, 13, '#12181e', 1);
  d.line(36, 115, 138, 115, '#4c5357', 1);
  d.rect(7, 116, 160, 123, '#090e12', 5);
  d.rect(12, 121, 150, 112, '#242a2d', 3);
  d.rect(19, 133, 136, 91, '#070c10', 2);
  d.rect(26, 140, 122, 75, '#596760', 1);
  d.rect(30, 144, 114, 67, '#829184', 1);
  d.rect(31, 145, 112, 22, '#a2ad96', 1);
  d.rect(31, 179, 112, 31, '#718578', 1);
  d.elements.push('<path d="M31 145 H143 V156 L31 185 Z" fill="#d0d5ba" opacity="0.16"/>');
  d.line(27, 140, 147, 140, '#c2c6ab', 1);
  d.line(26, 141, 26, 214, '#b1baa5', 1);
  d.rect(27, 217, 120, 7, '#10171b', 1);
  d.line(15, 125, 15, 229, '#4a5051', 1);
  d.line(159, 125, 159, 229, '#353e42', 1);
  d.text(87, 130, 'OPTICAL FINGERPRINT', 5, '#9aa7a4', 'middle');
  d.text(87, 233, 'FPM10A', 6, '#9aa7a4', 'middle');
  // Short harness hidden behind the housing, terminating at its upper edge.
  d.rect(51, 27, 72, 12, '#151c20', 2);
  for (let i = 0; i < 6; i++) d.line(57 + i * 12, 21, 57 + i * 12, 35, '#343b3b', 2.4);
  d.rect(24, 3, 126, 22, '#dcded0', 2);
  d.rect(28, 6, 118, 15, '#aeb5a9', 1);
  const names = ['NC1', 'NC2', 'VCC', 'TXD', 'RXD', 'GND'];
  names.forEach((name, i) => {
    const x = 37 + i * 20;
    d.rect(x - 4, 6, 8, 12, '#748078', 1);
    d.pin(i, name, x, 10, 'post');
    d.text(x, 30, name, 4.7, '#c6d7ca', 'middle');
  });
  d.register('fingerprint-fpm10a', 'Módulo biométrico FPM10A', 'Leitor óptico · UART TTL · conector de 6 vias', 'Módulos e alimentação', 154, 'BIO');
  models['fingerprint-fpm10a'].keywords = ['biometria', 'biometrico', 'digital', 'impressao digital', 'leitor de digital', 'fingerprint', 'fpm10a', 'fpm-10a', 'uart', 'arduino', 'esp32'];
  parts['fingerprint-fpm10a'].pinDirections = names.map(() => [0, -1]);
  parts['fingerprint-fpm10a'].documentation = {
    variant: 'FPM10A/DY50 óptico com chicote de seis vias · variante NC, NC, VCC, TXD, RXD, GND',
    notes: [
      'Conector representado: NC1, NC2, VCC, TXD, RXD e GND, conforme a variante de seis vias da referência. NC1 e NC2 devem ficar sem conexão.',
      'TXD envia os dados do leitor e liga ao RX do controlador; RXD recebe do TX do controlador. VCC e GND são alimentação. Confira a tensão e os níveis lógicos da sua variante.',
      'Há FPM10A com outro conector, outra ordem de pinos e alimentação diferente. A função vem da pinagem da placa, não da cor do chicote. O desenho mostra a janela óptica de frente e o conector na parte superior.',
      'O editor representa a instalação do módulo. Não captura, cadastra ou armazena impressões digitais e não realiza autenticação biométrica.',
    ],
    sources: [
      { title: 'Art of Circuits · FPM10A/DY50, pinagem de seis vias', url: 'https://artofcircuits.com/product/fpm10a' },
      { title: 'FPM10A · guia de integração UART com Arduino', url: 'https://ja-bots.com/wp-content/uploads/2022/03/FPM10A-Guia-Arduino.pdf' },
    ],
  };
}
