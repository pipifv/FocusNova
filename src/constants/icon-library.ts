export const ICON_LIBRARY = ["📁","📚","✍️","💻","🎨","🏃","💼","🎵","🔬","🌍","📖","🎯","🧘","📊","🎮","💡","🛠️","📝","🗂️","🔧","🏠","❤️","⚡","🌟"];
export function getRandomIcon(): string { return ICON_LIBRARY[Math.floor(Math.random() * ICON_LIBRARY.length)]; }
