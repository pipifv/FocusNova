"use client";

const iconPaths: Record<string, string> = {
  circle: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z",
  square: "M5 5h14v14H5z",
  triangle: "M12 3l9 17H3z",
  diamond: "M12 2l10 10-10 10L2 12z",
  hexagon: "M12 2l9 5.5v11L12 22l-9-5.5v-11z",
  star: "M12 2l3 6.5 7 1-5 5 1.5 7-6.5-3.5-6.5 3.5L7 14.5l-5-5 7-1z",
  heart: "M12 21C12 21 3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 13-9 13z",
  lightning: "M13 2L4 12h6l-2 10 9-10h-6l2-10z",
  book: "M4 6h16v12H4z M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2 M9 4v14",
  code: "M8 7l-5 5 5 5 M16 7l5 5-5 5 M13 3l-2 18",
  brush: "M2 17a3 3 0 0 0 6 0c0-2-3-5-3-5s-3 3-3 5z M14 3C11 5 8 9 8 13a4 4 0 0 0 4 4c4 0 8-3 10-6",
  music: "M9 18V5l12-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
  bulb: "M9 21h6 M10 17h4 M12 2a7 7 0 0 0-7 7c0 2.4 1.2 4.5 3 5.7V17h8v-2.3c1.8-1.3 3-3.3 3-5.7a7 7 0 0 0-7-7z",
  target: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2",
  flame: "M12 21c4-4 6-7 6-11a6 6 0 0 0-12 0c0 4 2 7 6 11z M12 21V11",
  leaf: "M5 21c4.5-4.5 12-5 17-11 0 6-2 10-6 14C12 25 3 21 5 21z",
  compass: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z",
};

interface ProjectIconProps {
  name: string;
  color?: string;
  size?: number;
  className?: string;
}

export function ProjectIcon({ name, color = "#6B6880", size = 24, className = "" }: ProjectIconProps) {
  const path = iconPaths[name];
  if (!path) {
    return (
      <span
        className={`inline-block rounded-full ${className}`}
        style={{ width: size, height: size, backgroundColor: color }}
      />
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={path} />
    </svg>
  );
}

export { iconPaths };
