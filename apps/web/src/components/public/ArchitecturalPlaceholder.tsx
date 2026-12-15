import { Armchair, Building2 } from "lucide-react";

interface ArchitecturalPlaceholderProps {
  variant?: "product" | "project";
  label?: string;
  className?: string;
}

export function ArchitecturalPlaceholder({
  variant = "product",
  label,
  className = "",
}: ArchitecturalPlaceholderProps) {
  const Icon = variant === "project" ? Building2 : Armchair;
  const defaultLabel =
    variant === "project" ? "項目實景待上載 / Project Preview" : "產品圖片 / Product Spec";

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-950 to-black text-neutral-400 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(249,115,22,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(249,115,22,0.14) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative z-10 flex flex-col items-center gap-2 px-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-orange-500/30 bg-neutral-900/90 text-orange-400 shadow-xs">
          <Icon className="h-6 w-6 stroke-[1.5]" />
        </div>
        <span className="text-[11px] font-medium tracking-wide text-neutral-400">
          {label ?? defaultLabel}
        </span>
      </div>
    </div>
  );
}
