# Automation Tv

This repository contains automation code for TV devices, including Roku and others.

## Roku Automation

See `ROKU_AUTOMATION.md` for a reliable Roku ECP-based automation approach (recommended over Appium for Roku).

### Setup

1. Install dependencies:
   `npm install`

2. Run the app:
   `npm run dev`

### Environment variables

1. Copy `.env.example` to `.env`.
2. Add your API keys in `.env` (file is gitignored).
3. The generated Java code reads `OPENAI_API_KEY` first, then falls back to `GEMINI_API_KEY`.
