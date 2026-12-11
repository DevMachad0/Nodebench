# Nodebench

Editor visual de esquemas de ligação e organização de montagens eletrônicas. Permite posicionar componentes, conectar seus terminais e planejar a distribuição de equipamentos dentro de caixas, com trilhos DIN e canaletas.

O projeto usa **HTML, CSS e JavaScript**, com arquivos organizados por responsabilidade. A aplicação funciona localmente, sem backend, instalação de dependências ou etapa de compilação. Os desenhos dos componentes são SVGs autorais gerados pelo próprio código.

## Como abrir

1. Baixe ou clone este repositório.
2. Abra o arquivo [`index.html`](index.html) em um navegador atualizado.
3. Escolha um componente na biblioteca ou arraste-o para a bancada.

O salvamento automático usa o armazenamento local do navegador. Para manter uma cópia ou transferir a montagem para outro computador, use **Exportar projeto**. O botão **Abrir** importa os arquivos JSON exportados pelo editor.

## Recursos

- Biblioteca com busca e 43 componentes, incluindo peças elétricas e elementos de montagem.
- Conexões por clique ou arraste entre os terminais dos componentes.
- Roteamento ortogonal que evita equipamentos e procura separar os percursos dos fios.
- Seleção de múltiplas peças por arraste ou com **Shift**, movimentação, cópia e duplicação.
- Seleção de vários fios com **Shift + clique**, inclusive na lista de camadas, para aplicar uma cor em conjunto.
- Cores personalizadas e filtro de fios por cor.
- Rotação livre dos componentes, nomes personalizados e escala livre fora das caixas.
- Edição dos valores de resistores, capacitores e potenciômetros.
- Painel de camadas, visibilidade e referência de pinagem das peças.
- Desfazer, refazer, importação e exportação de projetos.
- Organização em caixas com medidas físicas, trilhos DIN e canaletas.

## Biblioteca de componentes

| Categoria | Componentes |
| --- | --- |
| Microcontroladores | Arduino UNO, Mega 2560, Mega + WiFi R3 e ESP32 DevKitC |
| Sensores | HC-SR04, DHT11, obstáculos infravermelho, tensão AC ZMPT101B, pressão na tubulação, sonda NTC e DS18B20 |
| Passivos | Resistor, capacitor cerâmico, capacitor eletrolítico, potenciômetro rotativo e trimpot |
| Módulos | Relé de um canal, relé de quatro canais, alimentação MB102 e conversor LM2596 |
| Fontes e baterias | TP4056, bateria Li-ion 1S, pack Li-ion 3S, bateria de chumbo de 12 V, bateria de 9 V com adaptador para Arduino e fontes DIN/metálicas de 12 V e 24 V |
| Prototipagem | Protoboard de 400 contatos |
| Comando e proteção | Contatores monofásico/trifásico e disjuntores de um/três polos |
| Distribuição | Borne PCB, borne DIN, barramento comum e distribuidor de três fases |
| Caixas e montagem | Três tamanhos iniciais de caixa, trilho DIN TS35 e canaleta |

A opção **Pinagem e referência** apresenta os terminais, as conexões internas documentadas e as fontes técnicas da variante representada. Equipamentos e módulos com aparência semelhante podem ter pinagens diferentes. Confira a variante utilizada no projeto físico.

## Ligações e configurações

Arraste de um terminal até outro para criar uma ligação. Também é possível clicar no terminal de origem e depois no destino. O editor recalcula os percursos quando as peças se movem.

As conexões internas modeladas incluem grupos de contatos de protoboard, bornes, barramentos e saídas duplicadas de fontes. Esses grupos mantêm a continuidade documentada sem juntar polos ou fases distintos.

Na placa **Mega + WiFi R3**, as chaves DIP e o seletor de UART alteram as rotas de conexão entre o ATmega2560, o ESP8266 e a interface USB. A configuração é independente para cada instância da placa e acompanha o arquivo do projeto.

O Nodebench representa ligações e organização física. **Não executa programas Arduino nem simula tensões, correntes, carga de baterias ou o acionamento elétrico completo dos equipamentos.**

### Carregador e baterias

O TP4056 representado é a versão básica para uma célula Li-ion/LiPo de **3,7 V nominal e 4,2 V de carga final**. Essa peça não carrega o pack 3S ou a bateria de chumbo de 12 V. As referências e diferenças entre as variantes estão disponíveis no painel de pinagem.

## Caixas, trilhos e canaletas

Adicione uma caixa pela categoria **Caixas e montagem**. Selecione-a para ajustar largura, altura e profundidade em **Montagem e medidas**, adicionar acessórios ou trazer componentes soltos para dentro.

