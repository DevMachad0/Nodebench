document.onkeydown = (e) => {
  if (
    e.target.matches("input,select,textarea") ||
    e.target.isContentEditable ||
    $("modal").open ||
    document.body.classList.contains("mode-workspace") ||
    $("projectDrawer")?.classList.contains("open")
  )
    return;
  const k = e.key.toLowerCase();
  if (wireEditGesture) {
    if (k === "escape") finishWireEdit(false);
    e.preventDefault();
    return;
  }
  if (e.ctrlKey || e.metaKey) {
    if (k === "a") {
      e.preventDefault();
      selectAll();
      return;
    }
    if (k === "c" && copyNodes()) {
      e.preventDefault();
      hint("Seleção copiada");
      return;
    }
    if (k === "v" && copied) {
      e.preventDefault();
      pasteNodes();
      return;
    }
    if (k === "z" || k === "y") {
      e.preventDefault();
      (k === "y" || e.shiftKey ? $("redo") : $("undo")).click();
    }
    return;
  }
  if (k === "f2") {
    e.preventDefault();
    renamePart();
    return;
  }
  if (k === "r") {
    rotateNodes();
    return;
  }
  if (k === "delete" || k === "backspace") {
    e.preventDefault();
    remove();
  } else if (k === "escape") {
    if (drag?.box) {
      picked = drag.prior;
      drag = null;
      $("marquee").hidden = true;
    } else picked = null;
    pending = null;
    render();
  } else if (k === "c" && picked?.wire !== undefined) {
    showLayers(true);
    $("recolor").click();
  } else if (k === "/") {
    e.preventDefault();
    document.querySelector("aside").classList.add("show");
    $("search").focus();
  } else if (k === "f") fit();
  else if (["v", "h", "w"].includes(k))
    setMode({ v: "select", h: "pan", w: "wire" }[k]);
};
