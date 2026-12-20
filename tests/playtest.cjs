const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const root = pathToFileURL(path.join(__dirname, "..", "index.html")).href;
const places = {
  about: "About Me", projects: "My Project", work: "My Work",
  skills: "My Skill", certificates: "My Cer", contact: "Contact Me"
};

async function run() {
  const browser = await chromium.launch({ channel: process.env.PLAYTEST_BROWSER || "chrome" });
  try {
    const context = await browser.newContext({ offline: true, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(root);

    await page.waitForFunction(() => typeof expedition !== "undefined" && terrainReady && terrain.naturalWidth);
    assert(await page.evaluate(() => !canWalk(1530, 310) && canWalk(745, 735) && !canWalk(537, 479)));
    const view = page.locator(".map-view");
    assert.deepEqual(await view.boundingBox(), { x: 0, y: 0, width: 1440, height: 900 });
    assert.equal(await page.getByRole("navigation", { name: "Map destinations" }).getByRole("button").count(), 6);

    await page.locator("#boot").waitFor({ state:"detached" });
    await page.locator(".feed-sheep").click();
    assert.equal(await page.locator(".feed-sheep").textContent(), "Happy sheep!");
    for (const season of ["winter", "spring", "autumn", "summer", "auto"]) {
      await page.locator("#weather-toggle").click();
      await page.locator("[data-season=" + season + "]").click();
      if (season !== "auto") assert.equal(await page.evaluate(() => valleyWeather.season), season);
    }
    // A door label opens a room even when the player is far from it.
    assert.equal(await page.locator('[data-door="about"]').evaluate((door) => getComputedStyle(door).backgroundColor), "rgba(0, 0, 0, 0)");
    await page.locator('[data-door="about"]').click();
    await page.waitForFunction(() => interior?.id === "about");
    for (const book of ["My Story", "My Workflow"]) {
      await page.getByRole("button", { name: book, exact: true }).click();
      await page.getByRole("dialog").waitFor();
      await page.waitForFunction(() => document.querySelector(".source-photo img")?.naturalWidth > 0);
      assert.equal(await page.locator(".source-photo img").count(), book === "My Story" ? 5 : 2);
      await page.keyboard.press("Escape");
    }
    await page.getByRole("button", { name: "Exit", exact: true }).click();
    assert(await page.evaluate(() => canWalk(player.x, player.y)));

    await page.locator('[data-door="work"]').click();
    await page.waitForFunction(() => interior?.id==="work");
    await page.goBack();
    await page.waitForFunction(() => !interior && nearestLandmark()?.id==="work");
    await page.goForward();
    await page.waitForFunction(() => interior?.id==="work");
    await page.locator("#room-back").click();
    const steps = [];
    for (const id of ["projects", "work", "skills", "certificates", "contact", "about"]) {
      await page.locator('[data-travel="' + id + '"]').click();
      await page.waitForFunction((id) => journey?.id === id, id);
      const startX = await page.evaluate(() => player.x);
      const result = await page.evaluate(() => new Promise((resolve) => {
        let frames = 0, invalid = 0, leadFrames = 0, catBlocked = 0;
        const observed = () => {
          frames += 1;
          if (!canWalk(player.x, player.y)) invalid += 1;
          if (!journey) return resolve({ frames, invalid, leadFrames, catBlocked, entered: !!interior, x: player.x, room: nearestLandmark()?.id });
          if (journey.cat.distance - journey.runner.distance > 18) leadFrames += 1;
          if (!canWalk(journey.cat.x, journey.cat.y)) catBlocked += 1;
          requestAnimationFrame(observed);
        };
        requestAnimationFrame(observed);
      }));
      assert.equal(result.room, id);
      assert.equal(result.invalid, 0, id + " entered blocked terrain: " + JSON.stringify(result));
      assert(result.frames > 3 && Math.abs(result.x - startX) > 10);
      assert(result.leadFrames > 3 && result.catBlocked === 0 && result.entered, id + " cat guide did not complete safely");
      await page.waitForFunction((name) => interior?.id === name, id);
      steps.push(places[id]);
      await page.getByRole("button", { name: "Exit", exact: true }).click();
      assert(await page.evaluate(() => canWalk(player.x, player.y)));
    }

    // Manual movement takes back control during an automated walk.
    await page.locator('[data-travel="contact"]').click();
    await page.waitForFunction(() => !!journey);
    await page.keyboard.press("ArrowLeft");
    await page.waitForFunction(() => !journey);
    await page.reload();
    await page.waitForFunction(() => typeof terrainReady !== "undefined" && terrainReady);
    async function walk(key, condition, timeout = 6000) {
      await page.keyboard.down(key);
      try { await page.waitForFunction(condition, null, { timeout }); }
      finally { await page.keyboard.up(key); }
    }
    await walk("ArrowUp", () => interior?.id === "contact");
    await page.waitForFunction(() => interior?.id === "contact");
    await page.getByRole("button", { name: "Exit", exact: true }).click();
    await walk("ArrowDown", () => player.y >= 755);
    await walk("ArrowRight", () => player.x > 1055);
    await walk("ArrowDown", () => player.y > 780);
    await walk("ArrowRight", () => interior?.id === "certificates");
    await page.waitForFunction(() => interior?.id === "certificates");
    const inspectFloor = async (count) => {
      // Every trophy must be reachable on foot, even behind the velvet ropes.
      const unreachable = await page.evaluate(() => {
        const queue = [[interior.actor.x,interior.actor.y]];
        const visited = new Set();
        const exhibits = new Set(interior.props.map(p => p.id));
        for (const [x,y] of queue) {
          if(x<0 || x>384 || y<0 || y>256) throw new Error("Gallery route left the room");
          const key = y*384+x;
          if (visited.has(key) || !galleryFree(x,y)) continue;
          visited.add(key);
          for (const p of interior.props) {
            if (Math.abs(p.x-x)<6 && y>p.y+4 && y<p.y+15) exhibits.delete(p.id);
          }
          queue.push([x+3,y],[x-3,y],[x,y-3],[x,y+3]);
        }
        return [...exhibits];
      });
      assert.deepEqual(unreachable, []);
      const cups = page.locator(".gallery-cup");
      assert.equal(await cups.count(),count);
      for (const cup of await cups.all()) {
        await cup.click();
        await page.waitForFunction(() => document.querySelector(".artifact-image img")?.naturalWidth>0);
        assert.equal(await page.locator("#entry-title").textContent(),await cup.getAttribute("aria-label"));
        await page.keyboard.press("Escape");
      }
    };
    await inspectFloor(17);
    await walk("ArrowUp", () => interior.upper);
    await inspectFloor(3);
    await walk("ArrowDown", () => !interior.upper);
    await page.getByRole("button", { name: "Exit", exact: true }).click();
    assert(await page.evaluate(() => canWalk(player.x, player.y)));
    await page.keyboard.press("j");
    await page.getByRole("heading", { name: "Discovery Journal" }).waitFor();
    assert.equal(await page.locator("#discovery-count").textContent(), "23/43");
    await page.keyboard.press("Escape");

    const game = pathToFileURL(path.join(__dirname, "..", "Giao diện chính", "index.html")).href;
    await page.goto(game + "?playtest#projects");
    const tabs = page.locator(".guild-tabs button");
    await tabs.first().waitFor();
    assert.equal(await tabs.count(),6);
    let projects = 0;
    for (const tab of await tabs.all()) {
      await tab.click();
      for (const posting of await page.locator(".posting").all()) {
        const title = await posting.locator("strong").textContent();
        await posting.click();
        assert.equal(await page.locator("#entry-title").textContent(),title);
        await page.keyboard.press("Escape");
        projects++;
      }
    }
    assert.equal(projects,41);
    await page.locator(".hall-button").click();
    await page.waitForFunction(() => !interior);
    await page.goto(game + "?playtest#skills");
    await page.locator(".skill-pane").waitFor();
    assert.equal(await tabs.count(),4);
    for (const tab of await tabs.all()) {
      await tab.click();
      assert.equal(await page.locator(".skill-info h3").textContent(),await tab.getAttribute("aria-label"));
      assert(await page.locator(".skill-info li").count());
    }
    await page.locator(".hall-button").click();
    await page.waitForFunction(() => !interior);
    await page.goto(game + "?playtest#contact");
    for (const [i,domain] of ["linkedin.com","facebook.com","zalo.me"].entries()) {
      await page.locator(".district-tab").nth(i).click();
      const link = page.locator(".artifact-links a").first();
      await link.waitFor();
      assert(new URL(await link.getAttribute("href")).hostname.endsWith(domain));
      assert.equal(await page.locator(".copy-channel").count(), [3, 2, 4][i]);
      const channel = ["zalo.me/", "instagram.com/", "youtube.com/@tailieuonthiTSA"][i];
      assert.equal(await page.locator('.artifact-links a[href*="' + channel + '"]').count(), 1);
      await page.keyboard.press("Escape");
    }
    await page.goto(game + "?playtest#work");
    const arrived = (i) => page.waitForFunction((n) => interior?.sky?.pos === n, i, { timeout: 8000 });
    await arrived(0);
    await page.waitForFunction(() => skyImages.offices?.naturalWidth && skyImages.islands?.naturalWidth);
    const route = page.locator(".sky-route button");
    assert.equal(await route.count(), 9);
    await walk("ArrowRight", () => interior.sky.pos > 0.15);
    await arrived(1);
    await page.locator(".sky-next").click();
    await arrived(2);
    assert(await page.evaluate(() => skyGround(2)>skyGround(1) && skyGround(2)>skyGround(3) &&
      [4,5,6,7,8].every(n=>skyGround(n)>skyGround(n-1))));
    await page.keyboard.press("e");
    await page.locator(".spread").waitFor();
    assert.equal(await page.locator("#entry-title").textContent(), "HỌC IZ Summit");
    await page.keyboard.press("ArrowLeft");
    assert.equal(await page.locator(".memory").count(), 3);
    await page.locator("#page-picker").selectOption("0");
    assert.equal(await page.locator("#entry-title").textContent(), "The Little Bookshop");
    await page.locator("#page-next").click();
    await page.locator("#page-next").click();
    await page.locator(".memory").click();
    await page.waitForFunction(() => document.querySelector('img[src$="work-63.png"]')?.naturalWidth);
    await page.locator("#page-next").click();
    await arrived(3);
    const inspect = page.locator(".sky-inspect");
    await page.waitForFunction(() => interior.sky.scene==="pause" && skyImages.rest?.naturalWidth);
    await inspect.click();
    await arrived(4);
    await route.nth(6).click();
    await arrived(6);
    await inspect.click();
    assert.equal(await page.locator(".artifact-links a").count(), 2);
    await page.keyboard.press("Escape");
    await route.nth(7).click();
    await arrived(7);
    await inspect.click();
    await page.waitForFunction(() => document.querySelector('img[src$="fpt-is.svg"]')?.naturalWidth);
    await page.keyboard.press("Escape");
    await route.last().click();
    await arrived(8);
    await inspect.click();
    await page.waitForFunction(() => location.hash==="#future" && skyImages.seoul?.naturalWidth);
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => location.hash), "#work");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !interior && !document.querySelector(".sky-ui"));

    // The map fills a portrait display without hiding the six destinations.
    const mobileContext = await browser.newContext({ offline: true, isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
    const mobile = await mobileContext.newPage();
    mobile.on("pageerror", (error) => errors.push(error.message));
    await mobile.goto(root);

    await mobile.waitForFunction(() => typeof terrainReady !== "undefined" && terrainReady);
    assert.deepEqual(await mobile.locator(".map-view").boundingBox(), { x: 0, y: 0, width: 390, height: 844 });
    for (const name of Object.values(places)) {
      assert(await mobile.getByRole("navigation", { name: "Map destinations" }).getByRole("button", { name, exact: true }).isVisible());
    }
    await mobile.locator('[data-travel="about"]').tap();
    await mobile.waitForFunction(() => !journey && nearestLandmark()?.id === "about");
    await mobile.waitForFunction(() => interior?.id === "about");

    await mobile.getByRole("button", {name:"Exit"}).tap();
    await mobile.locator('[data-travel="certificates"]').tap();
    await mobile.waitForFunction(() => !journey && nearestLandmark()?.id === "certificates");
    await mobile.locator(".gallery-stairs").tap();
    await mobile.getByRole("button", {name:"Top 10 MISTalent"}).tap();
    await mobile.locator(".artifact-image img").waitFor();
    await mobile.locator(".archive-close button").tap();
    await mobile.locator(".gallery-stairs").tap();
    assert.equal(await mobile.locator(".gallery-cup").count(),17);
    await mobile.goto(game + "?playtest#projects");
    await mobile.locator(".guild-tabs").waitFor();
    assert(await mobile.locator(".guild-tabs").evaluate(el => el.scrollWidth <= el.clientWidth));
    await mobile.goto(game + "?playtest#future");
    await mobile.waitForFunction(() => interior?.sky?.scene==="future" && skyImages.seoul?.naturalWidth);
    await mobile.locator(".sky-inspect").tap();
    await mobile.locator(".sky-prev").tap();
    await mobile.waitForFunction(() => interior.sky.pos===7);
    await mobile.locator(".sky-inspect").tap();
    await mobile.locator("#page-next").tap();

    await mobile.waitForFunction(() => interior.sky.scene==="future");
    await mobile.locator(".sky-inspect").tap();
    await mobile.locator(".sky-prev").tap();
    await mobile.waitForFunction(() => interior.sky.pos===7);
    assert.equal(await mobile.locator(".sky-flag.here").textContent(),"FPT IS");
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ desktopAndMobile: "edge to edge", visited: steps, automaticWalk: "cat led all six routes without crossing blocked terrain", directDoor: "all six", manualRoute: "My Cer and Contact entered automatically with arrow keys", localFileOffline: true }, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
