function boardConfiguration(node) {
  const defaults = parts[node.key].configurationDefaults;
  if (!defaults) return undefined;
  return structuredClone(node.configuration ?? defaults);
}
function validBoardConfiguration(node) {
  if (node.configuration === undefined) return true;
  const part = parts[node.key];
  return (
    !!part.validConfiguration && part.validConfiguration(node.configuration)
  );
}
