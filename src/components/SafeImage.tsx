import { useState } from 'react';
import { FileCode2 } from 'lucide-react';
import { isSafeImageUrl, normalizeUploadedImageUrl } from '../lib/validation.ts';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  wrapperClassName = '',
  fallbackLabel,
  priority = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const imageSrc = src ? normalizeUploadedImageUrl(src) : '';
  const validSrc = imageSrc && isSafeImageUrl(imageSrc) ? imageSrc : '';

  if (!validSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#F8FAFC] text-[#64748B] ${wrapperClassName}`}
        role="img"
        aria-label={alt}
      >
        <FileCode2 className="w-7 h-7 text-[#2563EB]/60" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="text-xs font-medium text-[#64748B] px-4 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#F8FAFC] ${wrapperClassName}`}>
      <img
        src={validSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className={className}
      />
    </div>
  );
}
