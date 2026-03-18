# fmcsa-census-parser

Parse and stream FMCSA Motor Carrier Census pipe-delimited files into clean, typed JSON.

Handles Census, SMS/BASIC scores, Inspections, and Crash datasets from the [Federal Motor Carrier Safety Administration](https://www.fmcsa.dot.gov/).

## Why

The FMCSA publishes safety data for 2M+ US motor carriers as pipe-delimited text files. These files have no documentation, inconsistent encoding, and are painful to work with. This library gives you clean TypeScript objects with zero config.

Built by the team behind **[CarrierOwl](https://carrierowl.com)** — a free carrier lookup and safety monitoring tool for freight brokers, shippers, and carriers.

## Install

```bash
npm install fmcsa-census-parser
```

## Quick start

```ts
import { downloadCensus, parseCensus } from "fmcsa-census-parser";

// Download the Census file from data.transportation.gov (free, no API key)
const filePath = await downloadCensus({ outputDir: "./data" });

// Parse all carriers
const carriers = await parseCensus(filePath, { delimiter: "," });

console.log(`Parsed ${carriers.length} carriers`);
console.log(carriers[0]);
// {
//   dotNumber: 1234567,
//   legalName: "ACME TRUCKING LLC",
//   physicalState: "TX",
//   fleetSize: 15,
//   safetyRating: "Satisfactory",
//   ...
// }
```

## Streaming (memory-efficient)

For large files (2M+ rows), use the streaming API to avoid loading everything into memory:

```ts
import { streamCensus } from "fmcsa-census-parser";

for await (const carrier of streamCensus("FMCSA_CENSUS1.txt")) {
  if (carrier.physicalState === "CA" && (carrier.fleetSize ?? 0) > 50) {
    console.log(carrier.legalName);
  }
}
```

## API

### Parsers

| Function | Dataset | Returns |
|----------|---------|---------|
| `parseCensus(file, opts?)` | Census file | `Promise<Carrier[]>` |
| `streamCensus(file, opts?)` | Census file | `AsyncGenerator<Carrier>` |
| `parseSafetyScores(file, opts?)` | SMS/BASIC scores | `Promise<SafetyScore[]>` |
| `parseInspections(file, opts?)` | Inspections | `Promise<Inspection[]>` |
| `parseCrashes(file, opts?)` | Crash records | `Promise<Crash[]>` |

### Download

| Function | Description |
|----------|-------------|
| `downloadCensus(opts?)` | Download Census CSV from data.transportation.gov |
| `getDatasetUrl(type)` | Get download URL for a dataset type |

### Parse options

```ts
{
  delimiter: "|",    // "|" for FMCSA files, "," for DOT DataHub CSV
  skipHeader: true,  // Skip the first row
  limit: 1000,       // Parse only N records
  filter: (row) => row[7] === "TX",  // Filter raw rows before mapping
}
```

## Data sources

| Dataset | Source | Format | Direct download |
|---------|--------|--------|-----------------|
| Census | [data.transportation.gov](https://data.transportation.gov) | CSV | Yes (via API) |
| SMS/BASIC | [ai.fmcsa.dot.gov](https://ai.fmcsa.dot.gov/SMS/Tools/Downloads.aspx) | Pipe-delimited | Manual (CAPTCHA) |
| Inspections | [ai.fmcsa.dot.gov](https://ai.fmcsa.dot.gov/SMS/Tools/Downloads.aspx) | Pipe-delimited | Manual (CAPTCHA) |
| Crashes | [ai.fmcsa.dot.gov](https://ai.fmcsa.dot.gov/SMS/Tools/Downloads.aspx) | Pipe-delimited | Manual (CAPTCHA) |

All data is public domain under FOIA. No licensing fees.

## Types

Full TypeScript definitions for all FMCSA record types:

- `Carrier` — registration info (name, address, fleet size, MC number, etc.)
- `SafetyScore` — 6 BASIC percentile scores
- `Inspection` — inspection records with OOS counts
- `Crash` — crash reports with fatalities, injuries, tow-aways
- `Violation` — individual violations within inspections

## See it in action

**[CarrierOwl](https://carrierowl.com)** uses this parser to process 787K+ active carrier records daily, powering free carrier lookup pages with safety scores, inspection history, and crash data.

- [Search carriers](https://carrierowl.com/search)
- [Browse by state](https://carrierowl.com/states)

## License

MIT — [CarrierOwl](https://carrierowl.com)
