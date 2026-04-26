# Nursing Voice Order Converter

Nurses use voice to describe nursing operations on mobile nursing terminals, and the system automatically converts them into structured nursing order records (bed number, nursing item, parameters, notification status), marked as "pending confirm" for nurse verification.

## Features

- **Bed Number Extraction**: Supports various formats like "14床", "14-床", "14床xxx"
- **Nursing Operation Recognition**: Supports 20+ common nursing operations (synonym recognition)
- **Parameter Value Parsing**: Automatically parses parameter descriptions like "偏高" (abnormally high), "正常" (normal), "稍快" (slightly fast)
- **Notification Status Detection**: Automatically detects whether the doctor needs to be notified
- **Multi-format Output**: Supports JSON, CSV, HTML three output formats
- **Interactive CLI**: Supports line-by-line input with real-time parsing

## Tech Stack

- TypeScript + Node.js
- Modular Parsing Engine
- Jest Unit Testing

## Project Structure

```
nursing-voice-order-converter/
├── src/
│   ├── parser/        # Text parsing module
│   ├── mapper/        # Structured mapping module
│   ├── export/        # Export module
│   ├── cli/           # CLI interaction
│   └── utils/         # Utility functions
├── data/              # Nursing terminology database
├── templates/          # HTML templates
└── __tests__/         # Unit tests
```

## Installation

```bash
npm install
```

## Usage

### Single Line Input

```bash
npm start -- --text "14床测血压，偏高，通知医生"
```

### File Input

```bash
npm start -- --file data/examples.json
```

### Output Formats

```bash
# JSON output
npm start -- --text "14床测血压" --format json

# CSV output (GBK encoding, compatible with hospital Windows systems)
npm start -- --text "14床测血压" --format csv --output result.csv

# HTML report
npm start -- --file data/examples.json --format html --output report.html
```

### Interactive Mode

```bash
npm start
```

Directly input nursing voice text, one line at a time, empty line to end.

## Output Example

Input: `14床测血压，偏高，通知医生`

Output:
```json
{
  "bedNo": "14",
  "operations": [
    {
      "type": "measure_bp",
      "parameters": [
        { "name": "blood_pressure", "value": "abnormal_high", "unit": "mmHg" }
      ],
      "notifyDoctor": true
    }
  ],
  "status": "pending_confirm",
  "rawText": "14床测血压，偏高，通知医生",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Development

```bash
# Build
npm run build

# Run tests
npm test

# Development mode
npm run dev
```

## Testing

Test coverage:
- Bed number extraction (various formats)
- Nursing operation recognition (synonyms)
- Parameter value parsing
- Notification status detection
- Full parsing process integration tests

---

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
