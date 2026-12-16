// Envelopes de montagem em milímetros, no eixo horizontal/vertical do desenho.
// depth é a projeção para fora da placa de montagem. Não inclui a folga dos fios.
// approximate identifica variantes genéricas, cabos ilustrativos e medidas ainda
// dependentes da peça física. O usuário pode corrigir as medidas por instância.
// A imagem deve ser contida no envelope sem esticar seus eixos ou seus pinos.
const componentDimensions = {
  "ethernet-enc28j60": {
    width: 55, height: 30, depth: 18, approximate: true,
    note: "Mini módulo Ethernet ENC28J60 genérico com RJ45 e header 2 × 5. Confira as medidas da placa física.", sources: [],
  },
  "project-label": { width: 90, height: 25, depth: 0, approximate: true },
  "usb-host-ch376a": {
    width: 28, height: 42.91, depth: 16, approximate: true,
    note: "Envelope ilustrativo da placa USB Host CH376A com conector USB-A e headers. Confira as medidas da variante física.", sources: [],
  },
  "keypad-4x4": {
    width: 70, height: 78.27, depth: 10, approximate: true,
    note: "Teclado rígido genérico 4×4, incluindo a placa do conector inferior. Confira as medidas da variante física.", sources: [],
  },
  "keypad-3x4": {
    width: 54, height: 75.48, depth: 10, approximate: true,
    note: "Teclado rígido genérico de três colunas e quatro linhas, incluindo o conector inferior.", sources: [],
  },
  "fingerprint-fpm10a": {
    width: 38, height: 52.85, depth: 22, approximate: true,
    note: "Envelope ilustrativo do leitor FPM10A em vista frontal/superior, incluindo o conector superior. Confira as medidas da variante física.", sources: [],
  },
  "led-traffic-light": {
    width: 21, height: 56.15, depth: 11, approximate: true,
    note: "Semáforo de LEDs de 8 mm, com base de quatro pinos. Envelope aproximado, incluindo o header desenhado.", sources: [],
  },
  "buzzer-active-module": {
    width: 20, height: 22.08, depth: 13, approximate: true,
    note: "Buzzer ativo genérico com driver e conector de três pinos, incluindo o corpo do emissor sonoro.", sources: [],
  },
  "microphone-ky038": {
    width: 20, height: 30.42, depth: 12, approximate: true,
    note: "KY-038 com cápsula de microfone, trimpot e quatro pinos. Medidas variam entre revisões da placa.", sources: [],
  },
  "camera-spi-ir": {
    width: 60, height: 48.72, depth: 25, approximate: true,
    note: "Envelope ilustrativo do conjunto de câmera SPI NoIR e iluminador externo. Não é a medida da câmera ArduCAM isolada.", sources: [],
  },
  "bluetooth-hc05": {
    width: 16.5, height: 39.15, depth: 8, approximate: true,
    note: "HC-05 com placa adaptadora e header de seis pinos abreviado. O envelope inclui o conector desenhado e varia entre placas.",
    sources: [{ title: "UTCN · módulo HC-05 com placa adaptadora", url: "https://users.utcluj.ro/~rdanescu/pmp-lab8-Bluetooth-EN.pdf" }],
  },
  "door-magnetic-contact": {
    width: 54, height: 42.6, depth: 9, approximate: true,
    note: "Conjunto ilustrativo do sensor magnético de duas cápsulas, ímã e dois fios abreviados, como na referência visual.", sources: [],
  },
  "door-magnetic-digital": {
    width: 50, height: 25.6, depth: 9, approximate: true,
    note: "Conjunto reed e ímã com fios abreviados. Envelope ilustrativo do conjunto desenhado, não de uma única cápsula.", sources: [],
  },
  "door-magnetic-analog": {
    width: 42, height: 24.15, depth: 12, approximate: true,
    note: "Conjunto Hall e ímã genérico para porta, mostrado lado a lado. Confira a montagem física.", sources: [],
  },
  "magnetic-analog": {
    width: 22, height: 30.38, depth: 10, approximate: true,
    note: "Módulo Hall analógico genérico de três pinos. Envelope de referência, incluindo header.", sources: [],
  },
  "magnetic-digital": {
    width: 22, height: 30.38, depth: 12, approximate: true,
    note: "Módulo Hall digital genérico de três pinos e comparador. Envelope de referência, incluindo header.", sources: [],
  },
  "infrared-analog": {
    width: 25, height: 34.52, depth: 10, approximate: true,
    note: "Módulo infravermelho reflexivo analógico genérico. Confira as medidas da placa e dos conectores reais.", sources: [],
  },
  "infrared-digital": {
    width: 25, height: 34.52, depth: 12, approximate: true,
    note: "Módulo infravermelho reflexivo digital genérico, incluindo o comparador e o conector.", sources: [],
  },
  "lock-solenoid": {
    width: 54, height: 37.8, depth: 28, approximate: true,
    note: "Trava solenoide genérica com suporte, trinco e fios abreviados. Confira o envelope e o curso do modelo real.", sources: [],
  },
  "lock-electromagnetic": {
    width: 80, height: 50, depth: 20, approximate: true,
    note: "Envelope ilustrativo do eletroímã e da contraplaca mostrados lado a lado, com fios abreviados.", sources: [],
  },
  "lcd-16x2-i2c": {
    width: 80, height: 36.25, depth: 16, approximate: true,
    note: "LCD1602 genérico com backpack I2C. O adaptador e seus conectores alteram a profundidade do conjunto.", sources: [],
  },
  "lcd-20x4-i2c": {
    width: 98, height: 60.2, depth: 16, approximate: true,
    note: "LCD2004 genérico com backpack I2C. Confira o envelope do display e do adaptador reais.", sources: [],
  },
  "lcd-128x64-st7920": {
    width: 93, height: 70, depth: 13, approximate: false,
    note: "Envelope do QC12864B com controlador ST7920, conforme a ficha da variante de 20 pinos.",
    sources: [{ title: "QC12864B · dimensões do módulo", url: "https://www.mikrocontroller.net/attachment/253462/Brauchbar_QC12864B.pdf" }],
  },
  "oled-128x64-i2c": {
    width: 27, height: 27, depth: 8, approximate: true,
    note: "OLED SSD1306 de 0,96 polegada com conector I2C de quatro pinos. Medidas variam entre fabricantes.", sources: [],
  },
  "input-phase": {
    width: 18, height: 13, depth: 1, approximate: true,
    note: "Marcador de fase externa. As medidas definem apenas o tamanho visual do símbolo na montagem.", sources: [],
  },
  "input-neutral": {
    width: 18, height: 13, depth: 1, approximate: true,
    note: "Marcador de neutro externo. As medidas definem apenas o tamanho visual do símbolo na montagem.", sources: [],
  },
  "input-dc": {
    width: 24, height: 16, depth: 1, approximate: true,
    note: "Marcador de entrada DC externa, com polos separados. As medidas definem apenas o tamanho visual do símbolo na montagem.", sources: [],
  },
  uno: {
    width: 68.6,
    height: 53.4,
    depth: 24,
    approximate: false,
    depthApproximate: true,
    note: "Contorno nominal da placa UNO R3. Altura de montagem estimada, sem espaçadores ou plugues externos.",
    sources: [
      {
        title: "Arduino · UNO R3, dimensões da placa",
        url: "https://store.arduino.cc/products/arduino-uno-rev3",
      },
    ],
  },
  mega: {
    width: 101.52,
    height: 53.3,
    depth: 24,
    approximate: false,
    depthApproximate: true,
    note: "Contorno nominal Mega 2560 R3. Altura de montagem estimada, sem espaçadores ou plugues externos.",
    sources: [
      {
        title: "Arduino · Mega 2560 R3, dimensões da placa",
        url: "https://store.arduino.cc/products/arduino-mega-2560-rev3",
      },
    ],
  },
  "mega-wifi": {
    width: 101.86,
    height: 53.361,
    depth: 18,
    approximate: true,
    note: "Formato de referência MEGA+WiFi. Revisões RobotDyn e clones variam. Confira o contorno e os conectores da placa física.",
    sources: [
      {
        title: "MEGA+WiFi · manual com dimensões de referência",
        url: "https://futuranet.it/wp-content/uploads/2023/09/ESP8266-Manual.pdf",
      },
    ],
  },
  esp: {
    width: 27.9,
    height: 54.4,
    depth: 14,
    approximate: false,
    depthApproximate: true,
    note: "ESP32-DevKitC V4 com a projeção da antena, orientado verticalmente. Altura estimada dos headers, sem espaçadores.",
    sources: [
      {
        title: "Espressif · ESP32-DevKitC V4, desenho dimensional",
        url: "https://docs.espressif.com/projects/esp-idf/en/v5.0/esp32/hw-reference/esp32/get-started-devkitc.html",
      },
    ],
  },
  hc: {
    width: 45,
    height: 20,
    depth: 15,
    approximate: true,
    note: "HC-SR04 de referência. Projeção dos headers e diferenças de placa requerem conferência.",
    sources: [
      {
        title: "HC-SR04 · dimensões nominais",
        url: "https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf",
      },
    ],
  },
  dht: {
    width: 16,
    height: 30,
    depth: 12,
    approximate: true,
    note: "Envelope estimado do módulo DHT11 de três pinos, incluindo o conector. O datasheet do sensor isolado não define o tamanho da placa.",
    sources: [
      {
        title: "Waveshare · módulo DHT11 de referência",
        url: "https://www.waveshare.com/temperature-humidity-sensor.htm",
      },
    ],
  },
  "ir-obstacle": {
    width: 14,
    height: 40,
    depth: 13,
    approximate: true,
    note: "Módulo infravermelho genérico de três pinos. Envelope inclui os LEDs e o header. Não corresponde ao KY-032 de quatro pinos.",
    sources: [],
  },
  zmpt101b: {
    width: 49.5,
    height: 19.4,
    depth: 21.5,
    approximate: true,
    note: "Placa ZMPT101B com amplificador, bornes e header. Variantes genéricas podem alterar contorno e altura.",
    sources: [
      {
        title: "ZMPT101B · medidas da placa de referência",
        url: "https://datacapturecontrol.com/articles/io-components/sensors/voltage/zmpt101b-ac-voltage-transformer-sensor-module",
      },
    ],
  },
  "pressure-pipe": {
    width: 180,
    height: 122,
    depth: 40,
    approximate: true,
    note: "Conjunto ilustrativo de tubo, tê, transdutor e pontas de fios. O desenho não define o diâmetro/comprimento real da tubulação. Informe o envelope da montagem física.",
    sources: [],
  },
  "ntc-probe": {
    width: 100,
    height: 37.5,
    depth: 6,
    approximate: true,
    note: "Envelope ilustrativo de sonda e cabo curto desenhado. A cápsula e o comprimento do cabo variam. Informe o espaço reservado para sua montagem.",
    sources: [],
  },
  "ds18b20-probe": {
    width: 100,
    height: 41.7,
    depth: 6,
    approximate: true,
    note: "Envelope ilustrativo da sonda com cabo abreviado. O datasheet do CI DS18B20 não especifica cápsula, cabo ou comprimento do produto montado.",
    sources: [],
  },
  resistor: {
    width: 15,
    height: 4.4,
    depth: 3,
    approximate: true,
    note: "Resistor axial genérico com pernas curtas. Potência e encapsulamento alteram o tamanho, independentemente do valor em ohms.",
    sources: [],
  },
  "capacitor-ceramic": {
    width: 6,
    height: 10,
    depth: 4,
    approximate: true,
    note: "Capacitor radial genérico com terminais ilustrativos. Capacitância e tensão editadas não identificam um encapsulamento físico único.",
    sources: [],
  },
  "capacitor-electrolytic": {
    width: 8,
    height: 14,
    depth: 8,
    approximate: true,
    note: "Capacitor eletrolítico radial de referência, visto de frente. Confira diâmetro, altura e pernas do modelo real após alterar capacitância/tensão.",
    sources: [],
  },
  potentiometer: {
    width: 24,
    height: 30,
    depth: 35,
    approximate: true,
    note: "Potenciômetro rotativo de painel genérico. Considere corpo, eixo, porca e terminais do modelo físico.",
    sources: [],
  },
  trimpot: {
    width: 6.6,
    height: 12.5,
    depth: 7,
    approximate: true,
    note: "Corpo de referência 3362P, 6,60 × 6,99 mm. O envelope frontal inclui pernas desenhadas, cuja dobra/comprimento dependem da montagem.",
    sources: [
      {
        title: "Bourns · 3362, dimensões dos encapsulamentos",
        url: "https://www.bourns.com/docs/product-datasheets/3362.pdf",
      },
    ],
  },
  relay: {
    width: 50,
    height: 26,
    depth: 19,
    approximate: true,
    note: "Placa genérica de relé de um canal. Não confundir as dimensões da placa com as do cubo Songle SRD. Confira contorno e bornes do módulo real.",
    sources: [],
  },
  relay4: {
    width: 55,
    height: 75,
    depth: 19.3,
    approximate: true,
    note: "Placa de quatro relés orientada verticalmente. Dimensões nominais de módulo comercial, com possíveis diferenças entre fabricantes.",
    sources: [
      {
        title: "Solarbotics · módulo 4 canais, 75 × 55 × 19,3 mm",
        url: "https://www.solarbotics.com/product/52266",
      },
    ],
  },
  power: {
    width: 53,
    height: 32.6,
    depth: 26,
    approximate: true,
    note: "Módulo MB102 preto, com jack e USB. Existem placas de dimensões diferentes. Verifique o espaço ocupado pelos plugues.",
    sources: [
      {
        title: "MB102 · referência dimensional da variante preta",
        url: "https://www.nznelectronics.co.nz/apps/nzn/doc/mb102-breadboard-power-supply-module-black/46537179234400",
      },
    ],
  },
  "buck-lm2596": {
    width: 43,
    height: 21,
    depth: 14,
    approximate: true,
    note: "Módulo LM2596 ajustável genérico. Placas, capacitores e bornes opcionais variam. Sem folga adicional para ajuste do trimpot.",
    sources: [
      {
        title: "LM2596 · módulo de referência e dimensões",
        url: "https://easyeda.com/components/LM2596-DC-DC-STEP-DOWN-BUCK-CONVERTER-POWER-MODULE-PACKAGE_496f52ac9791494689f919f527dd1d01",
      },
    ],
  },
  bread: {
    width: 83,
    height: 55,
    depth: 10,
    approximate: true,
    note: "Protoboard genérica de 400 contatos. Encaixes laterais, adesivo e trilhos variam conforme o fabricante.",
    sources: [
      {
        title: "Protoboard 400 contatos · dimensão nominal 83 × 55 mm",
        url: "https://aliselectronic.com/products/breadboard-400-pin",
      },
    ],
  },
  "bread-legacy": {
    width: 83,
    height: 55,
    depth: 10,
    approximate: true,
    note: "Modelo legado de protoboard, mantido para projetos antigos. O contorno físico exige revisão.",
    sources: [],
  },
  "contactor-2p": {
    width: 18,
    height: 81,
    depth: 68.5,
    dinMount: true,
    approximate: false,
    note: "Acti9 iCT A9C20732. Um módulo de 18 mm, dois polos. Montagem em trilho simétrico de 35 mm.",
    sources: [
      {
        title: "Schneider Electric · A9C20732, medidas e montagem",
        url: "https://www.se.com/uk/en/product/A9C20732/",
      },
      {
        title: "A9C20732 · ficha dimensional do fabricante",
        url: "https://datasheet.octopart.com/A9C20732-Schneider-Electric-datasheet-177530603.pdf",
      },
    ],
  },
  "contactor-3p": {
    width: 45,
    height: 77,
    depth: 86,
    dinMount: true,
    approximate: false,
    note: "TeSys D LC1D09P7, sem blocos auxiliares externos. Acessórios aumentam altura ou profundidade. Montagem DIN ou por parafusos.",
    sources: [
      {
        title: "Schneider Electric · LC1D09P7, dimensões",
        url: "https://www.se.com/uk/en/product/LC1D09P7/tesys-d-contactor-3p3-no-ac3-440-v-9-a-230-v-ac-coil/",
      },
    ],
  },
  "breaker-1p": {
    width: 17.5,
    height: 88,
    depth: 69,
    dinMount: true,
    approximate: false,
    note: "ABB S201-C16, um polo, montagem DIN 35 mm. O envelope não inclui acessórios laterais nem fios.",
    sources: [
      {
        title: "ABB · S201-C16, dimensões",
        url: "https://new.abb.com/products/2CDS251001R0164/s201-c16",
      },
    ],
  },
  "breaker-3p": {
    width: 52.5,
    height: 88,
    depth: 69,
    dinMount: true,
    approximate: false,
    note: "ABB S203-C16, três módulos de 17,5 mm. O envelope não inclui acessórios laterais nem fios.",
    sources: [
      {
        title: "ABB · S203-C16, dimensões",
        url: "https://new.abb.com/products/2CDS253001R0164/s203-c16",
      },
    ],
  },
  "terminal-pcb-2p": {
    width: 10.16,
    height: 17.3,
    depth: 9.8,
    approximate: true,
    note: "MKDS 1,5/2-5,08 de referência. O desenho é frontal, com pernas aparentes. Confira a orientação e altura da placa antes da montagem.",
    sources: [
      {
        title: "Phoenix Contact · MKDS 1,5/2-5,08, dimensões",
        url: "https://www.phoenixcontact.com/en-us/products/printed-circuit-board-terminal-mkds-15-2-508-1715721",
      },
    ],
  },
  "terminal-din": {
    width: 6.2,
    height: 42.5,
    depth: 47.7,
    dinMount: true,
    approximate: true,
    note: "Borne de passagem genérico, envelope de referência para bitola 2,5 mm². Largura, comprimento e altura variam. Sem tampa lateral nem batente.",
    sources: [],
  },
  "busbar-common": {
    width: 100,
    height: 23.3,
    depth: 25,
    approximate: true,
    note: "Barramento genérico de oito conexões. Medidas ilustrativas, dependentes da seção da barra, suporte e proteção do produto físico.",
    sources: [],
  },
  "distribution-3p": {
    width: 100,
    height: 77,
    depth: 45,
    approximate: true,
    note: "Distribuidor genérico de três barras. O desenho não define uma referência comercial nem montagem DIN. Informe o envelope do produto real.",
    sources: [],
  },
  "charger-tp4056": {
    width: 26,
    height: 17,
    depth: 5,
    approximate: true,
    note: "TP4056 básico de quatro ilhas, sem proteção. Variantes micro-USB do mercado apresentam contornos diferentes.",
    sources: [],
  },
  "battery-li-ion-1s": {
    width: 70,
    height: 30,
    depth: 8,
    approximate: true,
    note: "Envelope ilustrativo da célula retangular com pontas de cabos. Tensão e química não determinam dimensões nem capacidade. Informe as medidas do pack real.",
    sources: [],
  },
  "battery-li-ion-3s": {
    width: 100,
    height: 55,
    depth: 35,
    approximate: true,
    note: "Envelope ilustrativo do pack azul 3S, incluindo pontas de cabos. A quantidade de células e a capacidade alteram todas as dimensões.",
    sources: [],
  },
  "battery-sla-12v": {
    width: 151,
    height: 65,
    depth: 97.5,
    approximate: false,
    note: "Base de montagem da bateria Yuasa NP7-12 de referência: 151 × 65 mm, altura total 97,5 mm. A imagem frontal é contida na base sem distorção.",
    sources: [
      {
        title: "Yuasa · NP7-12, dimensões da bateria",
        url: "https://www.yuasa.com/uk/np7-12",
      },
    ],
  },
  "battery-9v-arduino": {
    width: 110,
    height: 50,
    depth: 26.5,
    approximate: true,
    note: "Conjunto ilustrativo PP3 + clip + cabo abreviado + plugue P4. A pilha isolada mede aproximadamente 48,5 × 26,5 × 17,5 mm. O envelope do conjunto depende do cabo.",
    sources: [
      {
        title: "Energizer · 522, dimensões da pilha PP3 isolada",
        url: "https://data.energizer.com/pdfs/522.pdf",
      },
    ],
  },
  "supply-din-12v": {
    width: 40,
    height: 125.2,
    depth: 113.5,
    dinMount: true,
    approximate: false,
    note: "EDR-120-12. O fabricante recomenda folgas de ventilação de 40 mm acima, 20 mm abaixo e 5 mm dos lados em carga plena, além do envelope mecânico.",
    sources: [
      {
        title: "MEAN WELL · EDR-120, dimensões e ventilação",
        url: "https://www.meanwell.com/Upload/PDF/EDR-120/EDR-120-SPEC.PDF",
      },
    ],
  },
  "supply-din-24v": {
    width: 40,
    height: 125.2,
    depth: 113.5,
    dinMount: true,
    approximate: false,
    note: "EDR-120-24. O fabricante recomenda folgas de ventilação de 40 mm acima, 20 mm abaixo e 5 mm dos lados em carga plena, além do envelope mecânico.",
    sources: [
      {
        title: "MEAN WELL · EDR-120, dimensões e ventilação",
        url: "https://www.meanwell.com/Upload/PDF/EDR-120/EDR-120-SPEC.PDF",
      },
    ],
  },
  "supply-metal-12v": {
    width: 159,
    height: 97,
    depth: 30,
    approximate: false,
    note: "LRS-150-12, vista superior. O envelope não inclui fios, folgas de ventilação ou espaço de acesso aos bornes.",
    sources: [
      {
        title: "MEAN WELL · LRS-150, desenho dimensional",
        url: "https://www.meanwell.com/Upload/PDF/LRS-150/LRS-150-SPEC.PDF",
      },
    ],
  },
  "supply-metal-24v": {
    width: 159,
    height: 97,
    depth: 30,
    approximate: false,
    note: "LRS-150-24, vista superior. O envelope não inclui fios, folgas de ventilação ou espaço de acesso aos bornes.",
    sources: [
      {
        title: "MEAN WELL · LRS-150, desenho dimensional",
        url: "https://www.meanwell.com/Upload/PDF/LRS-150/LRS-150-SPEC.PDF",
      },
    ],
  },
};
