export function OccultSeal() {
  return <svg className="occult-seal" viewBox="0 0 200 200" aria-hidden="true">
    <defs><path id="sealPath" d="M100,100 m-77,0 a77,77 0 1,1 154,0 a77,77 0 1,1 -154,0" /></defs>
    <circle cx="100" cy="100" r="92" /><circle cx="100" cy="100" r="78" /><circle cx="100" cy="100" r="55" />
    <path d="M100 22 123 73 178 78 137 115 149 169 100 141 51 169 63 115 22 78 77 73Z" />
    <text><textPath href="#sealPath" startOffset="1%">ᚨ · ᚱ · ᚲ · ᚨ · ᚾ · ᚢ · ᛗ · 𓂀 · ᛋ · ᛈ · ᛖ · ᛚ · ᛚ · 𓂀 · </textPath></text>
  </svg>
}
