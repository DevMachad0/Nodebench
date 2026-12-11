// Cada unidade do desenho corresponde a um milímetro da peça mecânica.
// As caixas são genéricas: as medidas do projeto não afirmam certificação IP.
class EnclosureDrawing extends BoardDrawing {
  constructor(width, height) {
    super(width, height);
    this.elements.push(
      '<defs><linearGradient id="case-wall" x2=".65" y2="1"><stop stop-color="#e8ece7"/><stop offset=".45" stop-color="#b9c4bf"/><stop offset="1" stop-color="#8f9d98"/></linearGradient><linearGradient id="case-floor" x2=".3" y2="1"><stop stop-color="#d9ded6"/><stop offset="1" stop-color="#bbc6bd"/></linearGradient><linearGradient id="duct-wall" x2="0" y2="1"><stop stop-color="#c7d1ce"/><stop offset=".5" stop-color="#7d8f8b"/><stop offset="1" stop-color="#aebdb7"/></linearGradient></defs>',
    );
  }

  enclosure() {
    const w = this.width,
      h = this.height;
    this.rect(0.5, 0.5, w - 1, h - 1, "#6e7e78", 6);
    this.rect(1, 1, w - 2, h - 3, "url(#case-wall)", 5.5);
    this.rect(3, 3, w - 6, h - 6, "#eff1e9", 4.5);
    this.rect(4.5, 4.5, w - 9, h - 9, "#889b91", 4);
    this.rect(5.2, 5.2, w - 10.4, h - 10.4, "#aebbb0", 3.5);
    this.rect(7.5, 7.5, w - 15, h - 15, "#84958b", 3);
    this.rect(10, 10, w - 20, h - 20, "url(#case-floor)", 2.5);
    this.rect(12, 12, w - 24, h - 24, "#cdd5c9", 1.5);
    this.line(13, 12.6, w - 13, 12.6, "#eef0e5", 0.5);
    this.line(12.6, 13, 12.6, h - 13, "#e8ece0", 0.5);
    this.line(13, h - 12.5, w - 13, h - 12.5, "#a2b1a4", 0.5);

    // Torres da tampa fora da área útil, sem conectores elétricos fictícios.
    for (const [x, y] of [
      [7.8, 7.8],
      [w - 7.8, 7.8],
      [7.8, h - 7.8],
      [w - 7.8, h - 7.8],
    ]) {
      this.circle(x, y, 4.4, "#dfe5db");
      this.circle(x, y, 3.1, "#a4b1a7");
      this.circle(x, y, 2.1, "#596a61");
      this.circle(x, y, 1, "#243b31");
    }
    this.text(w / 2, h - 4.5, `${w} × ${h} mm`, 3.4, "#41564b", "middle");
  }

  rail() {
    const w = this.width,
      h = this.height;
    this.rect(0.5, 1, w - 1, h - 2, "#647878", 0.7);
    this.rect(1, 0.4, w - 2, h - 1.2, "url(#metal)", 0.5);
    this.rect(1, 2, w - 2, 4.8, "#c5cecb", 0.3);
    this.rect(1, h - 6.8, w - 2, 4.8, "#9aa9a8", 0.3);
    this.rect(1.5, 7, w - 3, h - 14, "#adbcb9", 0.3);
    this.line(2, 7.5, w - 2, 7.5, "#f1f2ea", 0.7);
    this.line(2, h - 7.3, w - 2, h - 7.3, "#667d79", 0.8);
    // Oblongos de 15 × 6,2 mm, espaçados em 25 mm no trilho TS35.
    for (let x = 12.5; x <= w - 12.5; x += 25) {
      this.rect(x - 7.8, h / 2 - 3.4, 15.6, 6.8, "#d8e0d9", 3.4);
      this.rect(x - 7.5, h / 2 - 3.1, 15, 6.2, "#435955", 3.1);
    }
    this.text(w / 2, h - 2.5, "TS35 / 7.5", 3, "#536a64", "middle");
  }

  duct() {
    const w = this.width,
      h = this.height;
    this.rect(0.5, 0.5, w - 1, h - 1, "#82958d", 0.8);
    this.rect(1, 1, w - 2, h - 2, "#bdc9c1", 0.5);
    this.rect(1.2, 6, w - 2.4, h - 12, "#8faba1", 0.4);
    this.rect(2, 7, w - 4, h - 14, "#abc0b4", 0.4);
    for (let x = 2; x < w - 3; x += 6) {
      const width = Math.min(4, w - 1 - x);
      this.rect(x, 0.8, width, 5.5, "url(#duct-wall)", 0.5);
      this.rect(x, h - 6.3, width, 5.5, "url(#duct-wall)", 0.5);
      this.line(x + 0.3, 1.2, x + width - 0.3, 1.2, "#e6ece1", 0.4);
    }
    // Fundo e rasgos são mecânicos. Os fios passam no canal aberto.
    for (let x = 17; x < w - 10; x += 50) {
      this.rect(x - 3.2, h / 2 - 1.8, 6.4, 3.6, "#78958b", 1.8);
      this.rect(x - 2.5, h / 2 - 1, 5, 2, "#516e63", 1);
    }
    this.text(w - 9, h / 2 + 1.1, `${h} mm`, 3.2, "#49695b", "end");
  }
}

function registerMechanicalPart(key, name, detail, kind, dimensions, prefix) {
  const draw = (layout) => {
    const d = new EnclosureDrawing(layout.width, layout.height);
    d[kind === "enclosure" ? "enclosure" : kind === "rail" ? "rail" : "duct"]();
    return d;
  };
  const d = draw(dimensions);
  d.register(
    key,
    name,
    detail,
    "Caixas e montagem",
    dimensions.width * 2,
    prefix,
  );
  const part = parts[key];
  part.kind = kind;
  part.layoutDefaults = { ...dimensions };
  part.physicalSize = { ...dimensions };
  part.layoutImageFor = (layout) => draw({ ...dimensions, ...layout }).image();
  if (kind === "enclosure") {
    part.interiorFor = (layout) => ({
      x: 12,
      y: 12,
      width: layout.width - 24,
      height: layout.height - 24,
    });
    part.interior = part.interiorFor(dimensions);
  }
  models[key].keywords =
    kind === "enclosure"
      ? ["caixa", "eletrônica", "passagem", "painel", "organização", "gabinete"]
      : kind === "rail"
        ? ["trilho", "DIN", "TS35", "disjuntor", "contator", "montagem"]
        : ["canaleta", "fios", "cabos", "organização", "montagem"];
}