- Dentro da caixa, os componentes usam uma escala física comum baseada nas medidas em milímetros. O zoom altera a visualização, e o tamanho percentual da peça solta não força seu encaixe na caixa.
- A inserção considera o espaço disponível e a profundidade. Peças que não couberem permanecem fora ou mantêm sua posição.
- Equipamentos DIN compatíveis procuram espaço no trilho durante a inserção. O encaixe também pode ser feito ao aproximar a peça pelo arraste ou pelo menu de fixação.
- A canaleta orienta o roteamento dos fios internos. Ligações externas podem sair da caixa.
- Mover ou duplicar uma caixa inclui sua montagem. Ocultar ou excluir a caixa também afeta seu conteúdo, com suporte a desfazer.
- Para mover a caixa, use sua borda ou **Mover caixa**. Um arraste no interior vazio permite selecionar as peças da montagem.

As caixas são modelos genéricos com margem de referência de 12 mm em cada borda. Medidas estimadas estão identificadas no painel e podem ser corrigidas por instância. A verificação não substitui a conferência da caixa física e das folgas de fixação, ventilação, tampa e cabos.

Veja o [guia de caixas e montagem](docs/enclosures.md) para mais detalhes.

## Projeto de exemplo

No editor, clique em **Abrir** e selecione [`examples/organized-panel.json`](examples/organized-panel.json).

O exemplo contém uma caixa de 400 × 300 × 180 mm com trilho, canaleta, disjuntor, contator, fonte de 12 V, regulador e Arduino. As quatro ligações mostram a distribuição DC entre a fonte, o regulador e a placa. O circuito AC e o comando do contator ficam sem fiação nesse exemplo de organização.

## Atalhos

| Atalho | Ação |
| --- | --- |
| `V` | Ferramenta de seleção |
| `H` | Mover a vista |
| `W` | Ferramenta de fios |
| `F` | Enquadrar a montagem |
| `R` | Informar o ângulo das peças selecionadas |
| `F2` | Renomear o componente selecionado |
| `Shift + clique` | Alternar a seleção de uma peça ou fio |
| `Ctrl + A` | Selecionar os componentes |
| `Ctrl + C` / `Ctrl + V` | Copiar / colar componentes e suas ligações internas |
| `Ctrl + Z` | Desfazer |
| `Ctrl + Y` ou `Ctrl + Shift + Z` | Refazer |
| `Delete` ou `Backspace` | Excluir a seleção |
| `Esc` | Cancelar a seleção ou ligação em andamento |
| `/` | Buscar componentes |
| `C`, com fios selecionados | Abrir o seletor de cor |

Use a roda do mouse para alterar o zoom. Os atalhos de edição com `Ctrl` também aceitam `Command` nos ambientes compatíveis.

## Estrutura do projeto

```text
Nodebench/
├── index.html           # Entrada da aplicação
├── assets/              # Marca e ícones
├── components/          # Desenhos, terminais e referências das peças
│   ├── connectors/
│   ├── controllers/
│   ├── enclosures/
│   ├── modules/
│   ├── passives/
│   ├── power/
│   ├── prototyping/
│   ├── sensors/
│   └── switchgear/
├── editor/              # Interface, ferramentas e painéis
│   ├── canvas/
│   ├── panels/
│   └── tools/
├── services/            # Geometria, conexões, roteamento e persistência
├── styles/              # Estilos e adaptação da interface
├── examples/            # Projetos JSON para importar
├── docs/                # Guias de uso
└── tests/               # Testes de lógica, pinagem e interface
```

Os componentes definem desenho e terminais no mesmo sistema de coordenadas. As medidas de montagem, suas fontes e as estimativas ficam em [`services/component-dimensions.js`](services/component-dimensions.js).

## Testes

Os testes de lógica usam **Node.js** e não exigem pacotes adicionais:

```sh
node tests/wire-routing.test.cjs
node tests/distribution-potentiometer.test.cjs
node tests/mega-wifi.test.cjs
node tests/power-components.test.cjs
node tests/enclosure-layout.test.cjs
node tests/enclosure-routing.test.cjs
```

Os testes de interface usam **Python, Playwright e Microsoft Edge instalado**:

```sh
python -m pip install playwright
python tests/pinout_audit.py
python tests/enclosure_ui.py
```

A auditoria verifica os 868 terminais elétricos atuais por clique e posicionamento após rotação. Os demais testes cobrem rotas de fios, continuidade, configurações da placa Mega + WiFi, escala física, encaixe DIN, hierarquia das caixas e importação/exportação.

## Dados do projeto

A aplicação mantém os projetos no navegador e exporta sua estrutura em JSON. A biblioteca, os desenhos e a edição local funcionam sem conexão com a internet. Os links de referência técnica abrem páginas externas quando acessados.
