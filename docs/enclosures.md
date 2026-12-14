# Caixas e montagem

Na biblioteca **Caixas e montagem**, adicione uma caixa e ajuste suas medidas em **Montagem e medidas**. Há três formatos iniciais, trilho DIN TS35 e canaleta aberta para fios. Os desenhos são autorais e cada peça tem seu arquivo em `src/components/enclosures`.

Selecione a caixa para adicionar trilhos/canaletas ou trazer componentes soltos. Também é possível arrastar uma peça para dentro e para fora, ou escolher a caixa no painel da peça. Equipamentos DIN compatíveis procuram um trecho livre do trilho durante a inserção e encaixam ao aproximar durante o arraste. A fixação também pode ser escolhida pelo menu.

## Medidas

Dentro da caixa, a escala é comum: 2 unidades da bancada por milímetro. O zoom altera apenas a visualização. A escala percentual de uma peça solta não altera seu tamanho físico na caixa.

Os envelopes físicos ficam em `src/services/component-dimensions.js`, com fontes, indicação de estimativa e observações da variante. A ilustração mantém a proporção dentro desse envelope, e os pinos acompanham a posição desenhada. Medidas de módulos genéricos, packs e conjuntos com cabos são estimadas e podem ser corrigidas por instância.

A caixa genérica reserva 12 mm em cada borda para definir sua área útil. A inserção compara largura, altura e profundidade. As medidas externas e essa margem de referência não substituem a medição da caixa física. Folgas para tampa, espaçadores, ventilação e curvatura dos cabos devem ser reservadas na montagem. Não há simulação 3D ou certificação de grau IP.

## Organização

- Mover ou duplicar uma caixa inclui seus componentes, trilhos, canaletas e fios internos.
- Mover um trilho inclui as peças fixadas nele.
- Ocultar a caixa oculta sua montagem. Excluir a caixa exclui sua montagem, com opção de desfazer.
- A seleção por arraste dentro da caixa seleciona as peças. Para mover a caixa, use sua borda ou **Mover caixa**.
- **Organizar peças da caixa** procura posições livres, priorizando trilhos para equipamentos DIN. Peças que não couberem mantêm sua posição.
- Ligações entre peças da mesma caixa ficam na área útil e preferem pistas separadas nas canaletas. Ligações externas podem sair da caixa.

## Exemplo

Use **Abrir** para importar `src/examples/organized-panel.json`. Ele mostra uma caixa de 400 × 300 × 180 mm, trilho, canaleta, disjuntor, contator, fonte de 12 V, regulador e Arduino. As quatro ligações ilustram a distribuição DC até o regulador e a placa. A proteção AC e o circuito do contator ficam sem fiação neste exemplo de organização.

## Verificação

`node tests/enclosure-layout.test.cjs`, `node tests/enclosure-routing.test.cjs` e `python tests/enclosure_ui.py` verificam escala física, pinos, limites, encaixe DIN, roteamento, hierarquia, seleção, desfazer e persistência. O teste de interface usa Playwright e Microsoft Edge.
