function updateBoardConfiguration(node, configuration) {
  const part = parts[node.key];
  if (!part.validConfiguration?.(configuration)) return;
  const previous = boardConfiguration(node);
  if (
    previous.serialPort === configuration.serialPort &&
    previous.dip.every((value, i) => value === configuration.dip[i])
  )
    return;
  remember();
  node.configuration = structuredClone(configuration);
  picked = new Set([node.id]);
  pending = null;
  save();
}
function attachBoardControls(element, node) {
  const part = parts[node.key];
  if (!part.controlRegions) return;
  const baseWidth = models[node.key].displayWidth,
    baseHeight = baseWidth / part.ratio;
  for (const region of part.controlRegions) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "boardControl";
    button.dataset.kind = region.kind;
    if (region.kind === "dip") button.dataset.switch = region.index + 1;
    button.setAttribute(
      "aria-label",
      region.kind === "dip"
        ? "Chave DIP " +
            (region.index + 1) +
            " · " +
            part.switchDescriptions[region.index]
        : "Alternar serial do Mega entre 0 e 3",
    );
    const configuration = boardConfiguration(node);
    if (region.kind === "dip")
      button.setAttribute(
        "aria-pressed",
        String(configuration.dip[region.index]),
      );
    button.title = button.getAttribute("aria-label");
    const [left, top] = visualPoint(
      node,
      (region.x / baseWidth) * 100,
      (region.y / baseHeight) * 100,
    );
    const [right, bottom] = visualPoint(
      node,
      ((region.x + region.width) / baseWidth) * 100,
      ((region.y + region.height) / baseHeight) * 100,
    );
    Object.assign(button.style, {
      left: left + "%",
      top: top + "%",
      width: right - left + "%",
      height: bottom - top + "%",
    });
    button.onpointerdown = (e) => {
      if (mode === "pan") return;
      e.preventDefault();
      e.stopPropagation();
    };
    button.onclick = (e) => {
      if (mode === "pan") return;
      e.stopPropagation();
      const next = boardConfiguration(node);
      if (region.kind === "dip")
        next.dip[region.index] = !next.dip[region.index];
      else next.serialPort = next.serialPort === 3 ? 0 : 3;
      updateBoardConfiguration(node, next);
    };
    element.append(button);
  }
}
function renderBoardConfiguration() {
  const nodes = selectedNodes(),
    panel = $("boardPanel");
  if (nodes.length !== 1 || !parts[nodes[0].key].configurationDefaults) {
    panel.hidden = true;
    panel.replaceChildren();
    return;
  }
  panel.hidden = false;
  const node = nodes[0],
    part = parts[node.key],
    configuration = boardConfiguration(node),
    logic = part.logicFor(configuration);
  panel.innerHTML =
    '<h3>USB, Mega e ESP8266</h3><label for="boardPreset">Modo de conexão</label><select id="boardPreset"></select><div id="boardSwitches"></div><label for="boardUart">Serial do Mega ↔ ESP</label><select id="boardUart"><option value="0">Serial0 · D0 RX / D1 TX</option><option value="3">Serial3 · D15 RX / D14 TX</option></select><p id="boardBoot"></p><ul id="boardRoutes"></ul><div id="boardWarnings" role="status"></div><p class="boardHint">Clique nas chaves da placa ou ajuste pelo painel. A chave 8 é reservada.</p>';
  const make = (dip, serialPort = 3) => ({
    dip: Array.from({ length: 8 }, (_, i) => dip.includes(i + 1)),
    serialPort,
  });
  const presets = [
    ["usb-mega", "USB ↔ Mega", make([3, 4])],
    ["usb-esp", "USB ↔ ESP · monitor", make([5, 6])],
    ["flash-esp", "USB ↔ ESP · gravação", make([5, 6, 7])],
    ["mega-esp", "Mega Serial3 ↔ ESP", make([1, 2])],
    ["combined", "USB ↔ Mega + Serial3 ↔ ESP", make([1, 2, 3, 4])],
    ["isolated", "UARTs independentes", make([])],
  ];
  const custom = document.createElement("option");
  custom.value = "custom";
  custom.textContent = "Personalizado";
  $("boardPreset").append(custom);
  for (const [value, label] of presets) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    $("boardPreset").append(option);
  }
  $("boardPreset").value =
    presets.find(
      ([, , cfg]) =>
        cfg.serialPort === configuration.serialPort &&
        cfg.dip.every((value, i) => value === configuration.dip[i]),
    )?.[0] || "custom";
  $("boardPreset").onchange = (e) => {
    const preset = presets.find(([id]) => id === e.target.value);
    if (preset) updateBoardConfiguration(node, preset[2]);
  };
  for (let i = 0; i < 8; i++) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.switch = i + 1;
    button.textContent = i + 1 + " " + (configuration.dip[i] ? "ON" : "OFF");
    button.title = part.switchDescriptions[i];
    button.setAttribute("aria-pressed", String(configuration.dip[i]));
    button.onclick = () => {
      const next = boardConfiguration(node);
      next.dip[i] = !next.dip[i];
      updateBoardConfiguration(node, next);
    };
    $("boardSwitches").append(button);
  }
  $("boardUart").value = configuration.serialPort;
  $("boardUart").onchange = (e) => {
    const next = boardConfiguration(node);
    next.serialPort = Number(e.target.value);
    updateBoardConfiguration(node, next);
  };
  $("boardBoot").textContent = logic.gpio0Grounded
    ? "GPIO0 ligado ao GND · bootloader no próximo reset do ESP."
    : "GPIO0 sem aterramento pela DIP · boot normal do ESP conforme sua configuração.";
  const label = (terminal) =>
    typeof terminal === "number" ? part.pins[terminal][0] : terminal;
  if (!logic.routes.length) {
    const li = document.createElement("li");
    li.textContent = "Sem rotas UART ativadas.";
    $("boardRoutes").append(li);
  }
  for (const route of logic.routes) {
    const li = document.createElement("li");
    li.textContent =
      "DIP " +
      route.switch +
      " · " +
      label(route.from) +
      " ↔ " +
      label(route.to);
    $("boardRoutes").append(li);
  }
  for (const warning of logic.warnings) {
    const p = document.createElement("p");
    p.textContent = warning;
    $("boardWarnings").append(p);
  }
}
