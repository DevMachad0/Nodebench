# Nodebench

Editor visual de esquemas de ligação e organização de montagens eletrônicas. Permite posicionar componentes, conectar seus terminais e planejar a distribuição de equipamentos dentro de caixas, com trilhos DIN e canaletas.

O projeto usa **Node.js** para servir o editor em **HTML, CSS e JavaScript**. O editor fica em `src/`, organizado por responsabilidade, e `server.js` na raiz serve essa pasta. A aplicação funciona localmente, sem etapa de compilação ou dependências npm externas. Os desenhos dos componentes são SVGs autorais gerados pelo próprio código.

## Como executar

Com **Node.js 22 ou superior** instalado, execute na raiz do projeto:

```sh
npm install
npm start
```

Abra **http://127.0.0.1:3002** no navegador. Escolha um componente na biblioteca ou arraste-o para a bancada.

Para desenvolvimento, `npm run dev` reinicia o servidor quando seu código muda. Atualize a página para visualizar alterações no editor. `Ctrl+C` encerra o servidor.

O servidor aceita as variáveis `PORT` (padrão `3002`) e `HOST` (padrão `127.0.0.1`). Por exemplo, no PowerShell:

```powershell
$env:PORT = "3001"
npm start
```

O salvamento automático usa o armazenamento local do navegador. Para manter uma cópia ou transferir a montagem para outro computador, use **Exportar projeto**. O botão **Abrir** importa os arquivos JSON exportados pelo editor.

Se você usava o editor abrindo o HTML diretamente, exporte a montagem na aba antiga e importe no novo endereço HTTP. O navegador mantém armazenamentos separados por endereço; mantenha o mesmo host e porta para continuar acessando seus projetos salvos.

## Usuários e banco de dados (MongoDB)

Com `DATA_BASE` definido no `.env`, o sistema passa a exigir login e guarda usuários e projetos no MongoDB (banco `DB_NAME`, padrão `nodebench`). Sem `DATA_BASE`, o editor funciona apenas localmente, sem login. Veja `.env.example`.

A seção **Conteúdos** permite ao administrador publicar materiais com título, descrição e anexos. No seletor de destinatários, escolha **Todos os alunos** ou **Selecionar alunos** e marque os alunos ativos que devem receber o material. O aluno só vê os conteúdos destinados a ele. O acesso direto aos arquivos também exige uma sessão válida e respeita essa permissão, inclusive após alterações de destinatários.

Os arquivos são enviados por streaming para `attachments/<id-do-conteúdo>/<nome-do-arquivo>`, mantendo o nome original; nomes repetidos no mesmo conteúdo recebem um sufixo. A coleção MongoDB `contents` guarda título, descrição, destinatários e, para cada anexo, nome, tipo, tamanho e URL relativa `/attachments/...`. Os bytes dos arquivos ficam no disco. Preserve a pasta `attachments` junto com o backup do banco e use armazenamento persistente em produção.

PDFs, vídeos, áudios e imagens têm visualização na plataforma; documentos Word, planilhas e apresentações podem ser baixados e abertos em um aplicativo compatível. São permitidos até **10 novos anexos por envio**, **500 MB por arquivo**, **1 GB por envio** e **30 anexos por conteúdo**. Ao editar, é possível alterar título, descrição e destinatários, além de acrescentar anexos. Ao excluir um conteúdo, seus anexos também são removidos do disco.

- **Tipos de usuário:** `admin` (gerencia usuários e vê todos os projetos) e `aluno` (vê apenas os próprios projetos).
- **Primeiro administrador:** criado automaticamente a partir de `ADMIN_EMAIL` e `ADMIN_PASSWORD` quando não há nenhum admin.
- **Senha provisória:** todo usuário criado (ou com senha redefinida pelo admin) precisa definir uma nova senha no primeiro acesso. Até lá, a API bloqueia as demais rotas.
- **Painel** (`/painel.html`): visão geral com números do sistema, listagem de projetos com busca e ordenação, cadastro/edição/desativação de usuários e redefinição de senha (admin), e troca da própria senha.
- **Editor:** **Salvar no banco** (ou `Ctrl+S`) grava o projeto; depois disso, cada alteração é enviada automaticamente.

