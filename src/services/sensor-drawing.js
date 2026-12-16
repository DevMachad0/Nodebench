// Shared details for the explicitly labelled generic sensor modules.
class SensorDrawing extends BoardDrawing {
  header(names, y, start = 20, pitch = 22) {
    names.forEach((name, i) => {
      const x = start + i * pitch;
      this.text(x, y - 10, name, 5, "#e8ede4", "middle");
      this.rect(x - 1, y - 6, 2, 8, "url(#metal)");
      this.pin(i, name, x, y, "post");
    });
  }
  hallHead(x, y) {
    for (let i = 0; i < 3; i++) this.rect(x + 6 + i * 7, y + 14, 2, 16, "url(#metal)");
    this.rect(x, y, 28, 20, "#182126", 4);
    this.text(x + 14, y + 13, "49E", 6, "#c6d0c6", "middle");
  }
  adjuster(x, y) {
    this.rect(x, y, 29, 27, "#2476aa", 2);
    this.circle(x + 14, y + 13, 9, "#c9ccb9");
    this.line(x + 9, y + 18, x + 19, y + 8, "#5a665b", 2);
  }
}
