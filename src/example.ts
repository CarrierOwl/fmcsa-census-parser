import { downloadCensus, parseCensus } from "./index.js";

async function main() {
  // Step 1: Download the Census file
  const filePath = await downloadCensus({ outputDir: "./data" });

  // Step 2: Parse the first 100 carriers
  const carriers = await parseCensus(filePath, {
    delimiter: ",", // CSV from data.transportation.gov uses commas
    limit: 100,
  });

  // Step 3: Show some stats
  console.log(`\nParsed ${carriers.length} carriers\n`);

  const states = new Map<string, number>();
  for (const c of carriers) {
    if (c.physicalState) {
      states.set(c.physicalState, (states.get(c.physicalState) ?? 0) + 1);
    }
  }

  console.log("Top states:");
  [...states.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .forEach(([state, count]) => console.log(`  ${state}: ${count} carriers`));

  // Step 4: Find the largest fleet
  const largest = carriers
    .filter((c) => c.fleetSize !== null)
    .sort((a, b) => (b.fleetSize ?? 0) - (a.fleetSize ?? 0))[0];

  if (largest) {
    console.log(
      `\nLargest fleet: ${largest.legalName} (DOT ${largest.dotNumber}) — ${largest.fleetSize} vehicles`
    );
  }
}

main().catch(console.error);
