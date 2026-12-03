import Link from "next/link";
import { Suspense } from "react";
import { ComparisonSection } from "@/components/marketing/ComparisonSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { LandingShowcase } from "@/components/marketing/LandingShowcase";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getCreatorSession } from "@/lib/auth";

const FEATURES = [
    {
        number: "01",
        title: "Pixel & Page-Locked Pins",
        description:
            "Clients click anywhere on images or multi-page PDFs to leave numbered pins anchored to the exact spot—even as they scroll.",
    },
    {
        number: "02",
        title: "Timestamped Video Feedback",
        description:
            "Pause any review clip to attach notes at exact timestamps, and jump straight back to the frame with a single click.",
    },
    {
        number: "03",
        title: "Sub-Second Live Sync",
        description:
            "Comments, status changes, and approvals push instantaneously to your dashboard and every open review tab.",
    },
    {
        number: "04",
        title: "Approval-Gated Downloads",
        description:
            "Keep final source files locked behind private storage until your client officially clicks Approve.",
    },
    {
        number: "05",
        title: "Every Version on One URL",
        description:
            "Publish v2, v3, and beyond without ever changing or resending the magic link already sitting in your client's inbox.",
    },
    {
        number: "06",
        title: "Private & Shared Notes",
        description:
            "Attach internal reminders visible only to you, or toggle them to Shared when clients need delivery context.",
    },
];

const AUDIENCE = [
    {
        title: "UI & Brand Designers",
        description:
            "Logos, landing mockups, social kits, and brand guidelines with exact coordinate pins.",
        image: "/illustrations/designers.jpg",
        alt: "Minimalist illustration for UI and Brand Designers",
    },
    {
        title: "Video Editors & Motion",
        description:
            "Rough cuts, reels, and explainers with frame-accurate timestamp notes.",
        image: "/illustrations/editors.jpg",
        alt: "Minimalist illustration for Video Editors and Motion Designers",
    },
    {
        title: "Web & Product Builders",
        description:
            "UI captures, architecture diagrams, and release handoffs with clear sign-off logs.",
        image: "/illustrations/developers.jpg",
        alt: "Minimalist illustration for Web and Product Builders",
    },
    {
        title: "Writers & Consultants",
        description:
            "Multi-page PDFs, pitch decks, and proposals with page-locked comments.",
        image: "/illustrations/writers.jpg",
        alt: "Minimalist illustration for Writers and Consultants",
    },
];

const REVIEWS = [
    {
        quote: "My clients used to ignore Frame.io invites because they didn’t want another login. With Okayed, they open the link on their phone, drop three pins, and approve in ten minutes.",
        author: "Maya Lin",
        role: "Independent Brand Designer",
        initials: "ML",
    },
    {
        quote: "Locking final exports until the client clicks Approve changed my cashflow overnight. No more chasing official sign-off after someone already grabbed the files.",
        author: "David Park",
        role: "Freelance Motion & Video Editor",
        initials: "DP",
    },
    {
        quote: "Having v1, v2, and v3 on the exact same URL with page-locked PDF pins saved us from endless email chains. It feels instant and dead simple.",
        author: "Priya Nair",
        role: "Product & Pitch Consultant",
        initials: "PN",
    },
];

async function NavAuthPill() {
    const session = await getCreatorSession();
    if (session) {
        return (
            <Link
                href="/dashboard"
                className="px-4 py-1.5 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active"
            >
                Dashboard
            </Link>
        );
    }
    return (
        <Link
            href="/login"
            className="px-4 py-1.5 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active"
        >
            Sign In
        </Link>
    );
}

async function HeroPrimaryCta() {
    const session = await getCreatorSession();
    const href = session ? "/dashboard" : "/signup";
    const label = session ? "Open Dashboard" : "Start Free";

    return (
        <Link
            href={href}
            className="inline-flex items-center justify-center px-5 py-2.5 bg-primary text-on-primary hover:bg-primary-hover rounded-full transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active"
        >
            <span className="font-label text-label-md">{label}</span>
        </Link>
    );
}

async function FooterAccountLink() {
    const session = await getCreatorSession();
    return (
        <Link
            href={session ? "/dashboard" : "/login"}
            className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors"
        >
            {session ? "Dashboard" : "Sign In"}
        </Link>
    );
}

