/* Browser checks for both versions, run in Chromium with Playwright.
   Developed by Syed Muhammad Tayyab
   First time only: npx playwright install chromium
   Every case opens a fresh page, so one failure cannot affect the next case. */
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");

const root = path.join(__dirname, "..", "..");
const LOGIN = ["syed@crave.example", "Crave@123"];
const RULES = [
  ["R1", 1200, "CRAVE10", true, 180], ["R2", 1200, "CRAVE10", false, 120],
  ["R3", 800, "CRAVE10", true, 40], ["R4", 800, "CRAVE10", false, 0],
  ["R5", 1200, "INVALID", true, 60], ["R6", 1200, "INVALID", false, 0],
  ["R7", 800, "INVALID", true, 40], ["R8", 800, "INVALID", false, 0]
];
const money = n => `Rs. ${n.toLocaleString("en-US")}`;

/* Small helpers around one open page of the app */
function helpers(page) {
  const text = async selector => (await page.locator(selector).first().textContent()).trim();
  const show = async selector => {
    await page.evaluate(s => window.scrollTo(0, document.querySelector(s).getBoundingClientRect().top + window.scrollY), selector);
    await page.waitForTimeout(500);
  };
  const add = async (id, times = 1) => {
    for (let i = 0; i < times; i += 1) {
      await page.locator(`#grid [data-add="${id}"]`).click();
    }
  };
  const openBag = async () => {
    await page.click("#cartBtn");
    await page.waitForTimeout(700);
  };
  const login = async (email = LOGIN[0], password = LOGIN[1]) => {
    await page.fill("#loginEmail", email);
    await page.fill("#loginPassword", password);
    await page.click("#loginBtn");
  };
  const register = async (age, length) => {
    await page.fill("#regName", "Test User");
    await page.fill("#regAge", String(age));
    await page.fill("#regEmail", "test@crave.example");
    await page.fill("#regPassword", "x".repeat(length));
    await page.click("#registerBtn");
    await show("#account");
    return (await page.locator("#welcome").isVisible()) ? text("#welcomeName") : `${await text("#errAge")} ${await text("#errPassword")}`.trim();
  };
  const placeOrder = async () => {
    await login();
    await add("pizza");
    await openBag();
    await page.click("#checkoutBtn");
    await page.waitForTimeout(700);
  };
  const status = () => text("[data-status]");
  const move = event => page.click(`[data-event="${event}"]`);
  const saveBag = async value => {
    await page.evaluate(v => localStorage.setItem(`crave-bag-${document.documentElement.dataset.version}`, v), value);
    await page.reload();
  };
  return { page, text, show, add, openBag, login, register, placeOrder, status, move, saveBag };
}

const REJECTED = "Age must be a whole number from 18 to 60. Password must be 8 to 20 characters.";

