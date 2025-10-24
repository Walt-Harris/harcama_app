# Household Finance Dashboard

A lightweight web app for collecting each customer's monthly income and expenses and evaluating their financial status.

## Features

- Month picker to switch between customer records per month
- Separate forms to capture income sources and expense categories
- Automatic calculation of totals, net balance, and savings rate
- Dynamic status badge describing the financial situation (surplus, balanced, or deficit)
- Suggested follow-up actions tailored to the current month
- Local storage persistence so data remains on the device

## Getting Started

Open `index.html` in your browser to start using the dashboard. Data is stored in `localStorage`, so each browser instance keeps its own records.

## Tech Stack

- HTML5
- Vanilla CSS (no dependencies)
- Vanilla JavaScript with `localStorage`
