// NEON HARBOR — input.js
// Keyboard + mouse. Z / panah kiri = flipper kiri, / / panah kanan = flipper
// kanan, Spasi = launch (tahan = isi daya, lepas = luncurkan). Klik kiri /
// kanan layar = flipper; klik area plunger = isi daya launch.
var NH = window.NH || (window.NH = {});

NH.Input = (function () {
  var keys = {};
  var onEvent = null; // callback(namaEvent) — dipakai main.js

  function isLeftFlipper(e) {
    return e.code === 'KeyZ' || e.code === 'ArrowLeft';
  }
  function isRightFlipper(e) {
    return e.code === 'Slash' || e.code === 'ArrowRight';
  }
  function isSpace(e) {
    return e.code === 'Space';
  }

  function handleDown(e) {
    if (isSpace(e)) e.preventDefault();
    if (e.repeat) return;
    keys[e.code] = true;
    if (!onEvent) return;
    if (isLeftFlipper(e)) onEvent('flipperLDown');
    else if (isRightFlipper(e)) onEvent('flipperRDown');
    else if (isSpace(e)) onEvent('spaceDown');
  }

  function handleUp(e) {
    keys[e.code] = false;
    if (!onEvent) return;
    if (isLeftFlipper(e)) onEvent('flipperLUp');
    else if (isRightFlipper(e)) onEvent('flipperRUp');
    else if (isSpace(e)) onEvent('spaceUp');
  }

  // Klik di area plunger (kanan bawah) = isi daya; di tempat lain = flipper.
  function handleMouseDown(e) {
    if (!onEvent) return;
    var rect = e.target.getBoundingClientRect();
    var x = e.clientX - rect.left;
    var y = e.clientY - rect.top;
    if (x > 410 && y > 680) {
      onEvent('spaceDown');
      return;
    }
    if (x < rect.width / 2) onEvent('flipperLDown');
    else onEvent('flipperRDown');
  }

  function handleMouseUp(e) {
    if (!onEvent) return;
    var rect = e.target.getBoundingClientRect();
    var x = e.clientX - rect.left;
    var y = e.clientY - rect.top;
    if (x > 410 && y > 680) {
      onEvent('spaceUp');
      return;
    }
    if (x < rect.width / 2) onEvent('flipperLUp');
    else onEvent('flipperRUp');
  }

  function attach(canvas, callback) {
    onEvent = callback;
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    // Cegah menu konteks saat klik kanan di canvas.
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  return { attach: attach };
})();
