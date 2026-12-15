import React from 'react';
import type { AnatomyType } from '../shared/types';
import { BRAND_IMAGES } from '../shared/catalog';
import { ProductImage } from './ProductImage';

export function AnatomyIllustration({
  type,
  caption,
}: {
  type: AnatomyType;
  caption: string;
}) {
  return (
    <figure className="bg-white border border-[#DCE2D8] rounded-xl p-5 sm:p-6 flex flex-col justify-between">
      <div className="mb-3">
        <p className="text-xs font-medium tracking-wide text-[#4F6554]">
          Anatomical Reference Diagram
        </p>
      </div>

      {type === 'knee' && (
        <div className="w-full max-w-[235px] sm:max-w-[290px] lg:max-w-[320px] mx-auto aspect-[3/4] rounded-xl overflow-hidden bg-[#FAF8F4] border border-[#EFF2EC]">
          <ProductImage
            src={BRAND_IMAGES.kneeJointAnatomyMulti}
            alt="Anatomical illustration highlighting knees, hips, lumbar spine, cervical neck, shoulders, and other major joints"
            priority
            className="w-full h-full object-contain"
          />
        </div>
      )}

      {type === 'cartilage' && (
        <div className="w-full max-w-[235px] sm:max-w-[300px] lg:max-w-[330px] mx-auto aspect-square rounded-xl overflow-hidden bg-[#FAF8F4] border border-[#EFF2EC]">
          <ProductImage
            src={BRAND_IMAGES.anatomyOsteoarthritis}
            alt="Anatomical knee joint osteoarthritis diagram showing cartilage damage, thinned cartilage, and bone ends rubbing together"
            priority
            className="w-full h-full object-contain"
          />
        </div>
      )}

      {type === 'urate' && (
        <svg
          viewBox="0 0 360 280"
          className="w-full h-auto max-h-[210px] sm:max-h-[250px] mx-auto"
          role="img"
          aria-label="Scientific illustration showing monosodium urate crystal deposition in the big-toe joint space"
        >
          <rect width="360" height="280" rx="12" fill="#FAF8F4" />
          {/* Toe outer silhouette */}
          <path
            d="M44,108 C88,100 144,96 206,96 C234,96 248,118 248,144 C248,172 232,190 202,190 C144,190 90,186 44,176 Z"
            fill="#EFF2EC"
            stroke="#C9D3C4"
            strokeWidth="1.5"
          />
          {/* Inflammation zone */}
          <circle cx="152" cy="142" r="42" fill="#C87A19" fillOpacity="0.16" />
          <circle cx="152" cy="142" r="24" fill="#C87A19" fillOpacity="0.22" />
          {/* Metatarsal Bone */}
          <path
            d="M52,126 L132,124 C140,124 142,160 132,160 L52,158 Z"
            fill="#F4EFE4"
            stroke="#163024"
            strokeWidth="2"
          />
          {/* Proximal Phalanx */}
          <path
            d="M168,124 L224,126 C232,126 232,158 224,158 L168,160 C160,160 160,124 168,124 Z"
            fill="#F4EFE4"
            stroke="#163024"
            strokeWidth="2"
          />
          {/* Needle-shaped Urate Crystals */}
          <g stroke="#B45309" strokeWidth="2" strokeLinecap="round">
            <line x1="145" y1="128" x2="159" y2="138" />
            <line x1="158" y1="127" x2="146" y2="141" />
            <line x1="143" y1="144" x2="161" y2="152" />
            <line x1="157" y1="143" x2="146" y2="156" />
            <line x1="151" y1="124" x2="151" y2="158" />
          </g>
          {/* Labels */}
          <line x1="152" y1="112" x2="188" y2="62" stroke="#B45309" strokeWidth="1" />
          <text x="194" y="60" fontSize="11" fontWeight="600" fill="#163024">Monosodium Urate</text>
          <text x="194" y="73" fontSize="11" fontWeight="600" fill="#B45309">Crystal Deposition</text>

          <line x1="152" y1="176" x2="188" y2="216" stroke="#163024" strokeWidth="1" />
          <text x="194" y="216" fontSize="11" fontWeight="600" fill="#163024">Synovial Joint</text>
          <text x="194" y="229" fontSize="11" fontWeight="600" fill="#526258">Inflammation Zone</text>
        </svg>
      )}

      {type === 'muscle' && (
        <div className="w-full max-w-[235px] sm:max-w-[290px] lg:max-w-[320px] mx-auto aspect-[3/4] rounded-xl overflow-hidden bg-[#FAF8F4] border border-[#EFF2EC]">
          <ProductImage
            src={BRAND_IMAGES.flexiRubBodyMap}
            alt="Human body illustration highlighting neck, shoulders, elbows, upper back, lower back, and knee muscle and joint comfort areas"
            priority
            className="w-full h-full object-contain"
          />
        </div>
      )}

      <figcaption className="mt-4 pt-3 border-t border-[#DCE2D8] text-xs leading-relaxed text-[#526258]">
        {caption}
      </figcaption>
    </figure>
  );
}
