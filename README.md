# ZAR / USD currency page

A simple static page showing the South African Rand to US Dollar rate, with a history chart and notes on where the data comes from.

**Live page:** _add the GitHub Pages link here once it is enabled_

![Screenshot of the ZAR / USD page](_add a screenshot here_)

## Features

- Latest ZAR to USD rate, with the rate date and the time it was fetched
- Status badge showing whether the rate is live, a cached value, or unavailable
- History chart with 1M, 6M, 1Y and 5Y ranges (defaults to 1M)
- Saved last rate in the browser, so the page still shows a value when the connection fails
- "About this data" section with the source, update schedule and links to the raw data

## How to run it

No build step or API key is needed.

1. Download or clone this repository.
2. Open `index.html` in a web browser.

The chart uses Chart.js, loaded from a CDN, so an internet connection is needed for the chart and the live rate.

## Data source and limits

Rates come from the [Frankfurter API](https://frankfurter.dev), which serves European Central Bank reference rates. The ECB publishes one rate per working day, around 16:00 CET, so weekends and public holidays have no rate and the chart skips those days.

These are reference rates, not tradable prices. They don't show bid/ask spreads, fees or intraday moves, so they may differ from the rate you get at a bank or exchange.

## Project files

- `index.html`: page structure and the About section
- `app.js`: fetches the rates, draws the chart and handles the fallback
- `style.css`: layout and styling

## Deployment

The page is a set of static files, so it can be hosted on GitHub Pages: in the repository settings, open Pages, choose "Deploy from a branch", and select the `main` branch and the root folder.

## Author

Built by Mayarha. A simple ZAR to USD rate page built as a personal project.

## Licence

_Choose a licence before publishing. MIT is a common permissive option._
