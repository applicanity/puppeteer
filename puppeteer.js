const puppeteer = require("puppeteer");

async function waitForUrlChange(page, expected, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const url = page.url();
    if (url.includes(expected)) return true;
    await new Promise(res => setTimeout(res, 300));
  }
  throw new Error("Timeout waiting for URL to change to: " + expected);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    args: ["--start-maximized"],
    defaultViewport: null,
  });

  const page = await browser.newPage();

  console.log("Go to forum...");
  await page.goto("https://forum.applicanity.com", {
    waitUntil: "networkidle2",
  });

  console.log("Click Profile...");
  const actionAccount = "#profilelink";
  await page.waitForSelector(actionAccount);
  await page.click(actionAccount);

  await new Promise(resolve => setTimeout(resolve, 1000));

  console.log("Click Login Button...");
  const buttonSelector =
    "#header-wrap > div > div > div.header-misc.ms-0 > div.header-misc-icon.profile-image > div > a:nth-child(1)";

  await page.waitForSelector(buttonSelector);
  await page.click(buttonSelector);

  console.log("Waiting for auth redirect...");

  // ⭐ FIX: detect URL change manually ⭐
  await waitForUrlChange(page, "auth.applicanity.com");

  console.log("Auth page open:", page.url());

  console.log("Filling login form...");
  await new Promise(resolve => setTimeout(resolve, 1000));

  await page.waitForSelector("#login-form-login");
  await page.type("#login-form-login", ""); //put the username here

  await new Promise(resolve => setTimeout(resolve, 1000));

  await page.waitForSelector("#login-form-password");
  await page.type("#login-form-password", ""); //put the password here

  await new Promise(resolve => setTimeout(resolve, 1000));

  await page.click("#login-form > button");

  // Wait for post-login redirect
  await waitForUrlChange(page, "applicanity.com");

  console.log("Login submitted. Current URL:", page.url());
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Close browser after some time
  console.log("Click Profile...");
  await page.waitForSelector(actionAccount);
  await page.click(actionAccount);

  await new Promise(resolve => setTimeout(resolve, 1000));

  const accountPageSelector =
    "#header-wrap > div > div > div.header-misc.ms-0 > div.header-misc-icon.profile-image > div > a:nth-child(1)";

  await page.waitForSelector(accountPageSelector);
  await page.click(accountPageSelector);
  await new Promise(resolve => setTimeout(resolve, 1000));

  await waitForUrlChange(page, "applicanity.com");


  const profilePageSelector =
    "#content > div.row.py-5 > div.col-md-3 > div > div.card-body > ul > li:nth-child(1) > a";

  await page.waitForSelector(profilePageSelector);
  await page.click(profilePageSelector);
  await new Promise(resolve => setTimeout(resolve, 1000));

  await waitForUrlChange(page, "applicanity.com");

  const showIDCard =
    "#profile-form > div:nth-child(2) > div > a";

  await page.waitForSelector(showIDCard);
  await page.click(showIDCard);

  await new Promise(resolve => setTimeout(resolve, 1000));
})();

