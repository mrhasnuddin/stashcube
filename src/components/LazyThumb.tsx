"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type LazyThumbProps = {
  src: string;
  alt?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  rootMargin?: string;
};

export function LazyThumb({
  src,
  alt = "",
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  className,
  rootMargin = "240px 0px",
}: LazyThumbProps) {
  const [observed, setObserved] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const inView = priority || observed;
  const loaded = loadedSrc === src;

  useEffect(() => {
    if (inView) return;
    const node = wrapRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setObserved(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setObserved(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, rootMargin]);

  useEffect(() => {
    if (!inView || loaded) return;
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      const id = requestAnimationFrame(() => setLoadedSrc(src));
      return () => cancelAnimationFrame(id);
    }
  }, [inView, loaded, src]);

  const imgClasses = [className, "lazy-thumb-img", loaded ? "is-loaded" : ""].filter(Boolean).join(" ");

  return (
    <span ref={wrapRef} className={fill ? "lazy-thumb lazy-thumb-fill" : "lazy-thumb"}>
      {!loaded ? <span className="skel skel-fill" aria-hidden="true" /> : null}
      {inView ? (
        fill ? (
          <Image
            ref={imgRef}
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            loading="eager"
            decoding="async"
            onLoad={() => setLoadedSrc(src)}
            onError={() => setLoadedSrc(src)}
            className={imgClasses}
          />
        ) : (
          <Image
            ref={imgRef}
            src={src}
            alt={alt}
            width={width}
            height={height}
            priority={priority}
            loading="eager"
            decoding="async"
            onLoad={() => setLoadedSrc(src)}
            onError={() => setLoadedSrc(src)}
            className={imgClasses}
          />
        )
      ) : null}
    </span>
  );
}
