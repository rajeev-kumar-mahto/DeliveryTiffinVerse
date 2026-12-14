import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface LightboxImage {
  src: string;
  alt: string;
}

export function Lightbox({
  images,
  index,
  onClose,
  onIndex,
}: {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onIndex: (index: number) => void;
}) {
  const count = images.length;
  const current = count === 0 ? null : images[((index % count) + count) % count];
  const go = (delta: number) => {
    if (count === 0) return;
    onIndex((((index + delta) % count) + count) % count);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "ArrowRight") go(1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  if (!current) return null;
  return (
    <div
      className="asb-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={current.alt}
      onClick={onClose}
    >
      <button
        type="button"
        className="btn btn-sm btn-dark position-absolute top-0 end-0 m-3"
        aria-label="Close viewer"
        onClick={onClose}
      >
        <X size={18} />
      </button>
      <button
        type="button"
        className="btn btn-sm btn-dark position-absolute start-0 top-50 translate-middle-y ms-2"
        aria-label="Previous image"
        disabled={count < 2}
        onClick={(event) => {
          event.stopPropagation();
          go(-1);
        }}
      >
        <ChevronLeft size={20} />
      </button>
      <figure className="text-center mb-0" onClick={(event) => event.stopPropagation()}>
        <img src={current.src} alt={current.alt} />
        <figcaption className="text-white small mt-2">
          {current.alt} — {index + 1} of {count}
        </figcaption>
      </figure>
      <button
        type="button"
        className="btn btn-sm btn-dark position-absolute end-0 top-50 translate-middle-y me-2"
        aria-label="Next image"
        disabled={count < 2}
        onClick={(event) => {
          event.stopPropagation();
          go(1);
        }}
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
