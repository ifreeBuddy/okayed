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
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active rounded-full shrink-0"
    >
      {iconOnly ? (
        <span className="w-8 h-8 rounded-full overflow-hidden inline-flex items-center justify-center">
          <img
            src="/one.png"
            alt="Okayed"
            className="w-9 h-9 max-w-none shrink-0 object-contain block"
          />
        </span>
      ) : (
        <span className="h-9 w-[116px] overflow-hidden inline-flex items-center justify-center">
          <img
            src="/okayed.png"
            alt="Okayed"
            className="w-24 h-24 max-w-none shrink-0 object-contain block"
          />
        </span>
      )}
    </Link>
  );
}
