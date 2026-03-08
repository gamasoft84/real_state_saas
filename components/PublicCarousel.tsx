"use client";

import { useEffect, useMemo, useState } from "react";

export function PublicCarousel({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [index, setIndex] = useState(0);
  const slides = useMemo(() => images.filter(Boolean), [images]);

  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl bg-slate-100 text-sm text-slate-500">
        Sin imagen principal
      </div>
    );
  }

  const current = slides[index] ?? slides[0];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-slate-100">
      <img
        src={current}
        alt={title}
        className="h-64 w-full object-cover"
      />
      {slides.length > 1 ? (
        <>
          <button
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold uppercase text-slate-700 shadow"
            type="button"
            onClick={() =>
              setIndex((currentIndex) =>
                currentIndex === 0 ? slides.length - 1 : currentIndex - 1
              )
            }
          >
            Prev
          </button>
          <button
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold uppercase text-slate-700 shadow"
            type="button"
            onClick={() =>
              setIndex((currentIndex) => (currentIndex + 1) % slides.length)
            }
          >
            Next
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((_, dotIndex) => (
              <span
                key={dotIndex}
                className={`h-2 w-2 rounded-full ${
                  dotIndex === index
                    ? "bg-white"
                    : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
