// Display units and per-instance values used by the passive components.
function formatComponentValue(value, kind) {
  const units =
    kind === "resistance"
      ? [
          [1e6, "MΩ"],
          [1e3, "kΩ"],
          [1, "Ω"],
        ]
      : [
          [1, "F"],
          [1e-3, "mF"],
          [1e-6, "µF"],
          [1e-9, "nF"],
          [1e-12, "pF"],
        ];
  const [factor, unit] =
    units.find(([factor]) => value >= factor * 0.999999999) || units.at(-1);
  return Number((value / factor).toPrecision(6)) + " " + unit;
}
function componentProperties(node) {
  return { ...parts[node.key].defaults, ...node.properties };
}
function componentValueText(node) {
  const part = parts[node.key];
  if (!part.valueKind) return "";
  const props = componentProperties(node);
  return (
    formatComponentValue(props.value, part.valueKind) +
    (props.voltage ? " / " + props.voltage + " V" : "") +
    (part.adjustable ? " · " + props.position + "%" : "")
  );
}
function componentImage(node) {
  const part = parts[node.key];
  if (part.layoutImageFor) return part.layoutImageFor(layoutDimensions(node));
  if (part.configurationDefaults)
    return part.imageFor(boardConfiguration(node));
  return part.imageFor ? part.imageFor(componentProperties(node)) : part.image;
}
function validComponentProperties(node) {
  if (node.properties === undefined) return true;
  const part = parts[node.key],
    props = node.properties;
  if (
    !part.valueKind ||
    !props ||
    typeof props !== "object" ||
    Array.isArray(props)
  )
    return false;
  return Object.entries(props).every(
    ([key, value]) =>
      Object.hasOwn(part.defaults, key) &&
      Number.isFinite(value) &&
      (key === "position"
        ? value >= 0 && value <= 100
        : value > 0 && value <= 1e12),
  );
}
