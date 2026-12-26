# Rivva

A concept storefront for a fictional alcohol-free botanical soda line. Explore the rotating cans, filter the collection, compare pack sizes and build a sample order. The store runs in the browser without a server application, build step or API keys.

Live demo: https://rivva-soda.vercel.app/

## Run locally

Serve the `dist` directory from a static HTTP server. With Python 3 installed, run this command from the project root.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the store](http://127.0.0.1:8080/). The HTTP server should serve `.mjs` files as JavaScript. Opening the HTML file directly from disk can prevent module imports.

## Explore the store

- Drag or tap a can. Use the arrow keys to turn and tilt, Enter to rotate a quarter turn, or Home to reset.
- Visit `#/shop` for the three flavors and mixed case. Each offers six or twelve 330 ml cans. Prices are in US dollars.
- Select a flavor, pack and quantity. In the mixed-case builder, drag a can to a numbered slot or tap a flavor and select a slot; the case can rotate independently. You can adjust the bag before choosing sample delivery and reviewing the total.
- The last sample receipt and bag stay in local browser storage where available. The sample delivery choice lasts for the current tab. Clear them at `#/privacy`.
- Product notes, the story and the FAQ are available without a purchase. Contact lets you preview and clear a message locally.

## Configuration

`dist/data.mjs` holds catalog records, allowed variants, stock limits and delivery pricing. Amounts are integer cents. `dist/app.mjs` handles navigation and the shopping flow. `dist/views.mjs` supplies the reusable page sections. The viewer and 3D rendering code are in `viewer.mjs` and `lathe.mjs`. Layout and typography live in `style.css` and `tokens.css`. Keep the local images, fonts and license notices alongside the app.

All names, pricing, inventory, addresses and receipts are examples. No merchant service, live Shopify store, analytics, payment, mail or fulfillment service is connected. There is no opportunity to enter real payment credentials.

## Licensing

Original Yantrr Studio materials are made available for portfolio inspection under LICENSE. The bundled Anton and Manrope fonts retain their respective SIL Open Font License notices in dist/legal/.
