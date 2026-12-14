function renderPassiveValues() {
  const nodes = selectedNodes(),
    panel = $("passivePanel");
  if (nodes.length !== 1 || !parts[nodes[0].key].valueKind) {
    panel.hidden = true;
    panel.replaceChildren();
    return;
  }
  panel.hidden = false;
  const node = nodes[0],
    part = parts[node.key],
    props = componentProperties(node),
    resistor = part.valueKind === "resistance";
  panel.innerHTML =
    '<form id="passiveValues"><label>Referência<input id="passiveReference" aria-label="Referência do componente" maxlength="80" required></label><label id="valueCaption" for="passiveValue"></label><div class="valueFields"><input id="passiveValue" type="number" step="any" min="0" required aria-label="Valor"><select id="passiveUnit" aria-label="Unidade"></select></div><div id="voltageField"><label>Tensão nominal (V)<input id="passiveVoltage" type="number" step="any" min="0" required></label></div><p id="valueError" role="alert"></p><button type="submit" class="applyValues">Aplicar valores</button></form>';
  $("passiveReference").value = displayName(node);
  $("valueCaption").textContent = resistor ? "Resistência" : "Capacitância";
  const units = resistor
    ? [
        [1, "Ω"],
        [1e3, "kΩ"],
        [1e6, "MΩ"],
      ]
    : [
        [1e-12, "pF"],
        [1e-9, "nF"],
        [1e-6, "µF"],
        [1e-3, "mF"],
        [1, "F"],
      ];
  const preferred =
    [...units]
      .reverse()
      .find(([factor]) => props.value >= factor * 0.999999999) || units[0];
  for (const [factor, label] of units) {
    const option = document.createElement("option");
    option.value = factor;
    option.textContent = label;
    $("passiveUnit").append(option);
  }
  $("passiveUnit").value = preferred[0];
  $("passiveValue").value = Number(
    (props.value / preferred[0]).toPrecision(10),
  );
  if (part.adjustable) {
    const field = document.createElement("div");
    field.className = "positionField";
    field.innerHTML =
      '<label for="potPosition">Posição do cursor <output id="potPercent"></output></label><input id="potPosition" type="range" min="0" max="100" step="1"><p id="potResistances"></p>';
    $("voltageField").before(field);
    $("potPosition").value = props.position;
    function updatePositionDisplay() {
      const position = Number($("potPosition").value),
        total =
          $("passiveValue").valueAsNumber * Number($("passiveUnit").value);
      $("potPercent").textContent = position + "%";
      $("potResistances").textContent =
        Number.isFinite(total) && total > 0
          ? "1–2: " +
            formatComponentValue((total * position) / 100, "resistance") +
            " · 2–3: " +
            formatComponentValue(total * (1 - position / 100), "resistance")
          : "";
    }
    $("potPosition").oninput = updatePositionDisplay;
    $("passiveValue").oninput = updatePositionDisplay;
    $("passiveUnit").onchange = updatePositionDisplay;
    $("potPosition").onchange = () => {
      // Commit the form once at release, keeping undo as one action per adjustment.
      $("passiveValues").requestSubmit();
    };
    updatePositionDisplay();
  }
  $("voltageField").hidden = resistor;
  $("passiveVoltage").disabled = resistor;
  if (!resistor) $("passiveVoltage").value = props.voltage;
  $("passiveValues").onsubmit = (e) => {
    e.preventDefault();
    const properties = {
      ...props,
      value: $("passiveValue").valueAsNumber * Number($("passiveUnit").value),
    };
    if (!resistor) properties.voltage = $("passiveVoltage").valueAsNumber;
    if (part.adjustable) properties.position = Number($("potPosition").value);
    const reference = $("passiveReference").value.trim();
    if (!reference || !validComponentProperties({ ...node, properties })) {
      $("valueError").textContent =
        "Informe uma referência e valores positivos e finitos.";
      return;
    }
    if (
      reference === displayName(node) &&
      Object.keys(properties).every((key) => properties[key] === props[key])
    )
      return;
    remember();
    node.label = reference;
    node.properties = properties;
    save();
    hint("Referência e valores atualizados");
  };
}
function editPassiveValues() {
  showLayers(true);
  renderPassiveValues();
  if (!$("passivePanel").hidden) {
    $("passivePanel").scrollIntoView({ block: "nearest" });
    $("passiveValue").focus();
    $("passiveValue").select();
  }
}
$("editValues").onclick = editPassiveValues;
