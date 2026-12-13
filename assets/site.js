/* ChessScroll — the gallery diagrams.
   The hero is a real screen recording of the app; nothing here drives it.
   What is left is four historical positions drawn as still diagrams — a
   framed exhibit does not move, and a printed diagram is how chess has
   shown these moments for a century.
   Every FEN and move below came out of python-chess replaying the published
   game score and asserting the notation matches; see tools-verify-games.py.
   Board index 0 = a8 … 63 = h1, the order FEN already speaks. */
(() => {
'use strict';

const GAMES = {
  fischer: {
    title:'The Game of the Century', players:'Donald Byrne vs Bobby Fischer',
    where:'New York · 17 October 1956', label:'17…Be6',
    fen:'r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17',
    move:'g4e6'
  },
  morphy: {
    title:'The Opera Game', players:'Paul Morphy vs Duke Karl & Count Isouard',
    where:'Paris Opera · 1858', label:'16.Qb8+',
    fen:'4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16',
    move:'b3b8'
  },
  immortal: {
    title:'The Immortal Game', players:'Adolf Anderssen vs Lionel Kieseritzky',
    where:'London · 21 June 1851', label:'23.Be7#',
    fen:'r1bk3r/p2p1pNp/n2B1n2/1p1NP2P/6P1/3P4/P1P1K3/q5b1 w - - 0 23',
    move:'d6e7'
  },
  tal: {
    title:'The Sacrifice', players:'Mikhail Botvinnik vs Mikhail Tal',
    where:'World Championship, Moscow · 1960', label:'21…Nf4',
    fen:'2r3k1/pp4bp/3p2p1/3Ppb1n/1qr5/2N1B1PP/PP2QPBK/R1R5 b - - 1 21',
    move:'h5f4'
  }
};

const FILES = 'abcdefgh';
const nameSq = s => (8 - +s[1]) * 8 + FILES.indexOf(s[0]);
const isWhite = p => p === p.toUpperCase();

function parseFEN(fen){
  const [place, turn] = fen.split(' ');
  const b = new Array(64).fill('');
  let i = 0;
  for (const ch of place){
    if (ch === '/') continue;
    if (ch >= '1' && ch <= '8') i += +ch; else b[i++] = ch;
  }
  return {board: b, white: turn === 'w'};
}

/** Draw the position as it stood the instant after the famous move, with the
    two squares of that move washed — the way the diagram is printed. */
function diagram(el, g){
  const {board, white} = parseFEN(g.fen);
  const flip = !white;                        // the player who moved sits low
  const slot = i => flip ? 63 - i : i;

  const squares = [];
  for (let i = 0; i < 64; i++){
    const src = flip ? 63 - i : i;
    const r = src >> 3, f = src % 8;
    const d = document.createElement('div');
    d.className = (r + f) % 2 === 0 ? 'sq l' : 'sq d';
    el.appendChild(d);
    squares.push(d);
  }

  const from = nameSq(g.move.slice(0, 2)), to = nameSq(g.move.slice(2, 4));
  let piece = board[from];
  if (piece.toLowerCase() === 'p' && (to < 8 || to >= 56)) piece = isWhite(piece) ? 'Q' : 'q';
  board[to] = piece; board[from] = '';
  squares[slot(from)].classList.add('hl');
  squares[slot(to)].classList.add('hl');

  for (let i = 0; i < 64; i++){
    if (!board[i]) continue;
    const p = board[i], s = slot(i);
    const pc = document.createElement('div');
    pc.className = 'pc';
    pc.style.backgroundImage =
      `url(assets/pieces/${isWhite(p) ? 'w' : 'b'}${p.toUpperCase()}.svg)`;
    pc.style.transform = `translate(${(s % 8) * 100}%,${(s >> 3) * 100}%)`;
    el.appendChild(pc);
  }
}

document.querySelectorAll('.mount').forEach(fig => {
  const g = GAMES[fig.dataset.game];
  if (!g) return;
  const board = fig.querySelector('.board');
  fig.querySelector('.plate-move').textContent = g.label;
  fig.querySelector('.plate-title').textContent = g.title;
  fig.querySelector('.plate-sub').textContent = `${g.players} · ${g.where}`;
  board.setAttribute('aria-label',
    `${g.title}: ${g.players}, ${g.where}. The position after ${g.label}.`);
  diagram(board, g);
});

/* ───────────────────────────  reveal  ────────────────────────────── */
const reveal = document.querySelectorAll(
  '.steps, .gallery .over, .gallery .display, .gallery .body, .rail, ' +
  '.rail-note, .prod-copy, .prod-shot, .quote, .get .display, .price, ' +
  '.get .cta, .faq'
);
const show = el => el.classList.add('in');

if (!('IntersectionObserver' in window)){
  reveal.forEach(show);
} else {
  reveal.forEach(el => el.classList.add('rv'));
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting){ show(e.target); io.unobserve(e.target); } });
  }, {rootMargin: '0px 0px -60px 0px', threshold: 0});
  reveal.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });
  // nothing is allowed to stay invisible once the page has settled
  addEventListener('load', () => setTimeout(() => reveal.forEach(el => {
    if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) show(el);
  }), 400));
}

})();
