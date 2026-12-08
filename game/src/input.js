// NEON HARBOR — input.js
// Keyboard + mouse/sentuh. State dibaca main.js tiap frame.
//  Z / ArrowLeft = flipper kiri,  X / ArrowRight = flipper kanan,
//  Space / ArrowDown = tahan charge launch (lepas = luncurkan),
//  Enter = mulai / main lagi. Klik kiri/kanan kanvas = flipper.
const Input = {
  left: false,
  right: false,
  launchHeld: false,
  launchReleased: false, // true satu frame saat Space dilepas
  startPressed: false,   // true satu frame saat Enter ditekan
  _launchWas: false,
};

function keyForFlipper(code) {
  if (code === 'KeyZ' || code === 'ArrowLeft') return 'left';
  if (code === 'KeyX' || code === 'ArrowRight' || code === 'Slash') return 'right';
  return null;
}

function attachInput(canvas) {
  window.addEventListener('keydown', function (e) {
    const f = keyForFlipper(e.code);
    if (f) { Input[f] = true; e.preventDefault(); return; }
    if (e.code === 'Space' || e.code === 'ArrowDown') {
      Input.launchHeld = true; e.preventDefault(); return;
    }
    if (e.code === 'Enter') { Input.startPressed = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', function (e) {
    const f = keyForFlipper(e.code);
    if (f) { Input[f] = false; return; }
    if (e.code === 'Space' || e.code === 'ArrowDown') {
      Input.launchHeld = false;
      Input.launchReleased = true;
    }
  });
  // Mouse / sentuh: belah kanvas jadi dua.
  function pressAt(clientX) {
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    const x = clientX - r.left;
    if (x < r.width / 2) Input.left = true; else Input.right = true;
  }
  function releaseAll() { Input.left = false; Input.right = false; }
  if (canvas) {
    canvas.addEventListener('mousedown', function (e) { pressAt(e.clientX); });
    canvas.addEventListener('mouseup', releaseAll);
    canvas.addEventListener('mouseleave', releaseAll);
    canvas.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches[0]) pressAt(e.touches[0].clientX);
      e.preventDefault();
    }, { passive: false });
    canvas.addEventListener('touchend', releaseAll);
  }
}

// Dipanggil tiap frame sesudah dibaca: bersihkan flag sekali-pakai.
function endFrameInput() {
  Input.launchReleased = false;
  Input.startPressed = false;
}

// Untuk bot/tes headless: set flipper dari luar.
function setFlipper(side, down) {
  if (side === 'left') Input.left = !!down;
  if (side === 'right') Input.right = !!down;
}
