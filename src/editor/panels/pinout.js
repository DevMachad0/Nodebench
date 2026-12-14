// Reference information belongs to the exact modeled variant of each board.
function showPinout() {
  const [node] = selectedNodes();
  if (!node || selectedNodes().length !== 1) return;
  const part = parts[node.key],
    info = part.documentation;
  dialog(
    '<h2 id="pinoutTitle"></h2><p id="pinoutVariant"></p><div id="pinoutNotes"></div><div id="pinoutSources"></div><h3>Terminais da peça</h3><div id="pinoutTerminals"></div>',
  );
  $("modal").classList.add("pinoutDialog");
  $("pinoutTitle").textContent =
    displayName(node) + " · " + models[node.key].name;
  $("pinoutVariant").textContent = info?.variant || models[node.key].detail;
  for (const note of info?.notes || []) {
    const p = document.createElement("p");
    p.textContent = note;
    $("pinoutNotes").append(p);
  }
  for (const source of info?.sources || []) {
    const p = document.createElement("p"),
      a = document.createElement("a");
    a.href = source.url;
    a.textContent = source.title;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    p.append(a);
    $("pinoutSources").append(p);
  }
  const table = document.createElement("table"),
    thead = document.createElement("thead");
  thead.innerHTML =
    "<tr><th>Terminal / sinal</th><th>Conexões internas / rotas de sinal</th><th>Outras peças conectadas</th></tr>";
  table.append(thead);
  const body = document.createElement("tbody");
  const connections = componentConnections(node),
    network = projectConnections(project);
  part.pins.forEach(([name], index) => {
    const tr = document.createElement("tr");
    const group = connections.find((group) => group.includes(index));
    const others = group
      ?.filter((pin) => pin !== index)
      .map((pin) => part.pins[pin][0]);
    const external = network
      .contactsFor(node.id, index)
      .filter((contact) => contact.id !== node.id)
      .map((contact) => nameForId(contact.id) + " · " + contact.name);
    for (const text of [
      name,
      others?.join(", ") || "—",
      external.join(", ") || "—",
    ]) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    body.append(tr);
  });
  table.append(body);
  $("pinoutTerminals").append(table);
}
$("pinout").onclick = showPinout;
$("modal").addEventListener("close", () =>
  $("modal").classList.remove("pinoutDialog"),
);
