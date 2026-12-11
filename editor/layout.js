function syncPanelLayout() {
  const compact = window.innerWidth < 1050;
  const library = document.querySelector("aside");
  const openLibrary = compact && library.classList.contains("show");
  const openLayers = compact && !$("layers").hidden;
  $("panelBackdrop").hidden = !(openLibrary || openLayers);
  $("lib").setAttribute("aria-expanded", String(!compact || openLibrary));
}
$("lib").onclick = () => {
  const library = document.querySelector("aside");
  library.classList.toggle("show");
  if (library.classList.contains("show")) showLayers(false);
  syncPanelLayout();
};
$("panelBackdrop").onclick = () => {
  document.querySelector("aside").classList.remove("show");
  showLayers(false);
  syncPanelLayout();
};
const compactLayout = window.matchMedia("(max-width:1049px)");
compactLayout.addEventListener("change", () => {
  document.querySelector("aside").classList.remove("show");
  showLayers(!compactLayout.matches);
  syncPanelLayout();
});
syncPanelLayout();