Senhas são armazenadas com `scrypt`; a sessão usa cookie `HttpOnly` com `SameSite=Strict`, expira após `SESSION_HOURS` horas e é encerrada quando a senha é trocada/redefinida ou o usuário é desativado.

### API

| Método e rota | Acesso | Descrição |
| --- | --- | --- |
| `POST /api/auth/login` | público | Login (`email`, `password`) |
| `POST /api/auth/logout` | logado | Encerra a sessão |
| `GET /api/auth/me` | logado | Usuário atual |
| `POST /api/auth/change-password` | logado | Define nova senha (`currentPassword`, `newPassword`) |
| `GET /api/users` | admin | Lista (`search`, `role`, `status`, `page`, `limit`) |
| `POST /api/users` | admin | Cadastra (`name`, `email`, `role`, `password` opcional) e devolve a senha provisória |
| `GET`/`PATCH /api/users/:id` | admin | Consulta / edita (`name`, `email`, `role`, `active`) |
| `POST /api/users/:id/reset-password` | admin | Gera senha provisória e exige redefinição |
| `GET /api/projects` | logado | Lista (`search`, `sort`, `page`; admin: `scope=all`, `ownerId`) |
| `POST /api/projects` | logado | Cria (`name`, `data`, `description`) |
| `GET`/`PUT`/`DELETE /api/projects/:id` | dono ou admin | Abre / atualiza / exclui |
| `GET /api/stats` | logado | Totais de projetos (e de usuários, para admin) |
| `GET /api/contents` | logado | Lista conteúdos visíveis (`search`, `page`, `limit`) |
| `GET /api/contents/recipients` | admin | Lista alunos ativos para o seletor de destinatários |
| `POST /api/contents` | admin | Publica via multipart: `title`, `description`, `audience` (`all`/`selected`), `recipientIds` (array JSON) e `files` |
| `GET /api/contents/:id` | destinatário ou admin | Consulta metadados e anexos |
| `PUT`/`DELETE /api/contents/:id` | admin | Edita via multipart ou exclui conteúdo e arquivos |
| `GET`/`HEAD /attachments/:id/:arquivo` | destinatário ou admin | Visualização com suporte a Range; `?download=1` para baixar |

## Recursos

- Biblioteca com busca e 71 componentes, incluindo sensores, displays, Bluetooth, USB Host, Ethernet RJ45, teclados, biometria, sinalização, áudio e câmera.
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
| Entradas | Entrada de fase (L), entrada de neutro (N) e entrada DC externa (+V e 0V) |
| Microcontroladores | Arduino UNO, Mega 2560, Mega + WiFi R3 e ESP32 DevKitC |
| Displays | LCD 16x2 e 20x4 com I2C, LCD gráfico 128x64 ST7920 e OLED 0,96″ SSD1306 I2C |
| Sensores | HC-SR04, DHT11, contato magnético de porta com dois fios, infravermelhos analógico/digital, FC-51, tensão AC ZMPT101B, pressão na tubulação, sonda NTC e DS18B20 |
| Passivos | Resistor, capacitor cerâmico, capacitor eletrolítico, potenciômetro rotativo e trimpot |
| Módulos | Relés, alimentação MB102, conversor LM2596, Bluetooth HC-05, USB Host CH376A, semáforo de três LEDs, buzzer ativo, microfone KY-038, câmera SPI/IR, teclados 4x4 e 3x4 e leitor biométrico FPM10A |
| Fontes e baterias | TP4056, bateria Li-ion 1S, pack Li-ion 3S, bateria de chumbo de 12 V, bateria de 9 V com adaptador para Arduino e fontes DIN/metálicas de 12 V e 24 V |
| Prototipagem | Protoboard de 400 contatos |
| Comando e proteção | Contatores monofásico/trifásico e disjuntores de um/três polos |
| Distribuição | Borne PCB, borne DIN, barramento comum e distribuidor de três fases |
| Caixas e montagem | Sete tamanhos de caixa, de modelos compactos ao gabinete de 1000 × 1200 × 300 mm; trilhos DIN TS35 de 200, 500 e 1000 mm; canaletas de 25 × 25, 50 × 50 e 80 × 80 mm |

