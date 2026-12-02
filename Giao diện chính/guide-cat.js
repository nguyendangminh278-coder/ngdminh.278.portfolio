const catFur = {
  ".": null, o: "#492738", d: "#905043", a: "#d4874c", g: "#f1b66b",
  b: "#ffe0a0", w: "#fff1d1", p: "#e59985", e: "#301f31", n: "#855166"
};
const catPoses = {
  side: [
    "..oo...............oo....oo......",
    "..odoo.............odo..odo......",
    "...oao.............ogdooado......",
    "...odgo..oooooo....ogggggao......",
    "....odgoodaaaaaooo.aggggbgao.....",
    "..oddooaggggggggdooagggggbgao....",
    ".odagodggggggggggaogggbgeeboo....",
    ".odoodggggggbgggggagggggbggpwo...",
    "..odagggggggggaggggggggbggwwwo...",
    "....oaggggggggagggggggggwwwwo....",
    ".....oaggaggggddagggggggwwoo.....",
    ".....odaaaaagaoddodgaaaaoo.......",
    "......oooooooo...ooooooo........"
  ],
  front: [
    "....oo..........oo....",
    "....odo........odo....",
    "....obdo......odbo....",
    "....ogpdooooooodpgo...",
    "....odagggggggggado...",
    "...ogggbbgbbbgggggo...",
    "...ogggggwggggggggo...",
    "...obgggegggegagbo....",
    "....owggewpwggwwo.....",
    "....owwwwbnbwwwwo.....",
    ".....oooowwwoooo......",
    ".....oagwwwwwgo.......",
    ".....odagwwgdao.......",
    ".....ooooo.oooo......."
  ],
  back: [
    "....oo..........oo....",
    "....ogo........ogo....",
    "....ogao......oago....",
    "....oggaooooooaggo....",
    "....oaggggggggggao....",
    "...oggbgggbgggbgggo...",
    "...oggggbgggbgggggo...",
    "...oggaagggagaagggo...",
    "....ogggggggggggo.....",
    ".....ogggggggggo......",
    ".....oaggggggdao......",
    ".....oddaaaaaodoo.....",
    ".....oooooo.oodoo.....",
    "...........odoo......."
  ]
};

function paintCatFrame(lines) {
  const sprite = document.createElement("canvas");
  sprite.width = Math.max(...lines.map((line) => line.length));
  sprite.height = lines.length;
  const brush = sprite.getContext("2d");
  for (const [y, line] of lines.entries()) {
    for (const [x, key] of [...line].entries()) {
      if (!catFur[key]) continue;
      brush.fillStyle = catFur[key];
      brush.fillRect(x, y, 1, 1);
    }
  }
  return sprite;
}

const catSprites = Object.fromEntries(Object.entries(catPoses).map(([name, pose]) => [name, paintCatFrame(pose)]));

function drawGuideCat(context, time) {
  const cat = journey?.cat ?? restingCat;
  if (!cat) return;
  if (!journey && Math.hypot(player.x - cat.x, player.y - cat.y) > 220) {
    restingCat = null;
    return;
  }
  const across = Math.abs(cat.dx) > Math.abs(cat.dy);
  const pose = across ? catSprites.side : cat.dy < 0 ? catSprites.back : catSprites.front;
  const run = cat.moving && !reducedMotion.matches;
  const stride = run ? Math.floor(time / 83) % 4 : 0;
  const lift = stride === 1 || stride === 3 ? 1 : 0;
  context.save();
  context.translate(Math.round(cat.x), Math.round(cat.y));
  context.fillStyle = "#382a2855";
  context.fillRect(-22, -2, 43, 4);
  context.fillRect(-14, 2, 30, 2);
  context.scale(across && cat.dx < 0 ? -2 : 2, 2);
  const left = -Math.floor(pose.width / 2);
  const top = -pose.height - 2 - lift;
  context.drawImage(pose, left, top);

  // Offset pairs of paws make each step readable at map scale.
  const feet = across ? [-7, -3, 6, 10] : [-6, 4];
  for (const [index, x] of feet.entries()) {
    const step = stride ? ((index + stride) % 3 - 1) * 2 : 0;
    const y = -2 + (run && (index + stride) % 2 ? -1 : 0);
    context.fillStyle = "#492738";
    context.fillRect(x + step, y - 2 - lift, 3, 4);
    context.fillStyle = index % 2 ? "#f1b66b" : "#ffe0a0";
    context.fillRect(x + step + 1, y - 1 - lift, 2, 2);
  }
  if (!across && cat.dy < 0) {
    const curl = !reducedMotion.matches && Math.floor(time / 220) % 2 ? 1 : 0;
    context.fillStyle = "#492738";
    context.fillRect(6 + curl, -5, 4, 2);
    context.fillStyle = "#d4874c";
    context.fillRect(6 + curl, -4, 3, 1);
  }
  context.restore();
}
