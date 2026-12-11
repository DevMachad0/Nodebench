// Shared molded housing and screw terminals for DIN-rail equipment.
class PanelDrawing extends BoardDrawing {
  enclosure(fill = "#dedfd7") {
    this.rect(2, 2, this.width - 4, this.height - 4, "#596163", 3);
    this.rect(3, 2, this.width - 7, this.height - 7, fill, 3);
    this.rect(5, 4, this.width - 12, this.height - 12, "#ecece4", 2);
    this.rect(this.width - 9, 6, 4, this.height - 15, "#b7bcb6", 1);
    for (let x = 10; x < this.width - 10; x += 7) {
      this.rect(x, 35, 2, 8, "#c4c9c1", 0.6);
      this.rect(x, this.height - 43, 2, 8, "#c4c9c1", 0.6);
    }
    this.rect(this.width / 2 - 9, this.height - 6, 18, 5, "#686e69", 1);
  }
  screw(index, name, x, y, color = "#333d3e") {
    this.rect(x - 10, y - 9, 20, 18, color, 2);
    this.pin(index, name, x, y, "terminal");
  }
  contactSymbol(x, y, label) {
    this.line(x, y, x, y + 6, "#586561", 0.7);
    this.line(x, y + 6, x + 5, y + 13, "#586561", 0.7);
    this.line(x, y + 15, x, y + 21, "#586561", 0.7);
    this.circle(x, y + 6, 0.9, "#586561");
    this.circle(x, y + 15, 0.9, "#586561");
    this.text(x + 8, y + 12, label, 3.5, "#586561");
  }
}
