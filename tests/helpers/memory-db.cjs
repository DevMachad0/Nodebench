function equal(a, b) { return String(a) === String(b); }
function matches(row, filter) {
  return Object.entries(filter).every(([key, value]) => {
    if (key === '$or') return value.some(v => matches(row, v));
    if (value instanceof RegExp) return value.test(row[key]);
    if (value?.$gt) return row[key] > value.$gt;
    if (value?.$in) return value.$in.some(v => equal(v, row[key]));
    if (Array.isArray(row[key])) return row[key].some(v => equal(v, value));
    return equal(row[key], value);
  });
}
function memoryDb(seed = {}) {
  const collections = new Map(Object.entries(seed));
  return { collections, collection(name) {
    if (!collections.has(name)) collections.set(name, []);
    const rows = collections.get(name);
    return {
      async findOne(filter) { return rows.find(r => matches(r, filter)) ?? null; },
      async countDocuments(filter = {}) { return rows.filter(r => matches(r, filter)).length; },
      find(filter = {}) {
        let result = rows.filter(r => matches(r, filter));
        const cursor = { sort() { return cursor; }, skip(n) { result = result.slice(n); return cursor; },
          limit(n) { result = result.slice(0, n); return cursor; }, async toArray() { return result; } };
        return cursor;
      },
      async insertOne(record) { rows.push(record); return { insertedId: record._id }; },
      async updateOne(filter, changes) { const row = rows.find(r => matches(r, filter)); if (row) Object.assign(row, changes.$set); return { matchedCount: row ? 1 : 0 }; },
      async deleteOne(filter) { const index = rows.findIndex(r => matches(r, filter)); if (index >= 0) rows.splice(index, 1); },
    };
  } };
}

module.exports = { memoryDb };
