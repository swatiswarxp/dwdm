# Basketwise Customer Insights

CartLens is a retail analytics app for customer segmentation and market basket analysis. It is built with React, TypeScript, Tailwind CSS and Recharts.

## Features

- **Overview:** key metrics, segment revenue and top-selling items
- **Segments:** K-Means clustering of customers using RFM (recency, frequency, monetary) data, with an elbow chart
- **Basket analysis:** association rules using FP-Growth and Apriori, with support, confidence and lift
- **Data:** CSV upload, demo datasets and sample downloads
- **Methodology:** explanations of the algorithms used

## Development

You need Node.js and npm.

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```