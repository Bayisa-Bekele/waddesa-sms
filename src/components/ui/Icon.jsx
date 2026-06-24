// src/components/ui/Icon.jsx
// A small, self-contained icon set so the project has zero dependency
// on an external icon library. Add new icons by adding a new <path>/shape
// entry to the ICONS map below — keep viewBox 0 0 24 24 for consistency.

const ICONS = {
  crown: <path d="M3 8l3 3 4-5 4 5 4-5 3 3-2 9H5L3 8z M5 19h14" />,
  'shield-star': <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z M12 9l.8 1.7 1.9.2-1.4 1.3.3 1.9-1.6-1-1.6 1 .3-1.9-1.4-1.3 1.9-.2L12 9z" />,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M14.5 9.5L13 13l-3.5 1.5L11 11l3.5-1.5z" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M16 8a3 3 0 110-6 M14 14.5c2.8.4 5 2.7 5 5.5" /></>,
  layers: <path d="M12 2l9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 17l9 5 9-5" />,
  sparkle: <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z" />,
  megaphone: <path d="M3 11v2a2 2 0 002 2h1l3 5V9l-3 5H5a2 2 0 00-2-2z M9 9l11-5v16L9 15 M19 10v4" />,
  radio: <><circle cx="12" cy="15" r="3" /><path d="M5 11l14-5 M3 19h18 M7 15h0 M17 15h0" /></>,
  leaf: <path d="M20 4C12 4 4 9 4 17c0 1.5 1.3 3 3 3 8 0 13-8 13-16zM7 17c4-1 8-5 9-9" />,
  'calendar-check': <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18 M8 3v4 M16 3v4 M9 15l2 2 4-4" /></>,
  flask: <path d="M9 2v6L4 19a2 2 0 002 3h12a2 2 0 002-3l-5-11V2 M9 2h6 M7 14h10" />,
  scale: <path d="M12 3v18 M5 7h14 M5 7l-3 6a4 4 0 008 0l-3-6 M19 7l-3 6a4 4 0 008 0l-3-6 M8 21h8" />,
  'map-pin': <><path d="M12 21s7-7.5 7-12a7 7 0 10-14 0c0 4.5 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
  'book-open': <path d="M12 6c-2-1.5-5-2-8-1v14c3-1 6-.5 8 1 2-1.5 5-2 8-1V5c-3-1-6-.5-8 1z M12 6v14" />,
  trophy: <path d="M8 4h8v5a4 4 0 01-8 0V4z M8 5H5a2 2 0 002 4 M16 5h3a2 2 0 01-2 4 M10 15v2h4v-2 M8 21h8" />,
  shield: <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />,
  wallet: <path d="M3 7a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z M16 12h2 M3 9h18" />,
  dashboard: <path d="M3 13h6V3H3v10z M13 21h8V11h-8v10z M13 7h8V3h-8v4z M3 21h6v-4H3v4z" />,
  'log-out': <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9" />,
  bell: <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9 M13.7 21a2 2 0 01-3.4 0" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  'chevron-down': <path d="M6 9l6 6 6-6" />,
  plus: <path d="M12 5v14 M5 12h14" />,
  'more-vertical': <><circle cx="12" cy="5" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="12" cy="19" r="1.2" /></>,
  'file-text': <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V8l-5-5z M14 3v5h5 M8 13h8 M8 17h8 M8 9h2" />,
  'check-circle': <path d="M12 2a10 10 0 110 20 10 10 0 010-20z M8 12l3 3 5-6" />,
  'x-circle': <path d="M12 2a10 10 0 110 20 10 10 0 010-20z M9 9l6 6 M15 9l-6 6" />,
  building: <path d="M4 21V5a2 2 0 012-2h8a2 2 0 012 2v16 M4 21h16 M14 21v-6h4v6 M8 7h0 M12 7h0 M8 11h0 M12 11h0 M8 15h0 M12 15h0" />,
  'arrow-right': <path d="M5 12h14 M13 6l6 6-6 6" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></>,
  mail: <path d="M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1z M3 6l9 7 9-7" />,
  edit: <path d="M16 3l5 5-11 11H5v-5L16 3z" />,
  trash: <path d="M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13" />,
  'alert-triangle': <path d="M12 3l10 18H2L12 3z M12 10v4 M12 17h0" />,
  'trending-up': <path d="M3 17l6-6 4 4 8-8 M15 7h6v6" />,
  menu: <path d="M4 7h16 M4 12h16 M4 17h16" />,
  'graduation-cap': <path d="M12 3l10 5-10 5L2 8l10-5z M6 11v5c2 2 10 2 12 0v-5" />,
  filter: <path d="M4 5h16 M7 12h10 M10 19h4" />,
}

export default function Icon({ name, size = 18, className = '', strokeWidth = 1.8 }) {
  const path = ICONS[name]
  if (!path) return null
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {path}
    </svg>
  )
}