export default function LandingPage() {
    return (
        <div className="min-h-screen flex flex-col bg-canvas">
            {/* Top Navbar */}
            <header className="h-16 sticky top-0 z-30 bg-canvas/85 backdrop-blur-sm px-6">
                <div className="max-w-[1040px] mx-auto h-full flex items-center justify-between gap-4">
                    <BrandLogo href="/" />

                    <nav
                        aria-label="Primary navigation"
                        className="inline-flex items-center p-1 bg-subtle border border-outline rounded-full gap-1"
                    >
                        <a
                            href="#hero"
                            aria-current="page"
                            className="hidden sm:inline-flex px-4 py-1.5 rounded-full bg-surface text-text-primary border border-outline font-label text-label-md transition-colors duration-state-change"
                        >
                            Home
                        </a>
                        <a
                            href="#features"
                            className="hidden sm:inline-flex px-4 py-1.5 rounded-full text-text-secondary hover:text-text-primary font-label text-label-md transition-colors duration-state-change"
                        >
                            Features
                        </a>
                        <a
                            href="#comparison"
                            className="hidden sm:inline-flex px-4 py-1.5 rounded-full text-text-secondary hover:text-text-primary font-label text-label-md transition-colors duration-state-change"
                        >
                            Comparison
                        </a>
                        <Suspense
                            fallback={
                                <Link
                                    href="/login"
                                    className="px-4 py-1.5 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors duration-state-change"
                                >
                                    Sign In
                                </Link>
                            }
                        >
                            <NavAuthPill />
                        </Suspense>
                    </nav>
                </div>
            </header>

            <main className="flex-1">
                {/*HERO */}
                <section
                    id="hero"
                    className="pt-20 pb-20 px-6 bg-canvas scroll-mt-16"
                >
                    <div className="max-w-[740px] mx-auto text-center flex flex-col items-center gap-5">
                        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text-primary text-balance">
                            Send one link. <br /> Get your work{" "}
                            <span className="text-[#047857] italic">
                                Okayed
                            </span>
                            .
                        </h1>

                        <p className="font-body text-body-md text-text-secondary text-pretty max-w-xl">
                            Stop chasing client sign-off across scattered emails
                            and chat threads. Upload your deliverable, share a
                            magic link, and let clients leave pinned feedback or
                            click Approve.
                        </p>

                        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                            <Suspense
                                fallback={
                                    <Link
                                        href="/signup"
                                        className="inline-flex items-center justify-center px-5 py-2.5 bg-primary text-on-primary hover:bg-primary-hover rounded-full transition-colors duration-state-change"
                                    >
                                        <span className="font-label text-label-md">
                                            Start Free
                                        </span>
                                    </Link>
                                }
                            >
                                <HeroPrimaryCta />
                            </Suspense>

                            <a
                                href="#comparison"
                                className="inline-flex items-center justify-center px-5 py-2.5 bg-surface border border-outline hover:bg-subtle text-text-primary rounded-full font-label text-label-md transition-colors duration-state-change"
                            >
                                Compare Tools
                            </a>
                        </div>
                    </div>

                    <LandingShowcase />
                </section>

                {/* FEATURES */}
                <section
                    id="features"
                    className="py-20 px-6 bg-canvas scroll-mt-16"
                >
                    <div className="max-w-[1040px] mx-auto">
                        <div className="text-center max-w-xl mx-auto mb-12 flex flex-col gap-2">
                            <span className="font-mono text-mono-sm text-text-secondary tracking-wider">
                                FEATURES
                            </span>
                            <h2 className="font-headline text-headline-lg text-text-primary text-balance">
                                Everything sign-off needs. Zero bloat.
                            </h2>
                            <p className="font-body text-body-md text-text-secondary text-pretty">
                                Designed around one clean loop—from first draft
                                to final approved export.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                            {FEATURES.map((feature) => (
                                <article
                                    key={feature.number}
                                    className="bg-surface border border-outline rounded-lg p-6 flex flex-col gap-3 h-full"
                                >
                                    <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-subtle text-text-secondary font-mono text-mono-sm">
                                        {feature.number}
                                    </span>
                                    <h3 className="font-title text-title-md text-text-primary">
                                        {feature.title}
                                    </h3>
                                    <p className="font-body text-body-md text-text-secondary text-pretty">
                                        {feature.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* SECTION 3 — COMPARISON (OKAYED VS COMPETITORS) */}
                <ComparisonSection />

                {/* SECTION 4 — OKAYED IS FOR */}
                <section
                    id="who-its-for"
                    className="py-20 px-6 bg-canvas scroll-mt-16"
                >
                    <div className="max-w-[1040px] mx-auto flex flex-col gap-10">
                        <div className="text-center max-w-xl mx-auto flex flex-col gap-2">
                            <span className="font-mono text-mono-sm text-text-secondary tracking-wider">
                                OKAYED IS FOR
                            </span>
                            <h2 className="font-headline text-headline-lg text-text-primary text-balance">
                                Built for independent creators who ship client
                                work.
                            </h2>
                            <p className="font-body text-body-md text-text-secondary text-pretty">
                                Whether you deliver pixels, cuts, code, or copy,
                                Okayed keeps sign-off frictionless.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                            {AUDIENCE.map((item) => (
                                <article
                                    key={item.title}
                                    className="bg-surface border border-outline rounded-lg p-5 flex flex-col gap-4 h-full"
                                >
                                    <div className="w-full aspect-[3/2] rounded-md overflow-hidden border border-outline bg-canvas">
                                        <img
                                            src={item.image}
                                            alt={item.alt}
                                            className="w-full h-full object-cover block"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <h3 className="font-title text-title-sm text-text-primary">
                                            {item.title}
                                        </h3>
                                        <p className="font-body text-body-sm text-text-secondary">
                                            {item.description}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* SECTION 5 — REVIEWS */}
                <section
                    id="reviews"
                    className="py-20 px-6 bg-canvas scroll-mt-16"
                >
                    <div className="max-w-[1040px] mx-auto">
                        <div className="text-center max-w-xl mx-auto mb-12 flex flex-col gap-2">
                            <span className="font-mono text-mono-sm text-text-secondary tracking-wider">
                                REVIEWS
                            </span>
                            <h2 className="font-headline text-headline-lg text-text-primary text-balance">
                                Loved by freelancers who hate chasing feedback.
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                            {REVIEWS.map((review) => (
                                <article
                                    key={review.author}
                                    className="bg-surface border border-outline rounded-lg p-6 flex flex-col justify-between gap-6 h-full"
                                >
                                    <div className="flex flex-col gap-4">
                                        <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-status-approved-bg text-status-approved font-mono text-mono-sm">
                                            5.0 / 5.0
                                        </span>
                                        <p className="font-body text-body-md text-text-primary text-pretty">
                                            &ldquo;{review.quote}&rdquo;
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="w-8 h-8 rounded-full bg-subtle text-text-primary inline-flex items-center justify-center font-label text-label-sm shrink-0">
                                            {review.initials}
                                        </span>
                                        <div className="flex flex-col">
                                            <span className="font-title text-title-sm text-text-primary">
                                                {review.author}
                                            </span>
                                            <span className="font-body text-body-sm text-text-secondary">
                                                {review.role}
                                            </span>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* SECTION 6 — FAQ */}
                <FaqSection />
            </main>

            {/* 3-Column Footer */}
            <footer className="bg-canvas py-12 px-6">
                <div className="max-w-[1040px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8">
                    {/* Column 1: Logo */}
                    <div className="flex flex-col gap-3 items-start">
                        <BrandLogo href="/" />
                        <p className="font-body text-body-sm text-text-secondary max-w-xs">
                            Zero-login client sign-off.
                        </p>
                    </div>

                    {/* Column 2: Compare */}
                    <div className="flex flex-col gap-2.5">
                        <h3 className="font-title text-title-sm text-text-primary">
                            Compare
                        </h3>
                        <ul className="flex flex-col gap-2">
                            <li>
                                <a
                                    href="#comparison"
                                    className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors"
                                >
                                    Okayed vs Frame.io
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#comparison"
                                    className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors"
                                >
                                    Okayed vs Filestage
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Quick Links */}
                    <div className="flex flex-col gap-2.5">
                        <h3 className="font-title text-title-sm text-text-primary">
                            Quick Links
                        </h3>
                        <ul className="flex flex-col gap-2">
                            <li>
                                <a
                                    href="#hero"
                                    className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors"
                                >
                                    Home
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#features"
                                    className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors"
                                >
                                    Features
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#reviews"
                                    className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors"
                                >
                                    Reviews
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#faq"
                                    className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors"
                                >
                                    FAQ
                                </a>
                            </li>
                            <li>
                                <Suspense
                                    fallback={
                                        <Link
                                            href="/login"
                                            className="font-body text-body-sm text-text-secondary hover:text-text-primary transition-colors"
                                        >
                                            Sign In
                                        </Link>
                                    }
                                >
                                    <FooterAccountLink />
                                </Suspense>
                            </li>
                        </ul>
                    </div>
                </div>
            </footer>
        </div>
    );
}
