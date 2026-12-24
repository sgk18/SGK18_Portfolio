// Pulls logo outlines out of react-icons and splits them into separate shapes,
// so each part of a logo can be coloured and moved on its own.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

function numbers(text, command) {
  if (command !== "a") return (text.match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) ?? []).map(Number);
  // Arc flags may be written without separators
  const out = [];
  let rest = text;
  while ((rest = rest.replace(/^[\s,]+/, ""))) {
    const flag = out.length % 7 === 3 || out.length % 7 === 4;
    const found = rest.match(flag ? /^[01]/ : /^[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/i);
    if (!found) break;
    out.push(Number(found[0]));
    rest = rest.slice(found[0].length);
  }
  return out;
}

export function split(d) {
  const shapes = [];
  let x = 0, y = 0, sx = 0, sy = 0, current = "";
  for (const [, letter, text] of d.matchAll(/([mlhvcsqtaz])([^mlhvcsqtaz]*)/gi)) {
    let command = letter.toLowerCase();
    const relative = letter === command;
    const all = numbers(text, command);
    if (command === "z") {
      current += "z";
      [x, y] = [sx, sy];
      continue;
    }
    for (let i = 0; i < all.length; i += ARGS[command]) {
      const a = all.slice(i, i + ARGS[command]);
      const ox = relative ? x : 0, oy = relative ? y : 0;
      if (command === "h") x = a[0] + ox;
      else if (command === "v") y = a[0] + oy;
      else {
        x = a[a.length - 2] + ox;
        y = a[a.length - 1] + oy;
      }
      if (command === "m") {
        if (current) shapes.push(current);
        current = `M${x} ${y}`;
        [sx, sy] = [x, y];
        command = "l";
      } else {
        if (current.endsWith("z")) {
          shapes.push(current);
          current = `M${sx} ${sy}`;
        }
        current += (relative ? command : command.toUpperCase()) + a.join(" ");
      }
    }
  }
  if (current) shapes.push(current);
  return shapes;
}

/** Returns { box: [x, y, w, h], shapes: [path, ...] } for a react-icons logo. */
export function logo(pack, name) {
  const node = require(`react-icons/${pack}`)[name]();
  const attr = node.props.attr ?? node.props;
  const found = [];
  const walk = (child) => {
    if (!child || typeof child !== "object") return;
    if (Array.isArray(child)) return child.forEach(walk);
    if (child.props?.d) found.push(child.props.d);
    walk(child.props?.children);
  };
  walk(node.props.children);
  return { box: attr.viewBox.split(/[\s,]+/).map(Number), shapes: found.flatMap(split) };
}
