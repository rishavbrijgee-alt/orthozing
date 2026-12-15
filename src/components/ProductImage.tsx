import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  alt,
  className = '',
  priority = false,
}: ProductImageProps) {
  const [errored, setErrored] = useState(false);

  if (errored || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EFF2EC] text-[#163024] p-6 text-center ${className}`}
      >
        <Leaf className="w-8 h-8 text-[#4F6554] mb-2" aria-hidden="true" />
        <span className="text-sm font-medium text-[#163024] max-w-[22ch]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="eager"
      decoding="sync"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
