
require("dotenv").config();

const query = "knitting pattern fingering sock yarn 28 30 stitches 630 meters wool nylon";

async function testTavily() {
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.TAVILY_API_KEY}`
    },
    body: JSON.stringify({
      query: query,
      search_depth: "basic",
      max_results: 5
    })
  });

  const data = await response.json();

  if (!response.ok) {
    console.log("API-fejl:", response.status, data);
    return;
  }

  data.results.forEach((result, index) => {
    console.log(`\nResultat ${index + 1}`);
    console.log("Titel:", result.title);
    console.log("Link:", result.url);
    console.log("Beskrivelse:", result.content);
  });
}

testTavily();
