const effectWaterMask = new Image();
effectWaterMask.src = "rpg_map_layers/water-detailed.png";
const tripoTeapot = new Image();
const teapotAsset = document.querySelector('meta[name="tripo-teapot"]')?.content;
if (teapotAsset) tripoTeapot.src = teapotAsset;
const waterAnimation = document.createElement("canvas");
const waterContext = waterAnimation.getContext("2d");
let previousWaterFrame = -1;

// Positions sampled from grass in the original terrain artwork.
const grassClumps = [
  [68, 747], [70, 790], [513, 803], [472, 729], [541, 724], [579, 724], [549, 737], [128, 801],
  [571, 734], [479, 727], [1089, 731], [1069, 669], [1081, 731], [980, 678], [1076, 676], [943, 660],
  [1153, 656], [952, 667], [935, 666], [1074, 698], [1063, 700], [1071, 700], [1090, 704], [1005, 659],
  [1206, 657], [812, 679], [1024, 677], [819, 728], [978, 674], [1076, 674], [1061, 726], [1151, 666],
  [935, 668], [1149, 668], [909, 658], [928, 686], [1126, 664], [1129, 741], [1063, 706], [1205, 655],
  [826, 737], [807, 687], [1017, 714], [814, 739], [1051, 716], [832, 691], [1058, 718], [844, 722],
  [1051, 721], [1170, 667], [872, 743], [878, 691], [1192, 661], [1125, 740], [907, 687], [1003, 651],
  [876, 561], [821, 561], [880, 524], [824, 522], [884, 558], [828, 558], [862, 519], [832, 521],
  [917, 569], [857, 551], [858, 533], [911, 554], [913, 571], [852, 530], [910, 547], [909, 566],
  [850, 550], [1107, 562], [1135, 545], [1465, 539], [1270, 536], [1171, 557], [1480, 535], [1393, 574],
  [1490, 530], [1382, 576], [1270, 530], [1368, 574], [1366, 565], [1257, 521], [1341, 568], [1112, 561],
  [1328, 577], [1089, 564], [1105, 561], [1250, 548], [1140, 543], [1288, 548], [1200, 555], [1413, 577],
  [1206, 580], [1428, 570], [1218, 568], [1226, 522], [1445, 566], [1120, 564], [1095, 554], [1173, 549],
  [1285, 552], [1177, 543], [1255, 550], [1148, 550], [223, 862], [197, 883], [234, 854], [531, 917],
  [244, 860], [245, 865], [91, 875], [243, 867], [236, 869], [205, 880], [223, 866], [1017, 918],
  [1462, 910], [999, 911], [1435, 922], [1097, 902], [1453, 900], [1453, 920], [1051, 906], [1108, 888],
  [1432, 903], [1422, 924], [1089, 906], [1222, 918], [1222, 877], [1245, 913], [921, 912], [1259, 871],
  [1475, 908], [967, 910], [1118, 885], [1456, 905], [1443, 924], [1090, 907], [1102, 886], [1079, 900],
  [1080, 881], [1129, 897], [1475, 898], [1246, 920], [1273, 924], [1289, 885], [1280, 927], [1138, 908],
  [1308, 887], [1465, 906], [1316, 925], [1352, 922], [1056, 899], [1267, 883], [920, 861], [1257, 921],
  [1288, 878], [1222, 928], [1262, 884], [1330, 910], [1461, 913], [1309, 911], [1538, 915], [1617, 569],
  [1610, 567], [1635, 563], [2000, 637], [1908, 595], [1897, 596], [1886, 591], [1873, 594], [1865, 603],
  [1848, 605], [1862, 607], [1836, 605], [2007, 612], [1938, 602], [1964, 592], [2160, 591], [2120, 488],
  [2135, 462], [2025, 491], [2285, 510], [2148, 533], [2272, 511], [2206, 526], [2066, 576], [2216, 522],
  [2079, 570], [2288, 511], [2143, 541], [2270, 509], [2494, 427], [2632, 452], [2644, 451], [2667, 448],
  [2502, 427], [2786, 706], [2734, 647], [2779, 703], [2723, 671], [3028, 560], [3213, 526], [3183, 485],
  [3199, 489], [3172, 506], [3283, 556], [3339, 555], [3333, 581], [3222, 528], [3323, 546], [3207, 521],
  [3321, 548], [1986, 914], [1996, 871], [1986, 921], [2021, 860], [2035, 915], [2046, 868], [2003, 919],
  [2003, 875], [1980, 874], [1982, 917], [2039, 860], [2039, 865], [2868, 882], [3026, 886], [2974, 902]
];
const blossoms = [
  { x: 10, y: 324, width: 243, spread: 223, count: 30 },
  { x: 2019, y: 567, width: 136, spread: 190, count: 25 },
  { x: 2811, y: 42, width: 540, spread: 366, count: 31 }
];

