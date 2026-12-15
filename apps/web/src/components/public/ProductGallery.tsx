"use client";

import { useState } from "react";
import { ArchitecturalPlaceholder } from "./ArchitecturalPlaceholder";

interface ProductGalleryProps {
  imageUrls: string[];
  title: string;
}

export function ProductGallery({ imageUrls, title }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeUrl = imageUrls[selectedIndex] ?? imageUrls[0] ?? null;

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900">
        {activeUrl ? (
          <img
            src={activeUrl}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <ArchitecturalPlaceholder variant="product" label="產品圖片待補充 / Image Coming Soon" />
        )}
      </div>

      {imageUrls.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
          {imageUrls.map((url, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View image ${idx + 1} of ${title}`}
                className={`relative aspect-[4/3] overflow-hidden rounded-md border bg-neutral-900 transition-all ${
                  isSelected
                    ? "border-orange-500 ring-2 ring-orange-500/30"
                    : "border-neutral-800 opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={url}
                  alt={`${title} view ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