A opção **Pinagem e referência** apresenta os terminais, as conexões internas documentadas e as fontes técnicas da variante representada. Equipamentos e módulos com aparência semelhante podem ter pinagens diferentes. Confira a variante utilizada no projeto físico.

O **sensor magnético de porta** representa o conjunto de duas cápsulas brancas, ímã e dois fios sem polaridade. É um contato seco reed que abre/fecha, sem saída analógica variável. Os infravermelhos têm modelos separados com saída **AOUT** ou **DOUT**. As variantes genéricas e seus envelopes aproximados estão identificados na referência de cada peça.

O **semáforo** tem controle independente para os três LEDs e GND comum. O **buzzer ativo** usa um sinal de acionamento; o **microfone KY-038** expõe AO e DO. A **câmera SPI com infravermelho** representa uma câmera OV2640 NoIR com interface baseada na ArduCAM Mini e um iluminador externo: oito terminais da câmera e dois de alimentação do iluminador. A ligação a Arduino/ESP usa SPI e I2C; não é uma câmera CSI. Esses módulos são representações para montagem, sem som, captura de áudio/vídeo ou transmissão de rádio no editor.

Os **teclados matriciais 4x4 e 3x4** têm 16 e 12 teclas, respectivamente, com conectores de oito e sete pinos: quatro linhas R1–R4 e quatro ou três colunas C1–C4/C3. São matrizes passivas, sem VCC/GND ou interface I2C. O **FPM10A** representa um leitor óptico com UART e chicote de seis vias, sendo duas NC; confira a variante no painel de pinagem. A biblioteca não simula digitação nem coleta ou armazena impressões digitais.

Os LCDs **16x2 e 20x4 I2C** incluem o backpack, com conector GND/VCC/SDA/SCL. O **OLED SSD1306 I2C** usa o conector GND/VCC/SCL/SDA. O **ST7920** representa o QC12864B de 20 pinos, com interface serial/paralela e backlight 19=LEDK, 20=LEDA; não é um módulo I2C. A tela é uma ilustração de montagem, sem execução de programas Arduino.

## Ligações e configurações

Arraste de um terminal até outro para criar uma ligação. Também é possível clicar no terminal de origem e depois no destino. O editor recalcula os percursos quando as peças se movem.

Para organizar um fio, arraste diretamente qualquer trecho da linha. O trecho acompanha o movimento, mantendo curvas em 90° e contornando os componentes, sem abrir o painel lateral. **Esc** cancela o ajuste. O painel de camadas permite mudar a cor, excluir e voltar ao **Trajeto automático**. Os trajetos personalizados são salvos e exportados com o projeto e permitem desfazer/refazer.

Para usar uma canaleta, escolha-a em **Passar na canaleta…**, no painel de camadas, ou arraste um trecho paralelo para o centro dela até aparecer o destaque de encaixe. O fio passa pelo canal e acompanha a canaleta quando ela se move. Isso funciona dentro e fora das caixas. Use **Shift + clique** para encaminhar vários fios de uma vez.

As conexões internas modeladas incluem grupos de contatos de protoboard, bornes, barramentos e saídas duplicadas de fontes. Esses grupos mantêm a continuidade documentada sem juntar polos ou fases distintos.

Na placa **Mega + WiFi R3**, as chaves DIP e o seletor de UART alteram as rotas de conexão entre o ATmega2560, o ESP8266 e a interface USB. A configuração é independente para cada instância da placa e acompanha o arquivo do projeto.

O Nodebench representa ligações e organização física. **Não executa programas Arduino nem simula tensões, correntes, carga de baterias ou o acionamento elétrico completo dos equipamentos.**

### Carregador e baterias

O TP4056 representado é a versão básica para uma célula Li-ion/LiPo de **3,7 V nominal e 4,2 V de carga final**. Essa peça não carrega o pack 3S ou a bateria de chumbo de 12 V. As referências e diferenças entre as variantes estão disponíveis no painel de pinagem.

## Caixas, trilhos e canaletas

Adicione uma caixa pela categoria **Caixas e montagem**. Selecione-a para ajustar largura, altura e profundidade em **Montagem e medidas**, adicionar acessórios ou trazer componentes soltos para dentro.

