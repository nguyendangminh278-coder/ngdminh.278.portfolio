const grassClumps = [[492,894],[577,909],[236,401],[1094,284],[822,913],[1010,872],[1188,925],[656,915],[1412,511]];
const blossoms = [
  {x:420,y:66,width:150,spread:57,count:18},
  {x:1204,y:357,width:97,spread:52,count:14},
  {x:985,y:844,width:134,spread:58,count:10}
];
function variation(index, seed) {
  return ((Math.imul(index + seed, 1597334677) ^ Math.imul(index + 17, 3812015801)) >>> 0) / 4294967296;
}

// Flow around the island. Skip the bridge and the part hidden by the tower.
function drawWaterMotion(context, seconds) {
  for (let i=0;i<250;i++) {
    const a=(variation(i,12)*Math.PI*2 + seconds*(.09+variation(i,5)*.07))%(2*Math.PI);
    const lane=variation(i,2)*48-24;
    const x=Math.round(750+(312+lane)*Math.cos(a));
    const y=Math.round(520+(157+lane)*Math.sin(a));
    if ((y>600 && Math.abs(x-745)<58) || (y<470 && Math.abs(x-745)<108)) continue;
    const pulse=Math.sin(a*5+seconds*2+i);
    if (pulse<0) continue;
    context.fillStyle=pulse>.85?"#ddffffb0":"#5ceeff90";
    context.fillRect(x,y,4+Math.round(pulse*7),2);
    if(pulse>.92) context.fillRect(x+4,y-2,3,5);
  }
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
  const x = 623;
  const y = 214;
  if (!inView(x, y, camera)) return;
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

const insectClearings = [[220,424],[482,225],[1000,236],[1250,430],[455,852],[940,882],[578,493]];
const flameLights = [[766,159],[840,162],[311,269],[390,230],[741,462],[699,687],[796,687],[695,517],[791,510],[1176,686],[1266,695],[297,706],[174,524],[407,721]];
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
    if(valleyWeather.season === "spring") drawPetals(context, seconds, camera);
    if(valleyWeather.season !== "winter") drawBreezeLife(context, seconds, camera);
    drawLanternGlow(context, seconds, camera);
  }
  drawTeaSet(context, seconds, camera, animate);
}