function variation(index, seed) {
  return ((Math.imul(index + seed, 1597334677) ^ Math.imul(index + 17, 3812015801)) >>> 0) / 4294967296;
}

function tintWaterBase(context) {
  const surface = document.createElement("canvas");
  surface.width = effectWaterMask.naturalWidth;
  surface.height = effectWaterMask.naturalHeight;
  const brush = surface.getContext("2d");
  brush.drawImage(effectWaterMask, 0, 0);
  brush.globalCompositeOperation = "source-in";
  brush.fillStyle = "#42a4b2";
  brush.fillRect(0, 0, surface.width, surface.height);

  context.save();
  context.globalCompositeOperation = "color";
  context.globalAlpha = 0.94;
  context.drawImage(surface, 0, 0);
  context.restore();
}

function drawWaterMotion(context, seconds, width, height) {
  if (!effectWaterMask.naturalWidth) return;
  const frame = Math.floor(seconds * 25);
  if (frame !== previousWaterFrame) {
    if (waterAnimation.width !== effectWaterMask.naturalWidth) {
      waterAnimation.width = effectWaterMask.naturalWidth;
      waterAnimation.height = effectWaterMask.naturalHeight;
    }
    previousWaterFrame = frame;
    const w = waterAnimation.width;
    const h = waterAnimation.height;
    const phase = frame / 25;
    waterContext.clearRect(0, 0, w, h);
    for (let i = 0; i < 1850; i += 1) {
      const x = Math.floor((variation(i, 43) * w + phase * (7 + variation(i, 89) * 12)) % w);
      const y = Math.floor(326 + variation(i, 61) * 144 + Math.sin(i + phase * 2) * 1.5);
      const shimmer = (Math.sin(phase * 4 + i * 0.7) + 1) / 2;
      if (shimmer < 0.25) continue;
      const length = 3 + Math.floor(variation(i, 14) * 13);
      waterContext.fillStyle = shimmer > 0.73 ? "#bef0f1c4" : "#87ced4ad";
      waterContext.fillRect(x, y, length, 1);
      if (shimmer > 0.83) {
        waterContext.fillStyle = "#f4ffffb9";
        waterContext.fillRect(x + 1, y - 1, Math.max(1, length - 6), 1);
      }
    }
    for (const [x1, x2, y1, y2] of [[91, 158, 7, 111], [1267, 1305, 50, 123]]) {
      for (let i = 0; i < 98; i += 1) {
        const x = Math.round(x1 + variation(i, 5) * (x2 - x1));
        const y = Math.floor(y1 + (variation(i, 62) * (y2 - y1) + phase * (24 + variation(i, 90) * 30)) % (y2 - y1));
        waterContext.fillStyle = i % 3 ? "#87ced4ad" : "#f5ffffbe";
        waterContext.fillRect(x, y, 1 + i % 2, 3 + i % 9);
      }
    }
    drawShoals(phase);
    waterContext.globalCompositeOperation = "destination-in";
    waterContext.drawImage(effectWaterMask, 0, 0);
    waterContext.globalCompositeOperation = "source-over";
  }
  context.drawImage(waterAnimation, 0, 0, width, height);
}

function inView(x, y, camera, margin = 22) {
  return x >= camera.x - margin && x <= camera.x + camera.width + margin &&
    y >= camera.y - margin && y <= camera.y + camera.height + margin;
}

