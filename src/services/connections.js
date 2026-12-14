// Connectivity describes conductive groups and documented signal routes, not voltages.
class ConnectionMap {
  constructor(groups = []) {
    this.parents = new Map();
    for (const group of groups) this.join(group);
  }
  root(value) {
    if (!this.parents.has(value)) this.parents.set(value, value);
    let root = value;
    while (this.parents.get(root) !== root) root = this.parents.get(root);
    while (this.parents.get(value) !== value) {
      const parent = this.parents.get(value);
      this.parents.set(value, root);
      value = parent;
    }
    return root;
  }
  join(values) {
    if (!values.length) return;
    const root = this.root(values[0]);
    for (const value of values) this.parents.set(this.root(value), root);
  }
  connected(a, b) {
    return this.root(a) === this.root(b);
  }
  groups(values = [...this.parents.keys()]) {
    const groups = new Map();
    for (const value of values) {
      const root = this.root(value);
      if (!groups.has(root)) groups.set(root, []);
      groups.get(root).push(value);
    }
    return [...groups.values()];
  }
}
function componentConnections(node) {
  const part = parts[node.key];
  return part.connectionsFor
    ? part.connectionsFor(boardConfiguration(node))
    : part.connections || [];
}
function projectConnections(value) {
  const graph = new ConnectionMap(),
    contacts = [];
  for (const node of value.nodes) {
    parts[node.key].pins.forEach(([name], index) =>
      contacts.push({ id: node.id, index, name, key: node.id + ":" + index }),
    );
    for (const group of componentConnections(node))
      graph.join(group.map((index) => node.id + ":" + index));
  }
  for (const wire of value.wires)
    graph.join([wire.a + ":" + wire.p, wire.b + ":" + wire.q]);
  const groups = new Map();
  for (const contact of contacts) {
    const root = graph.root(contact.key);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(contact);
  }
  return {
    contactsFor: (id, index) => groups.get(graph.root(id + ":" + index)) || [],
    connected: (a, p, b, q) => graph.connected(a + ":" + p, b + ":" + q),
  };
}
