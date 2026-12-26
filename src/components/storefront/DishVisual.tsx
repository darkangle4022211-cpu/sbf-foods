"use client";

import Image from "next/image";
import { resolveFoodImage } from "@/lib/menu/images";

interface DishVisualProps {
  imageUrl?: string | null;
  alt: string;
  slug?: string;
  categorySlug?: string;
  isDeal?: boolean;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
}

export function DishVisual({
  imageUrl,
  alt,
  slug,
  categorySlug,
  isDeal = false,
  className = "h-28 w-28",
  imgClassName = "object-cover",
  sizes = "200px",
  priority = false,
}: DishVisualProps) {
  const src = resolveFoodImage({ slug, categorySlug, imageUrl, isDeal });

  return (
    <div
      className={`relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`transition-transform duration-300 group-hover:scale-105 ${imgClassName}`}
      />
    </div>
  );
}
