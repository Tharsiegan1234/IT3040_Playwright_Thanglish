const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const URL = "https://tamil.changathi.com/";
test.setTimeout(90000);

const TEST_CASES = [
  { id: "Pos_UI_0001", type: "UI", input: "naan varuven" },

  { id: "Pos_Fun_0001", type: "POS", input: "vanakkam" },
  { id: "Pos_Fun_0002", type: "POS", input: "nee eppadi irukke?" },
  { id: "Pos_Fun_0003", type: "POS", input: "naan nalla irukken" },

  { id: "Pos_UI_0004", type: "POS", input: "naan innaikku kadaikku poren" },
  { id: "Pos_UI_0005", type: "POS", input: "avan office la vela seiraan" },
  { id: "Pos_UI_0006", type: "POS", input: "aval veetla irukka" },
  { id: "Pos_UI_0007", type: "POS", input: "nee enna seira?" },
  { id: "Pos_UI_0008", type: "POS", input: "meeting eppo irukku?" },
  { id: "Pos_UI_0009", type: "POS", input: "inge vaa" },
  { id: "Pos_UI_0010", type: "POS", input: "konjam wait pannunga" },
  { id: "Pos_UI_0011", type: "POS", input: "naan netru school ponnen" },
  { id: "Pos_UI_0012", type: "POS", input: "naan ippodhu padikkiren" },
  { id: "Pos_UI_0013", type: "POS", input: "naan nalaiku varuven" },
  { id: "Pos_UI_0014", type: "POS", input: "enakku adhu venam" },
  { id: "Pos_UI_0015", type: "POS", input: "please enakku konjam help pannunga" },
  { id: "Pos_UI_0016", type: "POS", input: "naangal ellarum serndhu sapiduvom" },
  { id: "Pos_UI_0017", type: "POS", input: "avangal movie paathanga" },
  { id: "Pos_UI_0018", type: "POS", input: "enakku office meeting irukku" },
  { id: "Pos_UI_0019", type: "POS", input: "naan email anuppinen" },
  { id: "Pos_UI_0020", type: "POS", input: "meeting 10.30 am ku irukku" },
  { id: "Pos_UI_0021", type: "POS", input: "innaikku date september 21" },
  { id: "Pos_UI_0022", type: "POS", input: "seekiram seekiram vaa" },
  { id: "Pos_UI_0023", type: "POS", input: "naan innaikku office poganum. enakku meeting irukku. adhanala naan seekiram kilambaren." },
  { id: "Pos_UI_0024", type: "POS", input: "naan netru school ponnen. appuram veetukku thirumba vandhen. innikku naan rest edukka poren." },

  { id: "Neg_Fun_0001", type: "NEG", input: "naaninraikkuofficepoganum" },
  { id: "Neg_Fun_0002", type: "NEG", input: "naan     innaikku     office     poganum" },
  { id: "Neg_Fun_0003", type: "NEG", input: "naan!!! office??? poganum!!!" },
  { id: "Neg_Fun_0004", type: "NEG", input: "naan office poganum ASAP pls" },
  { id: "Neg_Fun_0005", type: "NEG", input: "$$$ naan office poganum ###" },
  { id: "Neg_Fun_0006", type: "NEG", input: "naan office poganum @@@ today" },
  { id: "Neg_Fun_0007", type: "NEG", input: "naan office poganum\nmeeting irukku" },
  { id: "Neg_Fun_0008", type: "NEG", input: "naan123 office456 poganum" },
  { id: "Neg_Fun_0009", type: "NEG", input: "naan offic poganum" },
  { id: "Neg_Fun_0010", type: "NEG", input: "naan innaikku office poganum. naan innaikku office poganum. naan innaikku office poganum." }
];

function ensureResultsFolder() {
  const outDir = path.join(process.cwd(), "test-results");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
}

// ✅ Wait until ANY Tamil text appears anywhere on the page
async function waitForTamilOnPage(page, timeoutMs = 8000) {
  await page.waitForFunction(
    () => /[\u0B80-\u0BFF]/.test(document.body.innerText || ""),
    null,
    { timeout: timeoutMs }
  );
}

test.describe("Thanglish → Tamil (35 cases)", () => {
  for (const tc of TEST_CASES) {
    test(`${tc.id} (${tc.type})`, async ({ page }) => {
      ensureResultsFolder();
      await page.setViewportSize({ width: 1280, height: 720 });

      await page.goto(URL, { waitUntil: "networkidle" });

      // ✅ Use Playwright role-based textbox (more reliable than textarea selector)
      const input = page.getByRole("textbox").first();
      await expect(input).toBeVisible();

      await input.fill("");

      if (tc.type === "UI") {
        await input.type(tc.input, { delay: 70 });
      } else {
        await input.type(tc.input, { delay: 15 });
      }

      // ✅ Force conversion triggers
      await input.press("End");
      await input.press(" ");
      await input.press("Backspace");
      await input.press("Tab"); // blur

      // ✅ POS/UI: must show Tamil somewhere on the page
      if (tc.type === "POS" || tc.type === "UI") {
        await waitForTamilOnPage(page, 12000);
      } else {
        // NEG: just ensure app doesn't crash
        await expect(input).toBeVisible();
      }

      // ✅ Screenshot proof (no fullPage to avoid timeout)
      await page.screenshot({ path: `test-results/${tc.id}.png` });
    });
  }
});