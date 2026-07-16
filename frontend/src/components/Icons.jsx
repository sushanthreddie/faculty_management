// Centralized icon set — consistent 1.75px stroke line icons (Lucide-style)
// Keeping these as small inline components avoids adding a dependency
// while giving every page a single, coherent visual language.

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function Svg({ children, size = 18, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...rest}>
      {children}
    </svg>
  );
}

export const IconDashboard = (p) => (
  <Svg {...p}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></Svg>
);
export const IconFaculty = (p) => (
  <Svg {...p}><path d="M12 3 2 8l10 5 10-5-10-5Z" /><path d="M6 10.5V16c0 1.5 2.5 3 6 3s6-1.5 6-3v-5.5" /><path d="M22 8v7" /></Svg>
);
export const IconDepartments = (p) => (
  <Svg {...p}><path d="M4 21V9l8-5 8 5v12" /><path d="M9 21v-6h6v6" /><path d="M4 12h16" /></Svg>
);
export const IconSubjects = (p) => (
  <Svg {...p}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13A2.5 2.5 0 0 1 6.5 3Z" /></Svg>
);
export const IconTimetable = (p) => (
  <Svg {...p}><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M3 9.5h18" /><path d="M8 3v3" /><path d="M16 3v3" /><path d="M7.5 13.5h2" /><path d="M11.5 13.5h2" /><path d="M15.5 13.5h2" /></Svg>
);
export const IconAttendance = (p) => (
  <Svg {...p}><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M3 9.5h18" /><path d="M8 3v3" /><path d="M16 3v3" /><path d="m8 14 2.3 2.3L16 11" /></Svg>
);
export const IconLeaves = (p) => (
  <Svg {...p}><path d="M20 12c0 4.5-3.6 8.2-8 8.9C7.6 20.2 4 16.5 4 12c0-4.8 3.9-9 8-9" /><path d="M12 3c2.5 2 4 5.2 4 9" /><path d="M12 3c-1.4 3-2 6-1 9" /></Svg>
);
export const IconSubstitute = (p) => (
  <Svg {...p}><path d="M17 2.1 21 6l-4 3.9" /><path d="M3 12.5v-1a5 5 0 0 1 5-5h13" /><path d="M7 21.9 3 18l4-3.9" /><path d="M21 11.5v1a5 5 0 0 1-5 5H3" /></Svg>
);
export const IconRegister = (p) => (
  <Svg {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5" /><path d="M9.5 15.5h3" /><path d="M11 14v3" /></Svg>
);
export const IconReports = (p) => (
  <Svg {...p}><path d="M4 20V4" /><path d="M4 20h16" /><rect x="7" y="12" width="3" height="5" /><rect x="12" y="8" width="3" height="9" /><rect x="17" y="14" width="3" height="3" /></Svg>
);
export const IconProfile = (p) => (
  <Svg {...p}><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20.2c1.4-3.6 4.4-5.7 7.5-5.7s6.1 2.1 7.5 5.7" /></Svg>
);
export const IconLogout = (p) => (
  <Svg {...p}><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></Svg>
);
export const IconMenu = (p) => (
  <Svg {...p}><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" /></Svg>
);
export const IconBell = (p) => (
  <Svg {...p}><path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 6.5H4.5C4.5 14.5 6 13 6 9Z" /><path d="M10 19a2 2 0 0 0 4 0" /></Svg>
);
export const IconSearch = (p) => (
  <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Svg>
);
export const IconClose = (p) => (
  <Svg {...p}><path d="M18 6 6 18" /><path d="M6 6l12 12" /></Svg>
);
export const IconEye = (p) => (
  <Svg {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></Svg>
);
export const IconEyeOff = (p) => (
  <Svg {...p}><path d="M3 3l18 18" /><path d="M10.6 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a13.2 13.2 0 0 1-3.4 4.2" /><path d="M6.6 6.6C4 8.3 2 12 2 12s3.5 7 10 7c1.4 0 2.7-.3 3.8-.8" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></Svg>
);
export const IconShield = (p) => (
  <Svg {...p}><path d="M12 3 4.5 5.8v5.6C4.5 16.4 7.7 20 12 21c4.3-1 7.5-4.6 7.5-9.6V5.8L12 3Z" /><path d="m9.2 12 2 2 3.8-4" /></Svg>
);
export const IconWarning = (p) => (
  <Svg {...p}><path d="M12 2.5 22 20.5H2L12 2.5Z" /><path d="M12 9.5v5" /><path d="M12 17.6h.01" /></Svg>
);
export const IconCheck = (p) => (
  <Svg {...p}><path d="M20 6 9 17l-5-5" /></Svg>
);
export const IconCheckCircle = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="m8.5 12.3 2.3 2.3 4.7-4.9" /></Svg>
);
export const IconErrorCircle = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5l5 5" /><path d="M14.5 9.5l-5 5" /></Svg>
);
export const IconInfoCircle = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5" /><path d="M12 7.6h.01" /></Svg>
);
export const IconPlus = (p) => (
  <Svg {...p}><path d="M12 5v14" /><path d="M5 12h14" /></Svg>
);
export const IconDocument = (p) => (
  <Svg {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5" /><path d="M9 13h6" /><path d="M9 17h6" /></Svg>
);
export const IconDownload = (p) => (
  <Svg {...p}><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></Svg>
);
export const IconPrint = (p) => (
  <Svg {...p}><path d="M6 9V3h12v6" /><rect x="4" y="9" width="16" height="8" rx="1.5" /><path d="M6 17v4h12v-4" /></Svg>
);
export const IconRefresh = (p) => (
  <Svg {...p}><path d="M4 12a8 8 0 0 1 14.1-5.2" /><path d="M20 4v5h-5" /><path d="M20 12a8 8 0 0 1-14.1 5.2" /><path d="M4 20v-5h5" /></Svg>
);
export const IconMegaphone = (p) => (
  <Svg {...p}><path d="M3 10v4a1 1 0 0 0 1 1h2l4.5 4V5L6 9H4a1 1 0 0 0-1 1Z" /><path d="M15.5 8a4 4 0 0 1 0 8" /><path d="M18.5 5.5a8 8 0 0 1 0 13" /></Svg>
);
export const IconClipboard = (p) => (
  <Svg {...p}><rect x="6" y="4" width="12" height="17" rx="2" /><rect x="9" y="2.3" width="6" height="3.4" rx="1" /><path d="M9 12h6" /><path d="M9 16h6" /></Svg>
);
export const IconUsers = (p) => (
  <Svg {...p}><circle cx="9" cy="8" r="3.2" /><path d="M2.8 19c1-3 3.3-4.7 6.2-4.7s5.2 1.7 6.2 4.7" /><circle cx="17.5" cy="8.5" r="2.6" /><path d="M15.7 14.6c2.4.4 4 1.9 4.7 4.4" /></Svg>
);
export const IconEmptyBox = (p) => (
  <Svg {...p}><path d="M3.5 8.5 12 4l8.5 4.5V16L12 20.5 3.5 16Z" /><path d="M3.5 8.5 12 13l8.5-4.5" /><path d="M12 13v7.5" /></Svg>
);
export const IconKey = (p) => (
  <Svg {...p}><circle cx="8" cy="15" r="4" /><path d="m11 12 8-8" /><path d="m16 7 2.5 2.5" /><path d="m13 10 2 2" /></Svg>
);
export const IconBook = (p) => (
  <Svg {...p}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13A2.5 2.5 0 0 1 6.5 3Z" /></Svg>
);
export const IconParty = (p) => (
  <Svg {...p}><path d="M4 21 8.5 9l6.5 6.5L4 21Z" /><path d="M13 4l1.3 2.7L17 8l-2.7 1.3L13 12l-1.3-2.7L9 8l2.7-1.3L13 4Z" /><path d="M19 12.5l.8 1.7L21.5 15l-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8.8-1.7Z" /></Svg>
);
