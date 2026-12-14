// A peça define desenho e terminais no mesmo sistema de coordenadas.
const parts = Object.create(null);
const models = Object.create(null);

class BoardDrawing {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.elements = [];
    this.pins = [];
  }
  rect(x, y, w, h, fill, rx = 0) {
    this.elements.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`,
    );
  }
  circle(x, y, r, fill) {
    this.elements.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`);
  }
  line(x, y, u, v, color, width = 1) {
    this.elements.push(
      `<path d="M${x} ${y}L${u} ${v}" stroke="${color}" stroke-width="${width}"/>`,
    );
  }
  text(x, y, label, size = 7, color = "#e6efec", anchor = "start") {
    this.elements.push(
      `<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" font-weight="600" text-anchor="${anchor}" fill="${color}">${label}</text>`,
    );
  }
  board(fill) {
    this.rect(1, 1, this.width - 2, this.height - 2, "#182423", 7);
    this.rect(2, 2, this.width - 4, this.height - 5, fill, 6);
  }
  hole(x, y) {
    this.circle(x, y, 4.4, "#b6aa82");
    this.circle(x, y, 2.8, "#171b1c");
  }
  pin(index, name, x, y, style = "socket") {
    this.pins[index] = [name, (100 * x) / this.width, (100 * y) / this.height];
    if (style === "terminal") {
      this.circle(x, y, 5.6, "#9bb9c3");
      this.circle(x, y, 4.5, "#d8d9c6");
      this.line(x - 2.6, y + 2.6, x + 2.6, y - 2.6, "#43575b", 1.6);
    } else if (style === "post") {
      this.rect(x - 3, y - 3, 6, 6, "#202426", 1);
      this.rect(x - 1.5, y - 1.5, 3, 3, "#e4ca83");
    } else if (style === "bread") {
      this.rect(x - 1.6, y - 1.6, 3.2, 3.2, "#a9aaa3", 0.5);
      this.rect(x - 1, y - 0.9, 2, 2, "#363b3c", 0.25);
    } else {
      this.rect(x - 4.5, y - 4.4, 9, 8.8, "#171e21", 0.5);
      this.line(x - 4, y - 4, x + 4, y - 4, "#4c5252", 0.6);
      this.rect(x - 1.8, y - 1.8, 3.6, 3.6, "#807e70");
      this.rect(x - 1.2, y - 1.1, 2.4, 2.4, "#101617");
    }
  }
  chip(x, y, w, h, label) {
    for (let i = 3; i < w - 2; i += 4) {
      this.rect(x + i, y - 3, 1.8, h + 6, "url(#metal)");
    }
    if (w < 65)
      for (let i = 3; i < h - 2; i += 3.5)
        this.rect(x - 3, y + i, w + 6, 1.6, "url(#metal)", 0.3);
    this.rect(x - 0.6, y - 0.6, w + 1.2, h + 1.2, "#12191d", 1.5);
    this.rect(x, y, w, h, "url(#chip)", 1.2);
    this.circle(x + 4, y + 4, 1.2, "#7c8284");
    this.text(
      x + w / 2,
      y + h * 0.58,
      label,
      Math.min(7, w / 7),
      "#bec6c6",
      "middle",
    );
  }
  usb(x, y, w, h) {
    this.rect(x, y, w, h, "url(#metal)", 2);
    this.rect(x + 2, y + 2, w - 4, h - 5, "url(#metal)", 2);
    this.rect(x + 2, y + 4, 3, h - 9, "#75838a");
    this.rect(x + w - 5, y + 3, 2, h - 6, "#a7b3b6");
  }
  jack(x, y) {
    this.rect(x, y, 31, 21, "#101518", 3);
    this.rect(x + 2, y + 2, 25, 5, "#394346", 2);
    this.rect(x, y, 5, 21, "#222829", 1);
  }
  relay(x, y, w, h) {
    this.rect(x + 1, y + 2, w + 1, h, "#153a58", 2);
    this.rect(x, y, w, h, "url(#relay)", 2);
    this.rect(x + 2, y + 2, w - 4, h - 5, "#2384bd", 1);
    this.line(x + 3, y + 3, x + w - 3, y + 3, "#56aad8", 0.8);
    this.text(x + w / 2, y + h * 0.22, "SONGLE", w * 0.12, "#f2f3e8", "middle");
    this.text(x + 5, y + h * 0.4, "10A 250VAC  10A 125VAC", w * 0.055);
    this.text(x + 5, y + h * 0.53, "10A 30VDC   10A 28VDC", w * 0.055);
    this.text(
      x + w / 2,
      y + h * 0.72,
      "SRD-05VDC-SL-C",
      w * 0.079,
      "#fff",
      "middle",
    );
    this.text(x + 5, y + h * 0.88, "CQC   CE    5V DC", w * 0.065);
  }
  smd(x, y, label = "", vertical = false, body = "#b5a082") {
    this.elements.push(
      `<g transform="translate(${x} ${y}) rotate(${vertical ? 90 : 0})">`,
    );
    this.rect(-4, -2, 8, 4, "url(#metal)", 0.5);
    this.rect(-2.5, -2, 5, 4, body, 0.3);
    if (label) this.text(0, 1, label, 2.2, "#e3e1d9", "middle");
    this.elements.push("</g>");
  }
  capacitor(x, y, r = 6) {
    this.circle(x + 1, y + 1, r + 1, "#102a30");
    this.circle(x, y, r, "#222d33");
    this.circle(x, y, r - 1, "url(#metal)");
    this.circle(x, y, r - 2, "#cbd1cd");
    this.line(x - r + 2, y, x + r - 2, y, "#858e8e", 0.6);
    this.line(x, y - r + 2, x, y + r - 2, "#858e8e", 0.6);
    this.line(
      x - r * 0.65,
      y - r * 0.5,
      x - r * 0.65,
      y + r * 0.5,
      "#658d9a",
      1.5,
    );
  }
  crystal(x, y, w = 17, h = 7, frequency = "16.000") {
    this.rect(x - 1, y - 1, w + 2, h + 2, "#214b54", 2);
    this.rect(x, y, w, h, "url(#metal)", h / 2);
    this.text(x + w / 2, y + h * 0.65, frequency, 2.6, "#626d70", "middle");
  }
  led(x, y, color = "#b3cf55", label = "") {
    this.rect(x - 3, y - 2, 6, 4, "#c5c6bb", 0.5);
    this.rect(x - 1.8, y - 1.6, 3.6, 3.2, color, 0.4);
    if (label) this.text(x + 5, y + 2, label, 3.4);
  }
  button(x, y, w = 12, h = 12) {
    this.rect(x - 1, y - 1, w + 2, h + 2, "#10191b", 1);
    this.rect(x, y, w, h, "url(#metal)", 1);
    this.circle(x + w / 2, y + h / 2, Math.min(w, h) * 0.27, "#a66552");
  }
  image() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.width} ${this.height}" width="${this.width}" height="${this.height}"><defs><linearGradient id="metal" x2="1" y2=".25"><stop stop-color="#727d83"/><stop offset=".16" stop-color="#dbe0dd"/><stop offset=".45" stop-color="#b3bfc3"/><stop offset=".7" stop-color="#eff1e9"/><stop offset="1" stop-color="#89959b"/></linearGradient><linearGradient id="chip" x2=".6" y2="1"><stop stop-color="#394145"/><stop offset=".3" stop-color="#252b2e"/><stop offset="1" stop-color="#151c20"/></linearGradient><linearGradient id="relay" x2=".2" y2="1"><stop stop-color="#51a4d2"/><stop offset=".1" stop-color="#278ac4"/><stop offset="1" stop-color="#11619f"/></linearGradient><linearGradient id="shield" x2="1" y2=".8"><stop stop-color="#a5afb0"/><stop offset=".4" stop-color="#dce0d9"/><stop offset=".7" stop-color="#b6c0bd"/><stop offset="1" stop-color="#8e9c9a"/></linearGradient></defs>${this.elements.join("")}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  register(key, name, detail, category, displayWidth, prefix) {
    parts[key] = {
      ratio: this.width / this.height,
      pins: this.pins,
      image: this.image(),
    };
    models[key] = { name, detail, category, displayWidth, prefix };
  }
}
