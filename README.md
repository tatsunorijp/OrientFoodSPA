# Orient Food SPA

A mobile-first Japanese restaurant menu for Orient Food in Curuguaty, Paraguay. Customers can assemble a pickup or delivery order and review a prefilled WhatsApp message. The customer must send the message and wait for the restaurant to confirm availability and the final price.

The app uses React, strict TypeScript, Vite and CSS Modules. All customer-facing copy uses Paraguayan Spanish. There is no backend, payment processing or automatic order submission.

## Features

- Browse 21 menu options in independently collapsible horizontal rows. Swipe, use the arrow buttons or focus a row and press the left and right arrow keys.
- Keep cart quantities across visits until a valid order opens WhatsApp. Review prices in Paraguayan guaranis.
- Choose pickup or delivery, select cash or bank transfer and optionally specify the amount tendered in cash.
- Check opening hours in the restaurant’s time zone and prepare an editable WhatsApp order.

## Local setup

Use Node.js 22.12 or later on the 22.x line, or Node.js 24 LTS, with npm.

```sh
git clone https://github.com/tatsunorijp/OrientFoodSPA.git
cd OrientFoodSPA
npm ci
npm run dev
```

Open the local URL printed by Vite. To test on a phone connected to the same trusted Wi-Fi network, run `npm run dev -- --host 0.0.0.0` and open the network URL displayed by Vite. Stop the server with Ctrl+C when finished.

## Verification

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
npx playwright install chromium webkit
npm run test:e2e
npm run build
npm run preview
```

- `npm run format` applies Prettier.
- Vitest runs the domain and React Testing Library tests next to their implementations.
- Playwright builds the app, starts its own preview on port 4173 and exercises desktop Chromium and mobile WebKit with the device in Tokyo. Keep that port free. WhatsApp requests are intercepted locally. The tests never send messages.
- `npm run build` checks TypeScript and writes the production files to `dist/`.
- For a clean check, copy only `src/`, `e2e/`, `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, the three tool configuration files and the Prettier settings into an empty directory. Repeat setup and verification there. Check the output for unexpected documents, original artwork or fonts. No import step or reference files are required.

For a manual check, start with an empty cart. Combos, Sushis and Calientes should be open. Scroll Sushis, collapse Combos and add one of each Harumaki portion. Sushis should stay in place. Expect three items and G$ 83.000 after reloading. Remove the four-piece portion and check for two items and G$ 55.000. Empty the cart and check that the floating order button disappears. Test keyboard focus, Escape, the location reminder when switching from pickup to delivery, both payment methods and out-of-hours messaging. Review the layout on a small phone and a desktop. Check the logo, focus rings, Spanish punctuation and price formatting. Use the intercepted tests to inspect the order link without contacting the restaurant.

## Checks and deployment

GitHub Actions runs [Check Orient Food SPA](.github/workflows/ci.yml) on every pull request and on pushes to `develop`. It installs dependencies with `npm ci`, runs ESLint and Vitest, then checks TypeScript and builds the app. You can also run the checks manually from [Actions](https://github.com/tatsunorijp/OrientFoodSPA/actions/workflows/ci.yml).

The repository rulesets require a pull request and a passing `CI (pull_request)` check for both `develop` and `main`. A push or manual run cannot satisfy that check.

1. Open a pull request from your working branch into `develop`. Review the changes and merge after CI passes.
2. To release, open a pull request from this repository’s `develop` branch into `main`. The [Release from develop](.github/workflows/release-source.yml) check rejects other branches and forks, including forks with a branch named `develop`.

Keep the required check names in sync with the [repository rulesets](https://github.com/tatsunorijp/OrientFoodSPA/settings/rules).

Cloudflare Workers Builds runs independently of GitHub Actions. It runs `npm run build` and serves the files in `dist/` using [wrangler.jsonc](wrangler.jsonc).

- **Previews** — Pushes to branches other than `main` run `npx wrangler preview`. Open the preview link in the Cloudflare comment on the pull request. Use it for testing only and avoid sending real orders via WhatsApp.
- **Production** — Review the preview and checks before merging `develop` into `main`. Each push to `main` triggers a fresh build and deploys the [live menu](https://orient-food-spa.tatsunoripai.workers.dev/).

If a Cloudflare build fails, open the **Workers Builds** check for the commit and inspect the first failing step. Rerunning GitHub Actions only repeats the checks.

## Editing the menu and restaurant

- `src/data/catalog.ts` defines the display order of the categories and the 21 products across Combos, Sushis, Calientes and Salsas. Empty categories stay hidden. Keep IDs unique and stable. Prices are whole guaranis. The image field takes an imported WebP photo. The three Harumaki portions share a photo and have separate IDs.
- `src/data/copy.ts` and `src/data/faq.ts` contain the localized interface and FAQ. Preserve voseo and review all customer-facing text after editing.
- Edit `orderTemplate` in `src/config/whatsapp.ts` to change the WhatsApp greeting, labels, icons, spacing and field order. Preserve the placeholder names inside braces. The line containing `{changeAmount}` is omitted unless a cash customer enters the amount they will pay with. Keep `{notes}` directly below its heading. Both lines are omitted when notes are empty. The `{amountLabel}` placeholder displays the final total for pickup and the subtotal before delivery fees for delivery. Customers share their delivery location in the WhatsApp chat after sending the order.
- `src/config/restaurant.ts` contains the international WhatsApp number (digits only), Instagram handle, pickup venue, location, time zone, currency and delivery estimate. The directions URL searches for the venue by name. Update the local phone formatter if the national numbering pattern changes.
- Opening days use ISO weekdays, Monday 1 through Sunday 7, in one continuous range. Use 24-hour HH:mm strings for a single same-day shift. The opening time is inclusive and closing time exclusive. Both the visible schedule and status use this configuration. An out-of-hours warning still allows ordering.
- `src/features/cart/` stores only product IDs and integer quantities from 1 through 99 under `orient-food-cart`. Zero removes a line. Storage failures leave the in-memory cart usable. Names, payment details and notes are never written to local storage. The subtotal uses current catalog prices and excludes delivery.
- `src/assets/brand/` contains the transparent sRGB logo and flower exported from the supplied artwork. The original lettering is part of the logo. The site uses Georgia and system fonts. Do not add Marisa or Sofia Pro until web rights are documented. Keep any required license notices with authorized files.
- `src/assets/images/` contains the illustrative hero image and 19 product photos extracted from the restaurant’s menu PDF. Keep the two additional sauces separate and check portions and prices against the menu when updating photos.
- `src/shared/styles/tokens.css` defines the color palette, type and spacing. Feature styles live beside their components.

## Before publication

Treat the imported business details as provisional. Obtain restaurant approval for each item.

- [ ] Hero and dish photos, usage rights and image descriptions
- [ ] Logo proportions, colors, small-screen legibility, favicon and font permissions
- [ ] Pickup at the Hotel Orient Palace reception, exact map pin and directions link. The current map is illustrative.
- [ ] Introductory copy, FAQ, allergy guidance, payment terms and confirmation instructions
- [ ] Product descriptions, portions, availability and prices
- [ ] Wednesday through Saturday, 19:00 to 22:00 in America/Asuncion, including holiday exceptions
- [ ] WhatsApp 595972515496 and Instagram @orientfoodcty
- [ ] Delivery area and indicative G$ 5.000 to G$ 15.000 fee, confirmed separately by the restaurant
- [ ] Clean installation, production build, browser tests and visual review on actual devices
