import xlsx from "xlsx";
import puppeteer from "puppeteer";
// import path from "path";
import { logger } from "./logger.js";
import { message } from "telegraf/filters";

const filePath =
  "C:\\Users\\itsro\\Downloads\\2025 Ofsted Childrens Home Master.xlsx";

const emailAddress = "mnn89188@gmail.com";

let counter = 0;

// Read the workbook
const workbook = xlsx.readFile(filePath);

const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];

const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

const URNs = data
  .slice(1)
  .map((row) => row[1])
  .filter((cell) => cell !== undefined);

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function run() {
  const browser = await puppeteer.launch({
    headless: false,
    args: ["--start-maximised"],
    executablePath:
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    userDataDir:
      "C:\\Users\\itsro\\AppData\\Local\\Google\\Chrome\\User Data\\Default",
    defaultViewport: null,
  });

  const page = await browser.newPage();

  for (let urn of URNs) {
    try {
      const url = `https://reports.ofsted.gov.uk/provider/2/${urn}`;
      await page.goto(url);
      await delay(3000);
      const emailElement = await page.$("#email");
      if (emailElement) {
        await emailElement.evaluate((el) =>
          el.scrollIntoView({ behavior: "smooth", block: "center" })
        );
        await emailElement.type(emailAddress, { delay: 100 });
        console.log("Scrolled to email");
      } else {
        logger({ urn, message: "Email Not Found" });
        console.log("email not found");
      }

      //   await delay(1000);

      const submitButton = await page.$('button[type="submit"]');
      if (submitButton) {
        await submitButton.evaluate((el) =>
          el.scrollIntoView({ behavior: "smooth", block: "center" })
        );
        await Promise.all([
          page.waitForNavigation({ waitUntil: "networkidle2" }),
          submitButton.click(),
        ]);
        console.log("Clicked submit button");
      } else {
        logger({ urn, message: "Submit button not found" });
      }
      await delay(2000);
      const currentUrl = page.url();

      if (currentUrl.includes("subscribe")) {
        console.log('The page URL contains "subscribe"!');
      } else {
        logger({ urn, message: 'The page URL does not contain "subscribe".' });
      }
    } catch (error) {
      logger({
        urn,
        message: "Error occurred",
        function: "run",
        error: error.message,
      });
    }

    counter++;
    console.log(counter);
  }
}

run();
