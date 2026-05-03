export const PROJECT_COLORS = [
  "#8B7E74", "#A0978C", "#9B8EA8", "#8A9B8F",
  "#A89B8C", "#7B8FA8", "#B09B9B", "#8FA89B",
  "#A8947A", "#9B8AA0", "#8CA89D", "#A0877B",
];

export function getRandomColor(): string {
  return PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)];
}
