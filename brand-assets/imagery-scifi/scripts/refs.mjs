// Flattens the boards in scifi.config.json into one list of references.
// Each entry: { id, board, group, path, figma_node, about }.
export function allRefs(config) {
  const out = [];
  const add = (board, group, b) => {
    for (const [id, r] of Object.entries(b.refs)) {
      out.push({ id, board, group, path: `${b.path}/${r.file}`, figma_node: r.figma_node, about: r.about });
    }
  };
  add("character", "character", config.boards.character);
  for (const color of config.color.options) add("style", color, config.boards.style[color]);
  for (const [name, b] of Object.entries(config.boards.elements)) {
    if (typeof b === "object" && b.refs) add("elements", name, b);
  }
  return out;
}

export function findRef(config, id) {
  const r = allRefs(config).find((x) => x.id === id);
  if (!r) throw new Error(`Unknown reference "${id}"`);
  return r;
}
