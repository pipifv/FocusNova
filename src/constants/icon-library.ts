export const ICON_LIBRARY = [
  "circle", "square", "triangle", "diamond",
  "hexagon", "star", "heart", "lightning",
  "book", "code", "brush", "music",
  "globe", "gear", "bulb", "target",
  "clock", "flame", "leaf", "compass",
];

export function getRandomIcon(): string {
  return ICON_LIBRARY[Math.floor(Math.random() * ICON_LIBRARY.length)];
}
