import Image from "next/image";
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
                    <Image
                        src="/one.png"
                        alt="Okayed"
                        className="w-10 h-10 max-w-none shrink-0 object-contain block"
                        width={40}
                        height={40}
                    />
                </span>
            ) : (
                <span className="h-8 w-[96px] overflow-hidden inline-flex items-center justify-start">
                    <Image
                        src="/okayed.png"
                        alt="Okayed"
                        className="w-[112px] h-[112px] -ml-[8px] max-w-none shrink-0 object-contain block"
                        width={112}
                        height={112}
                    />
                </span>
            )}
        </Link>
    );
}
