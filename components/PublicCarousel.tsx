"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export function PublicCarousel({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [index, setIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const slides = useMemo(() => images.filter(Boolean), [images]);
  const pinchRef = useRef<number | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const swipeRef = useRef(0);
  const dragRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
      if (event.key === "ArrowLeft") {
        setIndex((currentIndex) =>
          currentIndex === 0 ? slides.length - 1 : currentIndex - 1
        );
      }
      if (event.key === "ArrowRight") {
        setIndex((currentIndex) => (currentIndex + 1) % slides.length);
      }
    }

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [isOpen, slides.length]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [isOpen, index]);

  function clamp(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value));
  }

  function handleZoom(nextZoom: number) {
    const clamped = clamp(nextZoom, 1, 3);
    setZoom(clamped);
    if (clamped === 1) {
      setOffset({ x: 0, y: 0 });
    }
  }

  if (slides.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl bg-slate-100 text-sm text-slate-500">
        Sin imagen principal
      </div>
    );
  }

  const current = slides[index] ?? slides[0];

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-slate-100">
        <button
          type="button"
          className="group relative block w-full"
          onClick={() => setIsOpen(true)}
          aria-label="Ver imagen grande"
        >
          <img
            src={current}
            alt={title}
            className="h-64 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
          <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold uppercase text-white">
            Ver grande
          </span>
        </button>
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

      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="relative flex max-h-[90vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-black"
              onWheel={(event) => {
                event.preventDefault();
                const delta = event.deltaY > 0 ? -0.15 : 0.15;
                handleZoom(zoom + delta);
              }}
              onTouchStart={(event) => {
                if (event.touches.length === 2) {
                  const [a, b] = Array.from(event.touches);
                  pinchRef.current = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
                  return;
                }

                const touch = event.touches[0];
                touchRef.current = { x: touch.clientX, y: touch.clientY };
                swipeRef.current = 0;
              }}
              onTouchMove={(event) => {
                if (event.touches.length === 2 && pinchRef.current) {
                  event.preventDefault();
                  const [a, b] = Array.from(event.touches);
                  const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
                  const ratio = distance / pinchRef.current;
                  handleZoom(zoom * ratio);
                  pinchRef.current = distance;
                  return;
                }

                const touch = event.touches[0];
                if (!touchRef.current) {
                  touchRef.current = { x: touch.clientX, y: touch.clientY };
                  return;
                }

                const dx = touch.clientX - touchRef.current.x;
                const dy = touch.clientY - touchRef.current.y;
                touchRef.current = { x: touch.clientX, y: touch.clientY };

                if (zoom > 1) {
                  event.preventDefault();
                  setOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
                } else {
                  swipeRef.current += dx;
                }
              }}
              onTouchEnd={() => {
                pinchRef.current = null;
                touchRef.current = null;
                if (zoom === 1 && Math.abs(swipeRef.current) > 60) {
                  if (swipeRef.current < 0) {
                    setIndex((currentIndex) => (currentIndex + 1) % slides.length);
                  } else {
                    setIndex((currentIndex) =>
                      currentIndex === 0 ? slides.length - 1 : currentIndex - 1
                    );
                  }
                }
                swipeRef.current = 0;
              }}
              onMouseDown={(event) => {
                if (zoom <= 1) {
                  return;
                }
                dragRef.current = { x: event.clientX, y: event.clientY };
              }}
              onMouseMove={(event) => {
                if (!dragRef.current) {
                  return;
                }
                const dx = event.clientX - dragRef.current.x;
                const dy = event.clientY - dragRef.current.y;
                dragRef.current = { x: event.clientX, y: event.clientY };
                setOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
              }}
              onMouseUp={() => {
                dragRef.current = null;
              }}
              onMouseLeave={() => {
                dragRef.current = null;
              }}
            >
              <img
                src={current}
                alt={title}
                className="max-h-[90vh] w-full select-none object-contain"
                style={{
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                }}
                draggable={false}
              />
            </div>
            <button
              type="button"
              className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase text-slate-800"
              onClick={() => setIsOpen(false)}
            >
              Cerrar
            </button>
            {slides.length > 1 ? (
              <>
                <button
                  type="button"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase text-slate-800"
                  onClick={() =>
                    setIndex((currentIndex) =>
                      currentIndex === 0 ? slides.length - 1 : currentIndex - 1
                    )
                  }
                >
                  Prev
                </button>
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase text-slate-800"
                  onClick={() =>
                    setIndex((currentIndex) => (currentIndex + 1) % slides.length)
                  }
                >
                  Next
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
