import { useState } from 'react';
import { PHOTO_ASSETS } from '../data/menuMedia';
import { ImagePresetKey } from '../types/burger';

interface MenuVisualProps {
  imageKey: ImagePresetKey;
  customImageUrl?: string;
  alt: string;
  className?: string;
  zoomOnHover?: boolean;
}

function CulinaryIllustration({ imageKey }: { imageKey: ImagePresetKey }) {
  switch (imageKey) {
    case 'side_fries':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bg-fries" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#FDF8F0" />
              <stop offset="100%" stopColor="#ECE1D1" />
            </radialGradient>
            <linearGradient id="fry-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="60%" stopColor="#E5A00D" />
              <stop offset="100%" stopColor="#C47D07" />
            </linearGradient>
            <linearGradient id="sleeve-red" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D6242C" />
              <stop offset="100%" stopColor="#9C141B" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bg-fries)" />
          <ellipse cx="200" cy="252" rx="95" ry="16" fill="#2A1F18" opacity="0.14" />
          {/* Back fries */}
          <rect x="148" y="68" width="16" height="105" rx="4" fill="#D98D0B" transform="rotate(-14 156 120)" />
          <rect x="174" y="54" width="16" height="118" rx="4" fill="url(#fry-gold)" transform="rotate(-6 182 110)" />
          <rect x="196" y="48" width="17" height="122" rx="4" fill="#F5B82E" transform="rotate(2 204 108)" />
          <rect x="219" y="56" width="16" height="115" rx="4" fill="url(#fry-gold)" transform="rotate(9 227 110)" />
          <rect x="240" y="72" width="16" height="100" rx="4" fill="#C97E08" transform="rotate(16 248 122)" />
          {/* Front fries */}
          <rect x="160" y="80" width="16" height="96" rx="4" fill="url(#fry-gold)" transform="rotate(-9 168 128)" />
          <rect x="184" y="66" width="17" height="108" rx="4" fill="#FDE047" transform="rotate(-2 192 120)" />
          <rect x="208" y="70" width="17" height="106" rx="4" fill="url(#fry-gold)" transform="rotate(5 216 122)" />
          <rect x="230" y="84" width="16" height="92" rx="4" fill="#F5B82E" transform="rotate(11 238 130)" />
          {/* Sea salt flecks */}
          <circle cx="190" cy="88" r="2" fill="#FFFDF8" opacity="0.9" />
          <circle cx="214" cy="96" r="1.8" fill="#FFFDF8" opacity="0.9" />
          <circle cx="174" cy="105" r="1.6" fill="#FFFDF8" opacity="0.85" />
          {/* Crimson carton sleeve */}
          <path d="M138 138 Q200 162 262 138 L244 246 Q200 256 156 246 Z" fill="url(#sleeve-red)" />
          <path d="M144 148 Q200 170 256 148" fill="none" stroke="#F2B705" strokeWidth="4" />
          <circle cx="200" cy="202" r="22" fill="#FAF6F0" opacity="0.14" />
          <text x="200" y="208" textAnchor="middle" fill="#FAF6F0" fontSize="14" fontWeight="700" fontFamily="Oswald, sans-serif" letterSpacing="1.5">
            BH
          </text>
          {/* Side ketchup ramekin */}
          <ellipse cx="296" cy="238" rx="32" ry="12" fill="#E8DFD3" />
          <ellipse cx="296" cy="232" rx="26" ry="9" fill="#B91C1C" />
          <ellipse cx="290" cy="230" rx="8" ry="2.5" fill="#F87171" opacity="0.45" />
        </svg>
      );

    case 'side_nuggets':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bg-nuggets" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#FDF8F0" />
              <stop offset="100%" stopColor="#EBE0D0" />
            </radialGradient>
            <radialGradient id="nugget-fill" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#F5B841" />
              <stop offset="65%" stopColor="#D4841A" />
              <stop offset="100%" stopColor="#9C570C" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bg-nuggets)" />
          {/* Stoneware plate */}
          <ellipse cx="195" cy="205" rx="135" ry="52" fill="#2A1F18" opacity="0.1" />
          <ellipse cx="195" cy="196" rx="132" ry="48" fill="#FBF8F3" stroke="#DFD3C3" strokeWidth="2" />
          <ellipse cx="195" cy="196" rx="108" ry="36" fill="#F5EEE4" />
          {/* 6 crispy nuggets */}
          <path d="M115 182 C108 164, 136 150, 158 158 C176 164, 174 186, 154 194 C135 200, 120 194, 115 182 Z" fill="url(#nugget-fill)" />
          <path d="M162 162 C158 145, 186 134, 208 144 C224 152, 222 172, 202 178 C184 184, 166 176, 162 162 Z" fill="url(#nugget-fill)" />
          <path d="M214 176 C210 158, 236 146, 258 156 C274 164, 272 184, 252 192 C234 198, 218 190, 214 176 Z" fill="url(#nugget-fill)" />
          <path d="M142 204 C136 186, 164 174, 188 182 C204 188, 202 210, 182 216 C162 222, 146 216, 142 204 Z" fill="url(#nugget-fill)" />
          <path d="M196 202 C192 184, 220 174, 242 184 C258 192, 254 212, 234 218 C214 224, 200 214, 196 202 Z" fill="url(#nugget-fill)" />
          <path d="M174 180 C170 164, 198 156, 216 164 C230 170, 226 190, 208 195 C190 200, 178 192, 174 180 Z" fill="#E39724" />
          {/* Honey mustard dip cup */}
          <ellipse cx="304" cy="146" rx="34" ry="16" fill="#2A1F18" opacity="0.1" />
          <path d="M272 118 L278 148 Q304 158 330 148 L336 118 Z" fill="#FAF6F0" stroke="#D8CBB9" strokeWidth="2" />
          <ellipse cx="304" cy="118" rx="32" ry="12" fill="#FAF6F0" stroke="#D8CBB9" strokeWidth="2" />
          <ellipse cx="304" cy="118" rx="26" ry="9" fill="#EAB308" />
          <ellipse cx="297" cy="116" rx="8" ry="2.5" fill="#FEF08A" opacity="0.7" />
        </svg>
      );

    case 'side_onion_rings':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bg-onion" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#FDF8F0" />
              <stop offset="100%" stopColor="#EBDED0" />
            </radialGradient>
            <linearGradient id="ring-crust" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5BA42" />
              <stop offset="55%" stopColor="#D68216" />
              <stop offset="100%" stopColor="#A65A0A" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bg-onion)" />
          <ellipse cx="200" cy="236" rx="115" ry="24" fill="#2A1F18" opacity="0.14" />
          <ellipse cx="200" cy="226" rx="112" ry="24" fill="#FAF6F0" stroke="#DDD0BF" strokeWidth="2" />
          {/* Stacked crispy onion rings */}
          <g fill="none" stroke="url(#ring-crust)" strokeWidth="22">
            <ellipse cx="200" cy="206" rx="76" ry="24" />
            <ellipse cx="196" cy="176" rx="68" ry="22" />
            <ellipse cx="204" cy="148" rx="60" ry="20" />
            <ellipse cx="198" cy="122" rx="50" ry="18" />
            <ellipse cx="202" cy="98" rx="38" ry="15" />
          </g>
          {/* Golden highlight strokes */}
          <g fill="none" stroke="#FDE68A" strokeWidth="3" opacity="0.55" strokeDasharray="18 22">
            <ellipse cx="200" cy="202" rx="74" ry="20" />
            <ellipse cx="196" cy="172" rx="66" ry="18" />
            <ellipse cx="204" cy="144" rx="58" ry="16" />
            <ellipse cx="198" cy="118" rx="48" ry="14" />
          </g>
        </svg>
      );

    case 'drink_cola':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bg-cola" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#FDF9F3" />
              <stop offset="100%" stopColor="#EAE0D3" />
            </radialGradient>
            <linearGradient id="cola-liquid" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4A1D12" />
              <stop offset="50%" stopColor="#260D08" />
              <stop offset="100%" stopColor="#140604" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bg-cola)" />
          <ellipse cx="200" cy="256" rx="58" ry="13" fill="#1E1916" opacity="0.16" />
          {/* Straw */}
          <path d="M226 36 L210 105" stroke="#C81D25" strokeWidth="9" strokeLinecap="round" />
          {/* Glass body */}
          <path d="M148 86 L162 246 Q200 258 238 246 L252 86 Z" fill="#FFFFFF" opacity="0.55" stroke="#D5C8B8" strokeWidth="2.5" />
          {/* Cola fill */}
          <path d="M153 108 L165 240 Q200 250 235 240 L247 108 Z" fill="url(#cola-liquid)" />
          {/* Foam top */}
          <ellipse cx="200" cy="108" rx="47" ry="10" fill="#B97A56" opacity="0.85" />
          <ellipse cx="200" cy="108" rx="40" ry="7" fill="#E6C2A8" opacity="0.5" />
          {/* Ice cubes */}
          <rect x="172" y="114" width="24" height="22" rx="4" fill="#FFFFFF" opacity="0.28" transform="rotate(-12 184 125)" />
          <rect x="202" y="120" width="24" height="22" rx="4" fill="#FFFFFF" opacity="0.24" transform="rotate(14 214 131)" />
          <rect x="184" y="142" width="22" height="20" rx="4" fill="#FFFFFF" opacity="0.2" transform="rotate(6 195 152)" />
          {/* Carbonation bubbles */}
          <circle cx="176" cy="192" r="2.2" fill="#FDE68A" opacity="0.45" />
          <circle cx="216" cy="178" r="1.8" fill="#FDE68A" opacity="0.4" />
          <circle cx="198" cy="214" r="2" fill="#FDE68A" opacity="0.45" />
          <circle cx="222" cy="204" r="1.5" fill="#FFFFFF" opacity="0.4" />
          {/* Glass highlight */}
          <path d="M160 102 L170 234" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.35" />
          {/* Cup rim */}
          <ellipse cx="200" cy="86" rx="52" ry="11" fill="none" stroke="#E5DACB" strokeWidth="3" />
        </svg>
      );

    case 'drink_cider':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bg-cider" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#FDF9F3" />
              <stop offset="100%" stopColor="#E9E2D6" />
            </radialGradient>
            <linearGradient id="cider-liquid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ECFDF5" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#D1FAE5" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#A7F3D0" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bg-cider)" />
          <ellipse cx="200" cy="256" rx="58" ry="13" fill="#1E1916" opacity="0.14" />
          {/* Lime wedge on rim */}
          <circle cx="248" cy="86" r="24" fill="#16A34A" />
          <circle cx="248" cy="86" r="19" fill="#DCFCE7" />
          <circle cx="248" cy="86" r="15" fill="#4ADE80" />
          {/* Glass */}
          <path d="M148 86 L162 246 Q200 258 238 246 L252 86 Z" fill="#FFFFFF" opacity="0.65" stroke="#CBD5E1" strokeWidth="2.5" />
          {/* Sparkling clear liquid */}
          <path d="M153 108 L165 240 Q200 250 235 240 L247 108 Z" fill="url(#cider-liquid)" />
          <ellipse cx="200" cy="108" rx="47" ry="10" fill="#FFFFFF" opacity="0.8" />
          {/* Ice cubes */}
          <rect x="170" y="118" width="24" height="22" rx="5" fill="#FFFFFF" opacity="0.72" transform="rotate(-10 182 129)" />
          <rect x="204" y="124" width="24" height="22" rx="5" fill="#FFFFFF" opacity="0.68" transform="rotate(14 216 135)" />
          {/* Crisp fizz bubbles */}
          <circle cx="178" cy="186" r="3" fill="#FFFFFF" opacity="0.9" />
          <circle cx="212" cy="172" r="2.5" fill="#FFFFFF" opacity="0.85" />
          <circle cx="195" cy="208" r="3.2" fill="#FFFFFF" opacity="0.9" />
          <circle cx="220" cy="212" r="2.2" fill="#FFFFFF" opacity="0.85" />
          <circle cx="184" cy="224" r="2" fill="#FFFFFF" opacity="0.8" />
          <path d="M160 102 L170 234" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
          <ellipse cx="200" cy="86" rx="52" ry="11" fill="none" stroke="#CBD5E1" strokeWidth="3" />
        </svg>
      );

    case 'drink_orange':
    default:
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bg-orange" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#FDF9F3" />
              <stop offset="100%" stopColor="#EDE1D1" />
            </radialGradient>
            <linearGradient id="orange-juice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="50%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bg-orange)" />
          <ellipse cx="200" cy="256" rx="58" ry="13" fill="#1E1916" opacity="0.14" />
          {/* Orange slice on rim */}
          <circle cx="248" cy="88" r="25" fill="#EA580C" />
          <circle cx="248" cy="88" r="20" fill="#FEF3C7" />
          <circle cx="248" cy="88" r="16" fill="#FB923C" />
          {/* Straw */}
          <path d="M174 38 L190 108" stroke="#FAF6F0" strokeWidth="8" strokeLinecap="round" />
          <path d="M174 38 L190 108" stroke="#E5A00D" strokeWidth="8" strokeDasharray="8 8" strokeLinecap="round" />
          {/* Glass */}
          <path d="M148 86 L162 246 Q200 258 238 246 L252 86 Z" fill="#FFFFFF" opacity="0.55" stroke="#DECBB4" strokeWidth="2.5" />
          {/* Orange juice fill */}
          <path d="M153 108 L165 240 Q200 250 235 240 L247 108 Z" fill="url(#orange-juice)" />
          <ellipse cx="200" cy="108" rx="47" ry="10" fill="#FDE68A" opacity="0.85" />
          {/* Ice cubes */}
          <rect x="174" y="116" width="22" height="20" rx="4" fill="#FFFBEB" opacity="0.45" transform="rotate(-8 185 126)" />
          <rect x="206" y="122" width="22" height="20" rx="4" fill="#FFFBEB" opacity="0.4" transform="rotate(12 217 132)" />
          <path d="M160 102 L170 234" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.45" />
          <ellipse cx="200" cy="86" rx="52" ry="11" fill="none" stroke="#E2D2BF" strokeWidth="3" />
        </svg>
      );
  }
}

export function MenuVisual({
  imageKey,
  customImageUrl,
  alt,
  className = '',
  zoomOnHover = false,
}: MenuVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const photoSrc =
    customImageUrl && customImageUrl.trim().length > 0
      ? customImageUrl.trim()
      : PHOTO_ASSETS[imageKey];

  if (photoSrc && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F2E9DC] ${className}`}>
        <img
          src={photoSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover ${
            zoomOnHover
              ? 'transition-transform duration-300 ease-out group-hover:scale-[1.03]'
              : ''
          }`}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F2E9DC] ${className}`} role="img" aria-label={alt}>
      <div
        className={`w-full h-full ${
          zoomOnHover ? 'transition-transform duration-300 ease-out group-hover:scale-[1.03]' : ''
        }`}
      >
        <CulinaryIllustration imageKey={imageKey} />
      </div>
    </div>
  );
}