function drawGrass(context, time, camera) {
  for (const [gx, gy] of grassClumps) {
    if (!inView(gx, gy, camera)) continue;
    const gust = Math.sin(time * 2.2 - gx * 0.020 + gy * 0.006);
    if (gust < -0.05) continue;
    const tilt = Math.round(gust * 5);
    context.fillStyle = "#629c22a4";
    context.fillRect(gx, gy - 5, 2, 5);
    context.fillRect(gx + 2, gy - 9, 2 + tilt, 2);
    context.fillStyle = gust > 0.78 ? "#dbf67482" : "#bde54883";
    context.fillRect(gx + tilt, gy - 10, 2, 2);
    context.fillRect(gx + tilt + 4, gy - 6, 2, 2);
  }
}

function drawPetals(context, seconds, camera) {
  for (const [index, tree] of blossoms.entries()) {
    if (tree.x + tree.width + 215 < camera.x || tree.x > camera.x + camera.width || tree.y + tree.spread + 220 < camera.y || tree.y > camera.y + camera.height) continue;
    for (let i = 0; i < tree.count; i += 1) {
      const seed = index * 71 + i;
      const cycle = (seconds * (0.108 + variation(seed, 72) * 0.065) + variation(seed, 66)) % 1;
      const x = Math.round(tree.x + tree.width * variation(seed, 26) + cycle * 163 + Math.sin(seconds * 2 + seed) * 17);
      const y = Math.round(tree.y + tree.spread * variation(seed, 103) + cycle * 138 + Math.sin(seconds + seed) * 10);
      if (!inView(x, y, camera) || cycle < 0.1 || cycle > 0.94) continue;
      const twist = Math.floor(seconds * 4 + seed) % 4;
      context.fillStyle = twist % 2 ? "#ffaec9" : "#ffc6dc";
      context.fillRect(x, y, twist % 2 ? 7 : 5, 3);
      context.fillRect(x + 2, y - 2, 3, 3);
      context.fillStyle = "#ffe4ed";
      context.fillRect(x + 1, y - 1, 2, 2);
      context.fillStyle = "#e77daba0";
      context.fillRect(x + 4, y + 2, 2, 1);
    }
  }
}

function drawTeaSet(context, seconds, camera, animate) {
  const x = 765;
  const y = 397;
  if (!inView(x, y, camera)) return;
  if (tripoTeapot.naturalWidth) {
    const size = 24;
    const height = Math.round(size * tripoTeapot.naturalHeight / tripoTeapot.naturalWidth);
    context.drawImage(tripoTeapot, x - 4, y - height + 7, size, height);
  } else {
    context.fillStyle = "#6b4129";
    context.fillRect(x, y + 3, 13, 4);
    context.fillRect(x + 4, y - 5, 9, 11);
    context.fillRect(x + 11, y - 2, 7, 3);
    context.fillStyle = "#b67639";
    context.fillRect(x + 4, y - 4, 8, 2);
    context.fillRect(x + 14, y - 3, 3, 2);
    context.fillStyle = "#81cbb5";
    context.fillRect(x + 4, y, 8, 3);
    context.fillStyle = "#ffe098";
    context.fillRect(x + 7, y - 7, 3, 2);
  }
  context.fillStyle = "#fce9b6";
  context.fillRect(x - 10, y + 4, 7, 4);
  context.fillRect(x - 3, y + 5, 2, 2);
  context.fillStyle = "#9d523b";
  context.fillRect(x - 9, y + 3, 5, 1);
  if (!animate) return;
  for (let i = 0; i < 5; i += 1) {
    const rise = (seconds * 0.62 + i / 5) % 1;
    const sx = Math.round(x + 8 + Math.sin(rise * 8 + i) * (1 + rise * 6));
    const sy = y - 9 - Math.round(rise * 35);
    context.fillStyle = rise < 0.44 ? "#fff4d9b0" : "#fff7e86f";
    context.fillRect(sx, sy, 2, 3);
    context.fillRect(sx + 2, sy - 2, 3, 2);
  }
}

