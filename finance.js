
import YahooFinance from "yahoo-finance2";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const yahooFinance = new YahooFinance({
  suppressNotices: ["yahooSurvey"]
});

const rl = readline.createInterface({
  input,
  output
});

// ฟังก์ชันจัดรูปแบบข้อมูล
function showData(value, suffix = "") {
  if (value === undefined || value === null || value === "") {
    return "No information available";
  }

  if (typeof value === "number") {
    return value.toLocaleString("en-US") + suffix;
  }

  return value + suffix;
}

// ฟังก์ชันจัดรูปแบบรายละเอียดธุรกิจ
function formatBusinessDescription(description) {
  if (!description) {
    return "No business description available";
  }

  // แบ่งข้อความตามประโยค
  const sentences = description
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .filter(sentence => sentence.trim() !== "");

  // แสดงสูงสุด 5 ประโยค
  const selectedSentences = sentences.slice(0, 5);

  // จัดรูปแบบให้อ่านง่าย
  return selectedSentences
    .map((sentence, index) => {
      return `${index + 1}. ${sentence.trim()}`;
    })
    .join("\n");
}

// ฟังก์ชันค้นหาหุ้น
async function searchStock(symbol) {
  try {
    console.log("\nSearching for stock:", symbol);

    // ดึงข้อมูลหุ้น
    const result = await yahooFinance.quote(symbol);

    if (!result || !result.symbol) {
      console.log("Stock not found");
      return;
    }

    // ดึงข้อมูลบริษัทและข้อมูลทางการเงิน
    let profile = {};
    let statistics = {};
    let detail = {};

    try {
      const summary = await yahooFinance.quoteSummary(symbol, {
        modules: [
          "assetProfile",
          "defaultKeyStatistics",
          "summaryDetail"
        ]
      });

      profile = summary.assetProfile || {};
      statistics = summary.defaultKeyStatistics || {};
      detail = summary.summaryDetail || {};

    } catch (error) {
      console.log("Some company information is unavailable");
    }

    // ข้อมูลหุ้น
    console.log("\n================================");
    console.log("       STOCK INFORMATION");
    console.log("================================");

    console.log("Company Name:", showData(result.shortName));
    console.log("Stock Symbol:", showData(result.symbol)); //รหัสหุ้น
    console.log("Exchange:", showData(result.fullExchangeName)); //ตลาดหลักทรัพย์
    console.log("Current Price:", showData(result.regularMarketPrice)); //ราคาหุ้นปัจจุบัน
    console.log("Currency:", showData(result.currency)); //สกุลเงิน

    // COMPANY DETAILS
    console.log("\n================================");
    console.log("       COMPANY DETAILS");
    console.log("================================");

    console.log("Full Company Name:", showData(result.longName));
    console.log("Sector:", showData(profile.sector)); //กลุ่มอุตสาหกรรมหลัก
    console.log("Industry:", showData(profile.industry)); //ประเภทธุรกิจ
    console.log("Country:", showData(profile.country)); //ที่ตั้งสำนักงานใหญ่
    console.log("Website:", showData(profile.website));
    console.log("Employees:", showData(profile.fullTimeEmployees));

    console.log("\nBusiness Description:");
    console.log(
      formatBusinessDescription(profile.longBusinessSummary)
    );

    // ข้อมูลพื้นฐานด้านการลงทุน
    console.log("\n================================");
    console.log("    ข้อมูลพื้นฐานด้านการลงทุน");
    console.log("================================");

    //มูลค่ารวมของบริษัทในตลาดหุ้น
    console.log("Market Cap:", showData(result.marketCap));

    //อัตราส่วนราคาหุ้นต่อกำไร
    console.log(
      "P/E Ratio:",
      showData(statistics.trailingPE ?? detail.trailingPE)
    );

    //กำไรต่อหุ้น
    console.log(
      "EPS:",
      showData(result.epsTrailingTwelveMonths)
    );

    //อัตราส่วนราคาหุ้นต่อมูลค่าทางบัญชี
    console.log(
      "P/B Ratio:",
      showData(statistics.priceToBook)
    );

    const dividendYield = detail.dividendYield;

    //อัตราผลตอบแทนจากเงินปันผล
    console.log(
      "Dividend Yield:",
      dividendYield == null
        ? "No information available"
        : (dividendYield * 100).toFixed(2) + "%"
    );

    //ใช้วัดความผันผวนของหุ้นเมื่อเทียบกับตลาด
    console.log("Beta:", showData(detail.beta));

    console.log("\n================================");
    console.log("       SEARCH COMPLETED");
    console.log("================================");

  } catch (error) {
    console.log("\nUnable to search stock:", error.message);
  }
}

// เริ่มต้นโปรแกรม
async function main() {
  console.log("================================");
  console.log("       STOCK SEARCH SYSTEM");
  console.log("================================");

  const symbol = await rl.question("\nEnter stock symbol: ");

  if (!symbol.trim()) {
    console.log("Please enter a stock symbol");
  } else {
    await searchStock(symbol.trim().toUpperCase());
  }

  rl.close();
}

main();
