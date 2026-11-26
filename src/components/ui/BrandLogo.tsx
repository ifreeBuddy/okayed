import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  iconOnly?: boolean;
}

export function BrandLogo({ href = "/", iconOnly = false }: BrandLogoProps) {
  return (
    <Link
      href={href}
      aria-label="Okayed"
      className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active rounded-full shrink-0"
    >
      <span className="w-6 h-6 rounded-full bg-primary text-on-primary inline-flex items-center justify-center">
        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
          check
        </span>
      </span>
      {!iconOnly && (
        <span className="font-title text-title-md text-text-primary">Okayed</span>
      )}
    </Link>
  );
}
