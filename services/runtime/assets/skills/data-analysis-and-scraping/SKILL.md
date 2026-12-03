---
name: data-analysis-and-scraping
description: Polite HTTP extraction, BeautifulSoup parsing, numpy/pandas transforms, and CSV/JSON/SVG reports.
suite: data
profiles: [gemini_4_neon, gemini_4_hydrogen, gemini_4_carbon, dolphin]
---

# Data Analysis & Web Extraction

## Clean Pipeline
1. **Structured Extraction**: Fetch pages with `fetch_webpage` / `httpx`, extract structured tables/JSON-LD with `BeautifulSoup`, and handle HTTP timeouts/errors cleanly.
2. **Deterministic Transforms**: Normalize numeric types, timestamps, and missing fields with Python/NumPy (`nan`-safe aggregations).
3. **Clear Deliverables**: Output clean UTF-8 CSV/JSON datasets and summary Markdown tables or self-contained SVG/HTML charts scoped to the active workspace.
4. **Accuracy**: Report exact counts, denominators, and source URLs observed—never fabricate missing data rows.