/* [id, requirement, test data, expected result, function that returns the actual result] */
const CASES = [
  ["TC-01", "Menu shows dishes, prices and availability", "None", "6 dishes, 1 sold out", async a => {
    await a.show("#menu");
    return `${await a.page.locator("#grid .card").count()} dishes, ${await a.page.locator("#grid .card.off").count()} sold out`;
  }],
  ["TC-02", "Search by name", "'  TACO '", "1 dish found", async a => {
    await a.page.fill("#searchInput", "  TACO ");
    await a.show("#menu");
    return a.text("#searchMessage");
  }],
  ["TC-03", "Search with no match", "'sushi'", "No matching food found.", async a => {
    await a.page.fill("#searchInput", "sushi");
    await a.show("#menu");
    return a.text("#searchMessage");
  }],
  ["TC-04", "Unavailable food cannot be added", "'veggie'", "Sold out, disabled", async a => {
    await a.page.fill("#searchInput", "veggie");
    await a.show("#menu");
    return `${await a.text("#grid .card button")}, ${(await a.page.locator("#grid .card button").isDisabled()) ? "disabled" : "enabled"}`;
  }],
  ["TC-05", "Checkout needs a login (path P1)", "Bag: 1 item", "Please log in before placing an order.", async a => {
    await a.add("burger");
    await a.openBag();
    await a.page.click("#checkoutBtn");
    return a.text("#checkoutMessage");
  }],
  ["TC-06", "Wrong password is rejected", "syed@crave.example / wrong123", "Invalid email or password.", async a => {
    await a.login(LOGIN[0], "wrong123");
    await a.show("#account");
    return a.text("#loginMessage");
  }],
  ["TC-07", "Age and password below minimum are rejected", "Age 17, password length 7", REJECTED, a => a.register(17, 7)],
  ["TC-08", "Age and password above maximum are rejected", "Age 61, password length 21", REJECTED, a => a.register(61, 21)],
  ["TC-09", "Age and password at minimum are accepted", "Age 18, password length 8", "Welcome, Test User.", a => a.register(18, 8)],
  ["TC-10", "Demo login is accepted", LOGIN.join(" / "), "Welcome, Syed Tayyab.", async a => {
    await a.login();
    await a.show("#account");
    return a.text("#welcomeName");
  }],
  ["TC-11", "Checkout needs food in the bag (path P2)", "Bag: 0 items", "Your bag is empty. Add food first.", async a => {
    await a.login();
    await a.openBag();
    await a.page.click("#checkoutBtn");
    await a.page.waitForTimeout(900);
    const orders = await a.page.locator(".ord").count();
    return orders ? `Order placed for ${await a.text(".ord header b:last-child")}` : a.text("#checkoutMessage");
  }],
  ...RULES.map(([rule, subtotal, coupon, member, discount], i) => [
    `TC-${12 + i}`, `Discount rule ${rule}`, `${coupon}, member ${member ? "yes" : "no"}`,
    [subtotal, discount, subtotal - discount].map(money).join(" / "),
    async a => {
      await (subtotal === 1200 ? a.add("hotdog", 2) : a.add("burger"));
      await a.openBag();
      await a.page.fill("#coupon", coupon);
      await a.page.click("#applyOffer");
      await a.page.setChecked("#member", member);
      return [await a.text("#subtotal"), (await a.text("#discount")).replace("− ", ""), await a.text("#total")].join(" / ");
    }
  ]),
  ["TC-20", "Quantity stops at 10", "Add to cart pressed 12 times", "10", async a => {
    await a.add("taco", 12);
    return a.text("#cartCount");
  }],
  ["TC-21", "Order is created (path P3)", "1 Pepperoni Slice", "CR-1001 Pending Rs. 450", async a => {
    await a.placeOrder();
    return `${await a.text(".ord header b")} ${await a.status()} ${await a.text(".ord header b:last-child")}`;
  }],
  ["TC-22", "Pending order can be cancelled", "CR-1001 Pending", "Cancelled", async a => {
    await a.placeOrder();
    await a.move("cancel");
    return a.status();
  }],
  ["TC-23", "Confirmed order can still be cancelled", "CR-1001 Confirmed", "Cancelled", async a => {
    await a.placeOrder();
    await a.move("confirm");
    await a.move("cancel");
    return a.status();
  }],
  ["TC-24", "Delivered order cannot be cancelled", "CR-1001 Delivered", "Delivered, no actions left", async a => {
    await a.placeOrder();
    await a.move("confirm");
    await a.move("ship");
    await a.move("deliver");
    const actions = await a.page.locator("[data-event]").allTextContents();
    return `${await a.status()}, ${actions.length ? `"${actions.join(", ")}" offered` : "no actions left"}`;
  }],
  ["TC-25", "Edited saved price is ignored", "Saved price changed to 1", "Rs. 800", async a => {
    await a.saveBag(JSON.stringify([{ id: "burger", price: 1, quantity: 1 }]));
    return a.text("#total");
  }],
  ["TC-26", "Damaged saved bag does not crash the page", "'{broken'", "0 items, 0 errors", async a => {
    const errors = [];
    a.page.on("pageerror", e => errors.push(e));
    await a.saveBag("{broken");
    return `${await a.text("#cartCount")} items, ${errors.length} errors`;
  }],
  ["TC-27", "Subscribe checks the email", "'abc@'", "Please enter a valid email address. (abc@ kept)", async a => {
    await a.page.fill("#email", "abc@");
    await a.show("#contact");
    const box = await a.page.locator("#sub button").boundingBox();
    await a.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    const message = await a.text("#msg");
    return message ? `${message} (${(await a.page.inputValue("#email")) || "nothing"} kept)` : "Nothing happened";
  }],
  ["TC-28", "Closed bag cannot take keyboard focus", "None", "not focused", async a => {
    await a.page.evaluate(() => document.getElementById("checkoutBtn").focus());
    return (await a.page.evaluate(() => document.activeElement.id)) === "checkoutBtn" ? "focused" : "not focused";
  }],
  ["TC-29", "Page fits a phone screen", "390 x 844", "no sideways scroll", async a => {
    await a.page.setViewportSize({ width: 390, height: 844 });
    await a.page.waitForTimeout(500);
    const moved = await a.page.evaluate(() => {
      window.scrollTo(300, 0);
      return window.scrollX > 0;
    });
    return moved ? "sideways scroll" : "no sideways scroll";
  }]
];

async function main() {
  const browser = await chromium.launch();
  const versions = {};
  await Promise.all(["project", "with-bugs"].map(async version => {
    const shots = path.join(root, "results", "screenshots", version);
    fs.mkdirSync(shots, { recursive: true });
    versions[version] = [];
    for (const [id, requirement, data, expected, run] of CASES) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 860 }, reducedMotion: "reduce" });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      await page.goto(pathToFileURL(path.join(root, version, "index.html")).href);
      let actual;
      try {
        actual = await run(helpers(page));
      } catch (error) {
        actual = `Check stopped: ${error.message.split("\n")[0]}`;
      }
      const screenshot = `results/screenshots/${version}/${id}.jpg`;
      await page.screenshot({ path: path.join(root, screenshot), type: "jpeg", quality: 82 });
      await context.close();
      const status = actual === expected ? "PASS" : "FAIL";
      versions[version].push({ id, requirement, data, expected, actual, status, screenshot });
      console.log(`${status}  ${version.padEnd(9)}  ${id}  ${requirement}${status === "FAIL" ? `  ->  ${actual}` : ""}`);
    }
  }));
  fs.writeFileSync(path.join(root, "results", "browser.json"), `${JSON.stringify({ browser: `Chromium ${browser.version()}`, versions }, null, 2)}\n`);
  await browser.close();
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
