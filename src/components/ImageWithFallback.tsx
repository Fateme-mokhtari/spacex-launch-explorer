import { useState, type ComponentProps, type ReactNode } from 'react';

type Props = Omit<ComponentProps<'img'>, 'src' | 'alt'> & {
  src: string | null;
  alt: string;
  /** Shown when there's no image or it fails to load */
  fallback: ReactNode;
};

export function ImageWithFallback({ src, alt, fallback, ...props }: Props) {
  // The src that failed, so a new src gets a fresh try
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || src === failedSrc) {
    return fallback;
  }
  return (
    <img src={src} alt={alt} onError={() => setFailedSrc(src)} {...props} />
  );
}