Trilhos e canaletas têm comprimento de corte personalizado: use o campo **Comprimento (mm)** ou arraste a alça na ponta da peça selecionada. Ao adicionar pela biblioteca com uma caixa selecionada, o comprimento se ajusta à largura útil do gabinete. Peças já colocadas têm a ação **Ajustar comprimento à caixa**. A alça respeita os limites da caixa e preserva espaço para os componentes atribuídos ao trilho.

O botão **Adicionar etiqueta**, ao lado da grade, cria um texto livre na montagem. Digite diretamente, use Enter para salvar, Shift+Enter para uma quebra de linha e Escape para cancelar a edição. Arraste para posicionar; um duplo clique ou F2 edita novamente. Etiquetas têm uma seção própria nas camadas e acompanham cópia, histórico, salvamento e exportação do projeto. Quando colocadas em uma caixa, acompanham seu deslocamento.

- Dentro da caixa, os componentes usam uma escala física comum baseada nas medidas em milímetros. O zoom altera a visualização, e o tamanho percentual da peça solta não força seu encaixe na caixa.
- A inserção considera o espaço disponível e a profundidade. Peças que não couberem permanecem fora ou mantêm sua posição.
- Equipamentos DIN compatíveis procuram espaço no trilho durante a inserção. O encaixe também pode ser feito ao aproximar a peça pelo arraste ou pelo menu de fixação.
- Arraste o trilho ou sua etiqueta para mover junto todos os componentes atribuídos, inclusive os ocultos. As peças sem atribuição permanecem no lugar.
- A canaleta orienta o roteamento dos fios internos. Ligações externas podem sair da caixa.
- Mover ou duplicar uma caixa inclui sua montagem. Ocultar ou excluir a caixa também afeta seu conteúdo, com suporte a desfazer.
- Para mover a caixa, use sua borda ou **Mover caixa**. Um arraste no interior vazio permite selecionar as peças da montagem.

As caixas são modelos genéricos com margem de referência de 12 mm em cada borda. Medidas estimadas estão identificadas no painel e podem ser corrigidas por instância. A verificação não substitui a conferência da caixa física e das folgas de fixação, ventilação, tampa e cabos.

Veja o [guia de caixas e montagem](docs/enclosures.md) para mais detalhes.

## Projeto de exemplo

No editor, clique em **Abrir** e selecione [`src/examples/organized-panel.json`](src/examples/organized-panel.json).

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
  package.json          # Comandos npm e requisitos de Node.js
  package-lock.json     # Registro de dependencias
  server.js             # Servidor HTTP Node.js que serve src/
  src/
    index.html          # Entrada do editor
    assets/             # Marca e icones
    components/         # Desenhos, terminais e referencias
    editor/             # Interface, ferramentas e paineis
    services/           # Geometria, conexoes, roteamento e persistencia
    styles/             # Estilos da interface
    examples/           # Projetos JSON para importar
  docs/                 # Guias de uso
  tests/                # Testes Node.js e de interface por HTTP
```

Os componentes definem desenho e terminais no mesmo sistema de coordenadas. As medidas de montagem, suas fontes e as estimativas ficam em [`src/services/component-dimensions.js`](src/services/component-dimensions.js).

## Testes

Os testes de lógica usam **Node.js** e não exigem pacotes adicionais:

```sh
npm test
```

Os testes de interface usam **Python, Playwright e Microsoft Edge instalado**:

```sh
python -m pip install playwright
npm run test:ui
python tests/pinout_audit.py
```

Os testes de interface iniciam e encerram um servidor Node isolado automaticamente. A auditoria verifica os terminais elétricos por clique e posicionamento após rotação. Os demais testes cobrem o servidor HTTP, rotas de fios, continuidade, configurações da placa Mega + WiFi, escala física, encaixe DIN, hierarquia das caixas e importação/exportação.

## Dados do projeto

A aplicação mantém os projetos no navegador e exporta sua estrutura em JSON. A biblioteca, os desenhos e a edição local funcionam sem conexão com a internet. Os links de referência técnica abrem páginas externas quando acessados.
