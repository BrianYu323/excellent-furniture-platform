export type CategoryIconKind =
  | "acoustic"
  | "conference"
  | "ergonomic"
  | "chair"
  | "storage"
  | "partitions"
  | "lounge"
  | "workstations"
  | "fitout"
  | "default";

/**
 * Maps a product category label to its unified architectural icon variant.
 * Matches "ergonomic" before general seating keywords so Ergonomic Seating and
 * Office Chairs keep distinct silhouettes.
 */
export function resolveCategoryIconKind(category: string): CategoryIconKind {
  const key = category.trim().toLowerCase();

  if (
    key.includes("accessor") ||
    key.includes("acoustic") ||
    key.includes("sound")
  ) {
    return "acoustic";
  }
  if (
    key.includes("conference") ||
    key.includes("meeting") ||
    key.includes("boardroom") ||
    key.includes("training")
  ) {
    return "conference";
  }
  if (key.includes("ergonomic")) {
    return "ergonomic";
  }
  if (key.includes("chair") || key.includes("seating")) {
    return "chair";
  }
  if (
    key.includes("filing") ||
    key.includes("storage") ||
    key.includes("cabinet") ||
    key.includes("locker") ||
    key.includes("pedestal")
  ) {
    return "storage";
  }
  if (
    key.includes("partition") ||
    key.includes("panel") ||
    key.includes("divider") ||
    key.includes("screen")
  ) {
    return "partitions";
  }
  if (
    key.includes("reception") ||
    key.includes("lounge") ||
    key.includes("sofa") ||
    key.includes("lobby")
  ) {
    return "lounge";
  }
  if (
    key.includes("workstation") ||
    key.includes("desk") ||
    key.includes("bench")
  ) {
    return "workstations";
  }
  if (
    key.includes("fit-out") ||
    key.includes("fitout") ||
    key.includes("renovation") ||
    key.includes("turnkey")
  ) {
    return "fitout";
  }

  return "default";
}

interface CategoryIconProps {
  category: string;
  className?: string;
}

/**
 * Renders an architectural line-art SVG icon sharing a consistent 24x24 grid
 * and 1.75px stroke theme across all commercial furniture categories.
 */
export function CategoryIcon({
  category,
  className = "h-5 w-5",
}: CategoryIconProps) {
  const kind = resolveCategoryIconKind(category);

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {renderCategoryPaths(kind)}
    </svg>
  );
}

function renderCategoryPaths(kind: CategoryIconKind) {
  switch (kind) {
    case "acoustic":
      return (
        <>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
          <path d="M7.5 10.5v3" />
          <path d="M10.5 8v8" />
          <path d="M13.5 9.5v5" />
          <path d="M16.5 10.5v3" />
        </>
      );
    case "conference":
      return (
        <>
          <rect x="6" y="7.5" width="12" height="9" rx="2" />
          <path d="M10 12h4" />
          <path d="M8.5 4.5h2.5" />
          <path d="M13 4.5h2.5" />
          <path d="M8.5 19.5h2.5" />
          <path d="M13 19.5h2.5" />
          <path d="M3.25 10.25v3.5" />
          <path d="M20.75 10.25v3.5" />
        </>
      );
    case "ergonomic":
      return (
        <>
          <path d="M9.5 3h5" />
          <path d="M12 3v2.5" />
          <rect x="8" y="5.5" width="8" height="7" rx="2" />
          <path d="M9.5 10c1.5.7 3.5.7 5 0" />
          <path d="M5.5 10.5H7v3.5h1" />
          <path d="M18.5 10.5H17v3.5h-1" />
          <path d="M7.5 14.5h9" />
          <path d="M12 14.5v5" />
          <path d="M7.5 21 12 19l4.5 2" />
        </>
      );
    case "chair":
      return (
        <>
          <path d="M7 5.5A1.5 1.5 0 0 1 8.5 4h7A1.5 1.5 0 0 1 17 5.5V13H7V5.5Z" />
          <path d="M7 8.5h10" />
          <path d="M5 10.5v3A2.5 2.5 0 0 0 7.5 16h9a2.5 2.5 0 0 0 2.5-2.5v-3" />
          <path d="M12 16v4.5" />
          <path d="M8 20.5h8" />
        </>
      );
    case "storage":
      return (
        <>
          <rect x="5" y="3" width="14" height="18" rx="1.5" />
          <path d="M5 9h14" />
          <path d="M5 15h14" />
          <path d="M10 6h4" />
          <path d="M10 12h4" />
          <path d="M10 18h4" />
        </>
      );
    case "partitions":
      return (
        <>
          <path d="M3 6.5 8.5 4.5v13L3 19.5v-13Z" />
          <path d="M8.5 4.5 15.5 6.5v13l-7-2v-13Z" />
          <path d="M15.5 6.5 21 4.5v13l-5.5 2v-13Z" />
          <path d="M3 11.5 8.5 9.5 15.5 11.5 21 9.5" />
        </>
      );
    case "lounge":
      return (
        <>
          <path d="M5.5 10V7.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2V10" />
          <path d="M12 5.5V13" />
          <path d="M3.5 11.5A1.5 1.5 0 0 1 5 10h.5a1.5 1.5 0 0 1 1.5 1.5V13h10v-1.5A1.5 1.5 0 0 1 18.5 10h.5a1.5 1.5 0 0 1 1.5 1.5v5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-5Z" />
          <path d="M6 17.5v2" />
          <path d="M18 17.5v2" />
        </>
      );
    case "workstations":
      return (
        <>
          <rect x="7.5" y="4.5" width="9" height="5.5" rx="1" />
          <path d="M12 10v2" />
          <path d="M3 12h18" />
          <path d="M5 12v7.5" />
          <path d="M14.5 12v7.5H19V12" />
          <path d="M14.5 15.75H19" />
        </>
      );
    case "fitout":
      return (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
          <path d="M3.5 11h7.5v9.5" />
          <path d="M11 3.5v4" />
          <path d="M15 11h5.5" />
        </>
      );
    case "default":
    default:
      return (
        <>
          <path d="M12 3.5 3.5 8 12 12.5 20.5 8 12 3.5Z" />
          <path d="M3.5 12 12 16.5 20.5 12" />
          <path d="M3.5 16 12 20.5 20.5 16" />
        </>
      );
  }
}
