// Orthogonal routes reserve separate channels for each visible wire.
const wireChannelSpacing = 12;
function wireSegments(points, spacing = wireChannelSpacing) {
  const segments = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    if (a[0] !== b[0] || a[1] !== b[1])
      segments.push({ a, b, horizontal: a[1] === b[1], spacing });
  }
  return segments;
}
function routeConflict(points, reserved, spacing = wireChannelSpacing) {
  let cost = 0;
  for (const next of wireSegments(points, spacing))
    for (const prior of reserved) {
      if (next.horizontal === prior.horizontal) {
        const axis = next.horizontal ? 0 : 1,
          cross = 1 - axis;
        const overlap =
          Math.min(
            Math.max(next.a[axis], next.b[axis]),
            Math.max(prior.a[axis], prior.b[axis]),
          ) -
          Math.max(
            Math.min(next.a[axis], next.b[axis]),
            Math.min(prior.a[axis], prior.b[axis]),
          );
        const distance = Math.abs(next.a[cross] - prior.a[cross]);
        const clearance = Math.max(
          next.spacing,
          prior.spacing ?? wireChannelSpacing,
        );
        if (overlap > 0.01 && distance < clearance) {
          cost +=
            distance < 0.01 ? 100000 + overlap : 200 * (clearance - distance);
        }
      } else {
        const horizontal = next.horizontal ? next : prior,
          vertical = next.horizontal ? prior : next;
        const x = vertical.a[0],
          y = horizontal.a[1];
        if (
          x > Math.min(horizontal.a[0], horizontal.b[0]) + 0.01 &&
          x < Math.max(horizontal.a[0], horizontal.b[0]) - 0.01 &&
          y > Math.min(vertical.a[1], vertical.b[1]) + 0.01 &&
          y < Math.max(vertical.a[1], vertical.b[1]) - 0.01
        )
          cost += 400;
      }
    }
  return cost;
}
function routeWire(
  start,
  end,
  reserved,
  obstacles = [],
  spacing = wireChannelSpacing,
) {
  const [x, y] = start,
    [u, v] = end;
  const candidates = [];
  // Prefer routing across the free gap between the two connector rows.
  for (let offset = 0; offset <= 32; offset++) {
    for (const sign of offset === 0 ? [1] : [-1, 1]) {
      const delta = offset * spacing * sign;
      const laneY = (y + v) / 2 + delta,
        laneX = (x + u) / 2 + delta;
      candidates.push([start, [x, laneY], [u, laneY], end]);
      candidates.push([start, [laneX, y], [laneX, v], end]);
    }
  }
  candidates.sort((a, b) => routeLength(a) - routeLength(b));
  let best = candidates[0],
    bestCost = Infinity;
  for (const points of candidates) {
    if (!clearWirePath(points, obstacles)) continue;
    const conflict = routeConflict(points, reserved, spacing);
    if (conflict === 0) return points;
    const cost = conflict + routeLength(points) * 0.01;
    if (cost < bestCost) {
      bestCost = cost;
      best = points;
    }
  }
  if (obstacles.length)
    return obstacleRoute(start, end, reserved, obstacles, spacing);
  return best;
}
function routeLength(points) {
  return points
    .slice(1)
    .reduce(
      (length, point, i) =>
        length +
        Math.abs(point[0] - points[i][0]) +
        Math.abs(point[1] - points[i][1]),
      0,
    );
}
function simplifyWirePath(points) {
  const result = [];
  for (const point of points) {
    const last = result.at(-1);
    if (last && last[0] === point[0] && last[1] === point[1]) continue;
    if (result.length >= 2) {
      const a = result.at(-2),
        b = result.at(-1);
      if (
        (a[0] === b[0] && b[0] === point[0]) ||
        (a[1] === b[1] && b[1] === point[1])
      )
        result.pop();
    }
    if (!result.length || result.at(-1)[0] !== point[0] || result.at(-1)[1] !== point[1])
      result.push(point);
  }
  return result;
}
// Erase closed excursions, including intersections in the middle of a segment.
// Joining independently routed legs must never leave a spur or a loop.
function cleanWireRoute(points) {
  let result = [];
  for (const point of simplifyWirePath(points)) {
    const last = result.at(-1);
    if (last) {
      for (let i = 0; i < result.length - 2; i++) {
        const a = result[i], b = result[i + 1];
        const horizontal = last[1] === point[1];
        if (horizontal === (a[1] === b[1])) continue;
        const cross = horizontal ? [a[0], point[1]] : [point[0], a[1]];
        const between = (p, u, v) => p >= Math.min(u, v) - 0.001 && p <= Math.max(u, v) + 0.001;
        if (between(cross[0], last[0], point[0]) && between(cross[1], last[1], point[1]) &&
            between(cross[0], a[0], b[0]) && between(cross[1], a[1], b[1])) {
          result = result.slice(0, i + 1);
          result.push(cross);
          break;
        }
      }
    }
    result.push(point);
    result = simplifyWirePath(result);
  }
  return result;
}
function wirePath(points) {
  return simplifyWirePath(points)
    .map(([x, y], i) => (i ? "L " : "M ") + x + " " + y)
    .join(" ");
}
// Move a whole orthogonal segment, keeping both terminal exits fixed.
function moveWireSegment(points, index, delta) {
  const moved = points.map((point) => [...point]);
  const axis = points[index][1] === points[index + 1][1] ? 1 : 0;
  moved[index][axis] += delta;
  moved[index + 1][axis] += delta;
  if (index === 0) moved.unshift([...points[0]]);
  if (index + 1 === points.length - 1) moved.push([...points.at(-1)]);
  return simplifyWirePath(moved);
}
// Segment interiors must remain outside component keep-out rectangles.
function segmentHitsComponent(a, b, box) {
  // Clip against the open rectangle, allowing a path along its outer boundary.
  const epsilon = 0.001;
  let low = 0,
    high = 1;
  for (let axis = 0; axis < 2; axis++) {
    const start = a[axis],
      delta = b[axis] - start;
    const min = (axis === 0 ? box.x : box.y) + epsilon;
    const max = (axis === 0 ? box.x + box.width : box.y + box.height) - epsilon;
    if (Math.abs(delta) < epsilon) {
      if (start <= min || start >= max) return false;
      continue;
    }
    const t1 = (min - start) / delta,
      t2 = (max - start) / delta;
    low = Math.max(low, Math.min(t1, t2));
    high = Math.min(high, Math.max(t1, t2));
    if (low >= high) return false;
  }
  return high > 0 && low < 1;
}
function clearWirePath(points, obstacles) {
  return wireSegments(points).every(({ a, b }) =>
    obstacles.every((box) => !segmentHitsComponent(a, b, box)),
  );
}
function obstacleRoute(
  start,
  end,
  reserved,
  obstacles,
  spacing = wireChannelSpacing,
  ducts = [],
) {
  const xs = new Set([start[0], end[0]]),
    ys = new Set([start[1], end[1]]);
  for (const [x, y] of [start, end])
    for (const delta of [-spacing, spacing]) {
      xs.add(x + delta);
      ys.add(y + delta);
    }
  for (const box of obstacles) {
    xs.add(box.x);
    xs.add(box.x + box.width);
    ys.add(box.y);
    ys.add(box.y + box.height);
  }
  // Duct edges and parallel centre lanes join the same orthogonal routing grid.
  // Discounting travel inside a duct also supports intersections between ducts.
  for (const box of ducts) {
    xs.add(box.x);
    xs.add(box.x + box.width);
    ys.add(box.y);
    ys.add(box.y + box.height);
    const horizontal = box.width >= box.height;
    const low = horizontal ? box.y : box.x;
    const across = horizontal ? box.height : box.width;
    const axis = horizontal ? ys : xs;
    const centre = low + across / 2;
    const available = Math.max(0, across / 2 - 3);
    axis.add(centre);
    for (let step = 1; step <= 5 && step * spacing <= available; step++) {
      axis.add(centre - step * spacing);
      axis.add(centre + step * spacing);
    }
  }
  // Existing wire lanes supply additional parallel channels.
  for (const segment of reserved) {
    if (segment.horizontal) {
      ys.add(
        segment.a[1] - Math.max(spacing, segment.spacing ?? wireChannelSpacing),
      );
      ys.add(
        segment.a[1] + Math.max(spacing, segment.spacing ?? wireChannelSpacing),
      );
    } else {
      xs.add(
        segment.a[0] - Math.max(spacing, segment.spacing ?? wireChannelSpacing),
      );
      xs.add(
        segment.a[0] + Math.max(spacing, segment.spacing ?? wireChannelSpacing),
      );
    }
  }
  const xValues = [...xs].sort((a, b) => a - b),
    yValues = [...ys].sort((a, b) => a - b);
  const width = xValues.length,
    height = yValues.length;
  const startX = xValues.indexOf(start[0]),
    startY = yValues.indexOf(start[1]);
  const endX = xValues.indexOf(end[0]),
    endY = yValues.indexOf(end[1]);
  const heap = [],
    costs = new Map(),
    previous = new Map();
  function push(item) {
    let i = heap.length;
    heap.push(item);
    while (i) {
      const parent = (i - 1) >> 1;
      if (heap[parent].cost <= item.cost) break;
      heap[i] = heap[parent];
      i = parent;
    }
    heap[i] = item;
  }
  function pop() {
    const first = heap[0],
      last = heap.pop();
    if (heap.length) {
      let i = 0;
      while (i * 2 + 1 < heap.length) {
        let child = i * 2 + 1;
        if (child + 1 < heap.length && heap[child + 1].cost < heap[child].cost)
          child++;
        if (heap[child].cost >= last.cost) break;
        heap[i] = heap[child];
        i = child;
      }
      heap[i] = last;
    }
    return first;
  }
  const key = (x, y, d) => (y * width + x) * 3 + d;
  const first = key(startX, startY, 0);
  costs.set(first, 0);
  push({ x: startX, y: startY, d: 0, cost: 0, key: first });
  while (heap.length) {
    const current = pop();
    if (current.cost !== costs.get(current.key)) continue;
    if (current.x === endX && current.y === endY) {
      const points = [];
      let cursor = current.key;
      while (cursor !== undefined) {
        const cell = Math.floor(cursor / 3);
        points.push([xValues[cell % width], yValues[Math.floor(cell / width)]]);
        cursor = previous.get(cursor);
      }
      return points.reverse();
    }
    for (const [dx, dy, d] of [
      [-1, 0, 1],
      [1, 0, 1],
      [0, -1, 2],
      [0, 1, 2],
    ]) {
      const x = current.x + dx,
        y = current.y + dy;
      if (x < 0 || x >= width || y < 0 || y >= height) continue;
      const a = [xValues[current.x], yValues[current.y]],
        b = [xValues[x], yValues[y]];
      if (!clearWirePath([a, b], obstacles)) continue;
      const cost =
        current.cost +
        routeLength([a, b]) * ductRouteCostFactor(a, b, ducts) +
        routeConflict([a, b], reserved, spacing) +
        (current.d && current.d !== d ? 10 : 0);
      const next = key(x, y, d);
      if (cost >= (costs.get(next) ?? Infinity)) continue;
      costs.set(next, cost);
      previous.set(next, current.key);
      push({ x, y, d, cost, key: next });
    }
  }
  return [];
}
function routingObstacles() {
  return project.nodes
    .filter(
      (n) =>
        (typeof visibleInLayout === "function"
          ? visibleInLayout(n)
          : !n.hidden) &&
        !(typeof mechanicalKind === "function" && mechanicalKind(n)) &&
        !parts[n.key].annotation &&
        n.key !== "bread" &&
        n.key !== "bread-legacy",
    )
    .map((n) => {
      const b = typeof visualBounds === "function" ? visualBounds(n) : bounds(n),
        margin =
          4 *
          (typeof visualScale === "function"
            ? visualScale(n)
            : (n.sizeScale ?? 1));
      return {
        id: n.id,
        x: b.x - margin,
        y: b.y - margin,
        width: b.width + margin * 2,
        height: b.height + margin * 2,
      };
    });
}
function segmentInDuct(a, b, ducts) {
  return ducts.some(
    (box) =>
      a[0] >= box.x - 0.001 &&
      b[0] >= box.x - 0.001 &&
      a[0] <= box.x + box.width + 0.001 &&
      b[0] <= box.x + box.width + 0.001 &&
      a[1] >= box.y - 0.001 &&
      b[1] >= box.y - 0.001 &&
      a[1] <= box.y + box.height + 0.001 &&
      b[1] <= box.y + box.height + 0.001,
  );
}
function ductRouteCostFactor(a, b, ducts) {
  let factor = 1;
  for (const box of ducts) {
    if (!segmentInDuct(a, b, [box])) continue;
    const horizontal = box.width >= box.height;
    if (horizontal ? a[1] !== b[1] : a[0] !== b[0]) continue;
    const centre = horizontal ? box.y + box.height / 2 : box.x + box.width / 2;
    const half = (horizontal ? box.height : box.width) / 2;
    const distance = Math.abs((horizontal ? a[1] : a[0]) - centre);
    // Centre lanes are preferred, rather than drawing along the plastic edge.
    factor = Math.min(factor, 0.15 + 0.6 * (distance / Math.max(1, half)) ** 2);
  }
  return factor;
}
function commonWireEnclosure(wire) {
  if (typeof enclosureFor !== "function") return null;
  const start = project.nodes.find((node) => node.id === wire.a),
    end = project.nodes.find((node) => node.id === wire.b);
  const a = start && enclosureFor(start),
    b = end && enclosureFor(end);
  return a && b && a.id === b.id ? a : null;
}
function enclosureRoutingWalls(enclosure) {
  if (!enclosure || typeof enclosureInterior !== "function") return [];
  const box = enclosureInterior(enclosure);
  const pad = Math.max(10000, box.width * 10, box.height * 10);
  return [
    {
      x: box.x - pad,
      y: box.y - pad,
      width: pad,
      height: box.height + pad * 2,
    },
    {
      x: box.x + box.width,
      y: box.y - pad,
      width: pad,
      height: box.height + pad * 2,
    },
    { x: box.x, y: box.y - pad, width: box.width, height: pad },
    { x: box.x, y: box.y + box.height, width: box.width, height: pad },
  ];
}
function enclosureRoutingDucts(enclosure) {
  return availableWireDucts(enclosure).map(bounds);
}
function availableWireDucts(enclosure) {
  if (typeof mechanicalKind !== "function") return [];
  return project.nodes
    .filter((node) => {
      if (mechanicalKind(node) !== "duct") return false;
      if (
        typeof visibleInLayout === "function"
          ? !visibleInLayout(node)
          : node.hidden
      )
        return false;
      return !enclosure || enclosureFor(node)?.id === enclosure.id;
    });
}
function routeThroughDuct(start, end, duct, reserved, obstacles, spacing) {
  const box = bounds(duct), horizontal = box.width >= box.height;
  const axis = horizontal ? 0 : 1, cross = 1 - axis;
  const low = horizontal ? box.x : box.y;
  const length = horizontal ? box.width : box.height;
  const centre = horizontal ? box.y + box.height / 2 : box.x + box.width / 2;
  const half = (horizontal ? box.height : box.width) / 2;
  let best = [], bestCost = Infinity;
  for (const offset of [0, -1, 1, -2, 2, -3, 3]) {
    const lane = centre + offset * spacing;
    if (Math.abs(offset * spacing) > half - 2) continue;
    const clamp = (value) => Math.max(low + 2, Math.min(low + length - 2, value));
    const entry = [...start], exit = [...end];
    entry[axis] = clamp(start[axis]); exit[axis] = clamp(end[axis]);
    entry[cross] = exit[cross] = lane;
    // Connections perpendicular to a duct still travel through a visible section.
    if (Math.abs(entry[axis] - exit[axis]) < spacing) {
      exit[axis] = clamp(entry[axis] + (entry[axis] < low + length / 2 ? 1 : -1) * Math.min(length / 3, spacing * 2));
    }
    const middle = clearWirePath([entry, exit], obstacles) ? [entry, exit]
      : obstacleRoute(entry, exit, reserved, obstacles, spacing, [box]);
    if (!middle.length) continue;
    const first = routeWire(start, entry, [], obstacles, spacing);
    const last = routeWire(exit, end, [], obstacles, spacing);
    if (!first.length || !last.length) continue;
    const points = cleanWireRoute([...first, ...middle.slice(1), ...last.slice(1)]);
    if (!wireSegments(points).some(({a, b}) => segmentInDuct(a, b, [box]) &&
        (horizontal ? a[1] === b[1] : a[0] === b[0]) && routeLength([a,b]) > 1)) continue;
    const cost = routeLength(points) + routeConflict(points, reserved, spacing);
    if (cost < bestCost) { best = points; bestCost = cost; }
  }
  return best;
}
function terminalAccess(id, index, obstacles) {
  const node = project.nodes.find((n) => n.id === id),
    pin = parts[node.key].pins[index];
  const [px, py] =
    typeof visualPoint === "function"
      ? visualPoint(node, pin[1], pin[2])
      : [pin[1], pin[2]];
  const [width, height] = size(node),
    x = (width * px) / 100,
    y = (height * py) / 100;
  // Approach the visible terminal edge; letterboxing is mounting clearance,
  // not a reason for a top-facing screw to escape through an adjacent device.
  const visual =
    typeof componentVisualBox === "function"
      ? componentVisualBox(node)
      : { x: 0, y: 0, width, height };
  const sides = [
    { distance: x - visual.x, dx: -1, dy: 0 },
    { distance: visual.x + visual.width - x, dx: 1, dy: 0 },
    { distance: y - visual.y, dx: 0, dy: -1 },
    { distance: visual.y + visual.height - y, dx: 0, dy: 1 },
  ];
  sides.sort((a, b) => a.distance - b.distance);
  const direction = parts[node.key].pinDirections?.[index];
  const side = direction ? { dx: direction[0], dy: direction[1] } : sides[0],
    angle = radians(node.rotation || 0);
  const dx = side.dx * Math.cos(angle) - side.dy * Math.sin(angle),
    dy = side.dx * Math.sin(angle) + side.dy * Math.cos(angle);
  const point = endpoint(id, index),
    box = obstacles.find((b) => b.id === id);
  if (!box) return { point, exit: point };
  // Keep the wire orthogonal in world coordinates, even for freely rotated parts.
  // Assign coordinates directly to avoid tiny diagonal segments from sin/cos rounding.
  let exit;
  if (Math.abs(dx) >= Math.abs(dy)) {
    exit = [dx >= 0 ? box.x + box.width : box.x, point[1]];
  } else {
    exit = [point[0], dy >= 0 ? box.y + box.height : box.y];
  }
  return { point, exit };
}
function routeConnection(wire, reserved, obstacles) {
  const enclosure = commonWireEnclosure(wire);
  if (enclosure)
    obstacles = [...obstacles, ...enclosureRoutingWalls(enclosure)];
  const a = terminalAccess(wire.a, wire.p, obstacles),
    b = terminalAccess(wire.b, wire.q, obstacles);
  if (
    obstacles.some(
      (box) =>
        (box.id !== wire.a && segmentHitsComponent(a.point, a.exit, box)) ||
        (box.id !== wire.b && segmentHitsComponent(b.point, b.exit, box)),
    )
  )
    return [];
  const ducts = enclosureRoutingDucts(enclosure),
    spacing = wireChannelSpacing * wireSizeFactor(wire);
  const assignedDuct = availableWireDucts(enclosure).find((node) => node.id === wire.ductId);
  if (assignedDuct && !wire.waypoints?.length) {
    const core = routeThroughDuct(a.exit, b.exit, assignedDuct, reserved, obstacles, spacing);
    return core.length ? [a.point, ...core, b.point] : [];
  }
  if (wire.waypoints?.length) {
    const stops = [a.exit, ...wire.waypoints, b.exit];
    const core = [a.exit];
    for (let i = 1; i < stops.length; i++) {
      const leg = routeWire(stops[i - 1], stops[i], [], obstacles, spacing);
      if (!leg.length) {
        // Moving a component over an old bend should not hide its connection.
        const fallback = routeWire(a.exit, b.exit, reserved, obstacles, spacing);
        return fallback.length ? [a.point, ...fallback, b.point] : [];
      }
      core.push(...leg.slice(1));
    }
    return [a.point, ...cleanWireRoute(core), b.point];
  }
  const core = ducts.length
    ? obstacleRoute(a.exit, b.exit, reserved, obstacles, spacing, ducts)
    : routeWire(a.exit, b.exit, reserved, obstacles, spacing);
  return core.length ? [a.point, ...core, b.point] : [];
}
