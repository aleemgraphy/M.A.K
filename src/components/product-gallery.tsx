"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

type GalleryImage = { url: string; alt: string };

export function ProductGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex] ?? images[0];

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] bg-lilac-100">
        {active ? (
          <Image
            key={active.url}
            src={active.url}
            alt={active.alt || `${productName} product photograph`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 52vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-lilac-100 to-blush-100 font-display text-4xl text-plum-500">
            M.A.K
          </div>
        )}
        <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/85 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-plum-800 shadow-sm backdrop-blur">
          M.A.K Beauty Care
        </div>
      </div>

      {images.length > 1 ? (
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image.url}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View image ${index + 1} of ${images.length}`}
              aria-pressed={index === activeIndex}
              className={cn(
                "relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl border-2 bg-lilac-100 transition sm:h-24 sm:w-20",
                index === activeIndex
                  ? "border-plum-800"
                  : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <Image
                src={image.url}
                alt={image.alt || `${productName} image ${index + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