const pondRoutes = [
  [[300, 430], [329, 428], [371, 424], [412, 426], [449, 429]],
  [[1178, 431], [1212, 438], [1256, 442], [1295, 433], [1335, 424], [1373, 420], [1417, 421], [1451, 423]]
];
const insectClearings = [[172, 515], [500, 610], [971, 549], [1439, 638], [1690, 426], [1982, 557], [2525, 576], [2830, 432], [3076, 484], [3220, 592]];
const flameLights = [[899, 390], [1150, 390], [403, 590], [138, 692], [2041, 360], [2455, 357], [2984, 376], [3040, 393], [3247, 661]];

function drawShoals(phase) {
  for (const [index, route] of pondRoutes.entries()) {
    for (let i = 0; i < 3; i += 1) {
      const travel = (phase * 0.34 + 0.19 * i + index) % (route.length * 2 - 2);
      const mirrored = travel >= route.length - 1;
      const place = mirrored ? route.length * 2 - 2 - travel : travel;
      const start = route[Math.floor(place)];
      const end = route[Math.min(route.length - 1, Math.floor(place) + 1)];
      const mix = place % 1;
      const x = Math.round(start[0] + (end[0] - start[0]) * mix);
      const y = Math.round(start[1] + (end[1] - start[1]) * mix + Math.sin(phase * 1.3 + i) * 2 + i * 2);
      const direction = mirrored ? -1 : 1;
      waterContext.fillStyle = i ? "#9cd6d6ad" : "#f7ab6eca";
      waterContext.fillRect(x - 2, y, 6, 2);
      waterContext.fillRect(x - direction * 4, y - 1, 2, 3);
      waterContext.fillStyle = "#bef0f19f";
      waterContext.fillRect(x - direction * (4 + Math.floor(phase * 4) % 5), y + 2, 6, 1);
    }
  }
}

function drawBreezeLife(context, seconds, camera) {
  for (const [i, [ox, oy]] of insectClearings.entries()) {
    for (let wing = 0; wing < 2; wing += 1) {
      const phase = seconds * (0.58 + wing * 0.09) + i * 2.3 + wing * 1.7;
      const x = Math.round(ox + Math.sin(phase) * (16 + wing * 12));
      const y = Math.round(oy + Math.cos(phase * 1.58) * 9 - 7 * wing);
      if (!inView(x, y, camera)) continue;
      const flap = Math.floor(seconds * 13 + i + wing) % 3;
      context.fillStyle = wing ? "#fdba75" : "#fff2a0";
      context.fillRect(x - 2 - flap, y - 2, 2 + flap, 2);
      context.fillRect(x + 1, y - 2, 2 + flap, 2);
      context.fillStyle = "#fff4c7";
      context.fillRect(x - 1, y, 3, 2);
      context.fillStyle = "#795739";
      context.fillRect(x, y, 1, 3);
    }
  }
}

function drawLanternGlow(context, seconds, camera) {
  for (const [index, [x, y]] of flameLights.entries()) {
    if (!inView(x, y, camera)) continue;
    const phase = Math.floor(seconds * 8 + index * 1.81);
    context.fillStyle = phase % 7 < 4 ? "#ffdf811a" : "#ffba6716";
    context.fillRect(x - 17, y - 10, 34, 20);
    context.fillRect(x - 12, y - 15, 24, 30);
    context.fillStyle = phase % 5 ? "#ffdf8962" : "#fff0b697";
    context.fillRect(x - 3, y - 4, 7, 7);
    context.fillStyle = "#fff5bd9c";
    context.fillRect(x, y - 3, 2, 4);
  }
}

function drawWorldEffects(context, time, camera, width, height, animate) {
  const seconds = time / 1000;
  if (animate) {
    drawWaterMotion(context, seconds, width, height);
    drawGrass(context, seconds, camera);
    drawPetals(context, seconds, camera);
    drawBreezeLife(context, seconds, camera);
    drawLanternGlow(context, seconds, camera);
  }
  drawTeaSet(context, seconds, camera, animate);
}
