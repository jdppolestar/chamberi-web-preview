const PIEZAS = {
  peon: '<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" fill="currentColor" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;"><circle cx="50" cy="28" r="18"/><path d="M32 50 L68 50 L62 76 L38 76 Z"/><rect x="22" y="80" width="56" height="10"/><path d="M18 96 L82 96 L88 124 L12 124 Z"/><rect x="6" y="128" width="88" height="10"/></svg>',
  torre: '<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" fill="currentColor" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;"><path d="M12 8 L24 8 L24 22 L36 22 L36 8 L48 8 L48 22 L52 22 L52 8 L64 8 L64 22 L76 22 L76 8 L88 8 L88 32 L12 32 Z"/><rect x="20" y="36" width="60" height="8"/><path d="M28 48 L72 48 L66 100 L34 100 Z"/><rect x="20" y="104" width="60" height="10"/><path d="M14 118 L86 118 L92 132 L8 132 Z"/></svg>',
  caballo: '<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" fill="currentColor" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;"><path d="M30 12 C 22 22 18 32 22 44 C 18 50 16 58 22 62 L 14 70 L 12 86 L 22 96 L 78 96 L 84 80 C 84 60 80 46 72 36 C 64 26 56 18 48 14 C 42 10 36 10 30 12 Z"/><circle cx="38" cy="32" r="3" fill="#fff"/><rect x="14" y="100" width="72" height="10"/><path d="M8 114 L92 114 L98 132 L2 132 Z"/></svg>',
  alfil: '<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" fill="currentColor" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;"><circle cx="50" cy="14" r="8"/><path d="M28 32 C 28 22 38 18 50 18 C 62 18 72 22 72 32 C 72 46 64 60 60 76 L 40 76 C 36 60 28 46 28 32 Z"/><rect x="32" y="80" width="36" height="8"/><path d="M26 92 L74 92 L68 116 L32 116 Z"/><path d="M16 120 L84 120 L92 132 L8 132 Z"/></svg>',
  dama: '<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" fill="currentColor" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;"><circle cx="14" cy="14" r="6"/><circle cx="32" cy="8" r="6"/><circle cx="50" cy="6" r="6"/><circle cx="68" cy="8" r="6"/><circle cx="86" cy="14" r="6"/><path d="M10 22 L 22 50 L 38 28 L 50 54 L 62 28 L 78 50 L 90 22 L 92 76 L 8 76 Z"/><rect x="20" y="80" width="60" height="8"/><path d="M26 92 L74 92 L68 116 L32 116 Z"/><path d="M14 120 L86 120 L94 132 L6 132 Z"/></svg>',
  rey: '<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" fill="currentColor" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;"><rect x="46" y="0" width="8" height="22"/><rect x="38" y="8" width="24" height="6"/><path d="M22 26 L78 26 L72 56 L28 56 Z"/><path d="M28 58 L72 58 C 72 80 60 78 50 96 C 40 78 28 80 28 58 Z"/><rect x="22" y="100" width="56" height="8"/><path d="M28 112 L72 112 L66 124 L34 124 Z"/><path d="M14 128 L86 128 L92 138 L8 138 Z"/></svg>'
};

function insertPieces() {
  document.querySelectorAll('[data-piece]').forEach(el => {
    const name = el.dataset.piece;
    if (PIEZAS[name]) el.innerHTML = PIEZAS[name];
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', insertPieces);
} else {
  insertPieces();
}
