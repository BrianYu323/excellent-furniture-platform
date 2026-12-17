import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Building2, ChevronLeft, ChevronRight } from "lucide-react";
import type { CaseDto, ProductDto } from "@/lib/api";
import { t, type SiteLocale } from "@/lib/i18n";
import { CaseCard } from "./CaseCard";
import { ProductCard } from "./ProductCard";

type HoverZone = "none" | "left" | "center" | "right";

function useResponsiveSliderConfig(
  desktopCount: number,
  tabletCount: number,
  mobileCount = 1,
): { visibleCount: number; isDesktop: boolean } {
  const [state, setState] = useState({ visibleCount: desktopCount, isDesktop: true });

  useEffect(() => {
    function update() {
      const w = window.innerWidth;
      if (w >= 1024) {
        setState({ visibleCount: desktopCount, isDesktop: true });
      } else if (w >= 640) {
        setState({ visibleCount: tabletCount, isDesktop: false });
      } else {
        setState({ visibleCount: mobileCount, isDesktop: false });
      }
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [desktopCount, tabletCount, mobileCount]);

  return state;
}

interface SmoothEdgeSliderProps<T> {
  items: T[];
  visibleCount: number;
  isDesktop: boolean;
  autoSpeedPxPerSec: number;
  itemClassName: string;
  mobileItemClassName: string;
  staticGridClassName: string;
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  headerEyebrow: string;
  headerTitle: string;
  viewAllHref: string;
  viewAllLabel: string;
  prevAriaLabel: string;
  nextAriaLabel: string;
  hoverHintText: string;
  sectionClassName?: string;
}

function SmoothEdgeSlider<T>({
  items,
  visibleCount,
  isDesktop,
  autoSpeedPxPerSec,
  itemClassName,
  mobileItemClassName,
  staticGridClassName,
  getKey,
  renderItem,
  headerEyebrow,
  headerTitle,
  viewAllHref,
  viewAllLabel,
  prevAriaLabel,
  nextAriaLabel,
  hoverHintText,
  sectionClassName = "",
}: SmoothEdgeSliderProps<T>) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const offsetRef = useRef(0);
  const currentVelocityRef = useRef(autoSpeedPxPerSec);
  const targetVelocityRef = useRef(autoSpeedPxPerSec);
  const pendingNudgeRef = useRef(0);
  const reducedMotionRef = useRef(false);

  const [hoverZone, setHoverZone] = useState<HoverZone>("none");

  const isScrollable = items.length > visibleCount;
  const shouldAutoGlide = isScrollable && isDesktop;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      reducedMotionRef.current = mq.matches;
      if (hoverZone === "none") {
        targetVelocityRef.current = mq.matches ? 0 : autoSpeedPxPerSec;
      }
    };
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, [autoSpeedPxPerSec, hoverZone]);

  useEffect(() => {
    offsetRef.current = 0;
    pendingNudgeRef.current = 0;
    if (trackRef.current) {
      trackRef.current.style.transform = "translate3d(0px, 0, 0)";
    }
  }, [items.length, visibleCount, isDesktop]);

  useEffect(() => {
    if (!shouldAutoGlide) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const track = trackRef.current;
      if (track) {
        const duplicateEl = track.children[items.length] as HTMLElement | undefined;
        const loopWidth = duplicateEl?.offsetLeft ?? 0;

        if (loopWidth > 0) {
          // Ease velocity smoothly toward target velocity for natural inertia.
          const lerpFactor = 1 - Math.exp(-8 * dt);
          currentVelocityRef.current +=
            (targetVelocityRef.current - currentVelocityRef.current) * lerpFactor;

          let delta = currentVelocityRef.current * dt;

          // Consume smooth manual arrow nudge if active.
          if (Math.abs(pendingNudgeRef.current) > 0.25) {
            const nudgeStep = pendingNudgeRef.current * (1 - Math.exp(-10 * dt));
            pendingNudgeRef.current -= nudgeStep;
            delta += nudgeStep;
          } else {
            pendingNudgeRef.current = 0;
          }

          let nextOffset = offsetRef.current + delta;
          while (nextOffset >= loopWidth) {
            nextOffset -= loopWidth;
          }
          while (nextOffset < 0) {
            nextOffset += loopWidth;
          }

          offsetRef.current = nextOffset;
          track.style.transform = `translate3d(${-nextOffset.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [shouldAutoGlide, items.length]);

  const stepByCards = useCallback(
    (direction: -1 | 1) => {
      if (!isScrollable) return;

      if (!isDesktop) {
        const scroller = mobileScrollRef.current;
        if (!scroller) return;
        const firstCard = scroller.children[0] as HTMLElement | undefined;
        const secondCard = scroller.children[1] as HTMLElement | undefined;
        const stepPx =
          firstCard && secondCard
            ? secondCard.offsetLeft - firstCard.offsetLeft
            : scroller.clientWidth * 0.85;
        scroller.scrollBy({ left: direction * stepPx, behavior: "smooth" });
        return;
      }

      const track = trackRef.current;
      if (!track) return;
      const firstCard = track.children[0] as HTMLElement | undefined;
      const secondCard = track.children[1] as HTMLElement | undefined;
      const stepPx =
        firstCard && secondCard
          ? secondCard.offsetLeft - firstCard.offsetLeft
          : (viewportRef.current?.clientWidth ?? 320) / Math.max(1, visibleCount);
      pendingNudgeRef.current += direction * stepPx;
    },
    [isScrollable, isDesktop, visibleCount],
  );

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!isScrollable) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0) return;

      const ratio = (event.clientX - rect.left) / rect.width;

      if (ratio < 0.18) {
        const intensity = (0.18 - ratio) / 0.18; // 0 -> 1 toward far left edge
        const speed = 70 + intensity * 210; // 70..280 px/s leftward (revealing previous)
        targetVelocityRef.current = -speed;
        setHoverZone("left");
      } else if (ratio > 0.82) {
        const intensity = (ratio - 0.82) / 0.18; // 0 -> 1 toward far right edge
        const speed = 70 + intensity * 210; // 70..280 px/s rightward (revealing next)
        targetVelocityRef.current = speed;
        setHoverZone("right");
      } else {
        targetVelocityRef.current = 0;
        setHoverZone("center");
      }
    },
    [isScrollable],
  );

  const handleMouseLeave = useCallback(() => {
    setHoverZone("none");
    targetVelocityRef.current = reducedMotionRef.current ? 0 : autoSpeedPxPerSec;
  }, [autoSpeedPxPerSec]);

  return (
    <section className={sectionClassName}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
              {headerEyebrow}
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {headerTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isScrollable && (
              <>
                <span className="hidden text-[11px] text-neutral-500 xl:inline">
                  {hoverHintText}
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepByCards(-1)}
                    aria-label={prevAriaLabel}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-800 bg-neutral-900 text-neutral-300 transition-colors hover:border-orange-500/60 hover:text-orange-400"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepByCards(1)}
                    aria-label={nextAriaLabel}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-800 bg-neutral-900 text-neutral-300 transition-colors hover:border-orange-500/60 hover:text-orange-400"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            <a
              href={viewAllHref}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 hover:text-orange-300"
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {!isScrollable ? (
          <div className={`mt-8 ${staticGridClassName}`}>
            {items.map((item) => (
              <div key={getKey(item)} className="[&>*]:h-full">
                {renderItem(item)}
              </div>
            ))}
          </div>
        ) : !isDesktop ? (
          <div
            ref={mobileScrollRef}
            className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2"
          >
            {items.map((item) => (
              <div
                key={getKey(item)}
                className={`shrink-0 snap-start [&>*]:h-full ${mobileItemClassName}`}
              >
                {renderItem(item)}
              </div>
            ))}
          </div>
        ) : (
          <div
            ref={viewportRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative mt-8 overflow-hidden"
          >
            {/* Left hover edge indicator */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 z-10 flex w-20 items-center justify-start bg-gradient-to-r from-neutral-950/90 via-neutral-950/40 to-transparent pl-2 transition-opacity duration-200 ${
                hoverZone === "left" ? "opacity-100" : "opacity-0"
              }`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-500/50 bg-black/80 text-orange-400 shadow-lg">
                <ChevronLeft className="h-5 w-5" />
              </span>
            </div>

            {/* Right hover edge indicator */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 right-0 z-10 flex w-20 items-center justify-end bg-gradient-to-l from-neutral-950/90 via-neutral-950/40 to-transparent pr-2 transition-opacity duration-200 ${
                hoverZone === "right" ? "opacity-100" : "opacity-0"
              }`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-500/50 bg-black/80 text-orange-400 shadow-lg">
                <ChevronRight className="h-5 w-5" />
              </span>
            </div>

            <div ref={trackRef} className="flex gap-6 will-change-transform">
              {[...items, ...items].map((item, idx) => (
                <div
                  key={`${getKey(item)}-${idx < items.length ? "a" : "b"}`}
                  className={`shrink-0 [&>*]:h-full ${itemClassName}`}
                >
                  {renderItem(item)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

interface FeaturedCasesCarouselProps {
  cases: CaseDto[];
  locale: SiteLocale;
}

export function FeaturedCasesCarousel({ cases, locale }: FeaturedCasesCarouselProps) {
  const { visibleCount, isDesktop } = useResponsiveSliderConfig(3, 2, 1);

  if (cases.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
              {t(locale, "項目實績", "Featured Projects")}
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {t(locale, "香港寫字樓完工工程案例", "Completed Hong Kong Office Installations")}
            </h2>
          </div>
          <a
            href="/cases"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 hover:text-orange-300"
          >
            <span>{t(locale, "查看所有項目", "All Case Studies")}</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-8 rounded-lg border border-dashed border-neutral-800 bg-neutral-900 p-8 text-center">
          <Building2 className="mx-auto h-9 w-9 text-orange-400" />
          <h3 className="mt-3 text-base font-semibold text-white">
            {t(locale, "過往寫字樓工程案例準備中", "Project Portfolio Updating")}
          </h3>
          <p className="mx-auto mt-1.5 max-w-xl text-sm text-neutral-400">
            {t(
              locale,
              "我們正在整理最新香港寫字樓實景照片及參考資料，歡迎聯絡我們索取報價或預約參觀。",
              "Our published project showcase is currently being updated. Contact our team to request reference photos, material samples, or a site visit in Hong Kong.",
            )}
          </p>
          <a
            href="/contact"
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-orange-400"
          >
            <span>{t(locale, "聯絡我們預約查詢", "Request Portfolio & Quote")}</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    );
  }

  return (
    <SmoothEdgeSlider
      items={cases}
      visibleCount={visibleCount}
      isDesktop={isDesktop}
      autoSpeedPxPerSec={28}
      sectionClassName="py-14 lg:py-16"
      staticGridClassName="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      itemClassName="w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
      mobileItemClassName="w-[84%] sm:w-[calc((100%-1.5rem)/2)]"
      getKey={(item) => item.id}
      renderItem={(caseItem) => <CaseCard caseItem={caseItem} locale={locale} />}
      headerEyebrow={t(locale, "項目實績", "Featured Projects")}
      headerTitle={t(
        locale,
        "香港寫字樓完工工程案例",
        "Completed Hong Kong Office Installations",
      )}
      viewAllHref="/cases"
      viewAllLabel={t(locale, "查看所有項目", "All Case Studies")}
      prevAriaLabel={t(locale, "向左滑動項目", "Slide projects left")}
      nextAriaLabel={t(locale, "向右滑動項目", "Slide projects right")}
      hoverHintText={t(
        locale,
        "滑鼠移至最左／最右邊緣可控制滑動方向",
        "Hover far left / right edge to steer",
      )}
    />
  );
}

interface FeaturedProductsCarouselProps {
  products: ProductDto[];
  locale: SiteLocale;
}

export function FeaturedProductsCarousel({
  products,
  locale,
}: FeaturedProductsCarouselProps) {
  const { visibleCount, isDesktop } = useResponsiveSliderConfig(4, 2, 1);

  if (products.length === 0) {
    return null;
  }

  return (
    <SmoothEdgeSlider
      items={products}
      visibleCount={visibleCount}
      isDesktop={isDesktop}
      autoSpeedPxPerSec={32}
      sectionClassName="border-y border-neutral-800 bg-neutral-900/40 py-14 lg:py-16"
      staticGridClassName="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
      itemClassName="w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-4.5rem)/4)]"
      mobileItemClassName="w-[78%] sm:w-[calc((100%-1.5rem)/2)]"
      getKey={(item) => item.id}
      renderItem={(product) => <ProductCard product={product} locale={locale} />}
      headerEyebrow={t(locale, "精選產品", "Featured Specifications")}
      headerTitle={t(
        locale,
        "熱門商業辦公家俬系列",
        "Ready-to-Quote Commercial Range",
      )}
      viewAllHref="/products"
      viewAllLabel={t(locale, "瀏覽全部目錄", "Full Catalog")}
      prevAriaLabel={t(locale, "向左滑動產品", "Slide products left")}
      nextAriaLabel={t(locale, "向右滑動產品", "Slide products right")}
      hoverHintText={t(
        locale,
        "滑鼠移至最左／最右邊緣可控制滑動方向",
        "Hover far left / right edge to steer",
      )}
    />
  );
}
