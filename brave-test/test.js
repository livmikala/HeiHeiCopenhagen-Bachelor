
require("dotenv").config();

async function searchPatterns() {
  const query = "knitting pattern fingering sock yarn 28 30 stitches 630 meters wool nylon";

  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.searchParams.set("q", query);
  url.searchParams.set("count", "5");

  try {
    const response = await fetch(url, {
      headers: {
        "X-Subscription-Token": process.env.BRAVE_API_KEY,
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`API-fejl: ${response.status}`);
    }

    const data = await response.json();

    data.web?.results?.forEach((result, index) => {
      console.log(`\nResultat ${index + 1}`);
      console.log("Titel:", result.title);
      console.log("Link:", result.url);
      console.log("Beskrivelse:", result.description);
    });

  } catch (error) {
    console.error(error.message);
  }
}

searchPatterns();
