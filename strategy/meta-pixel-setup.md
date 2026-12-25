# Meta Pixel for Missoula.business

Use **Missoula.business Pixel** in the **J Scott Chapman** business portfolio. The public ID is `1709275210859173`. Its source is the `data-meta-pixel` attribute of the shared script in `index.html`. Never add an access token or login credential to the site.

## Site behavior

- The shared `site.js` loads Meta's browser library only on `www.missoula.business` after the visitor chooses **Allow**. Local previews, preview domains, Global Privacy Control, Do Not Track, and a declined or missing decision suppress the Pixel.
- **Ad cookie settings** in the footer lets visitors change their choice. The site stores that choice in the browser under `missoula:meta-cookies`. If storage is unavailable, the choice lasts for the current page. This preference controls Meta advertising cookies only.
- The site sends `PageView` once for the current document when enabled. It sends `Lead` on a return to `/booking-confirmed` from TimeTuna with a booking start in the same browser within the last hour. The first eligible return consumes that start time. The event sends no guest details or assumed sale value.
- A calendar click, direct confirmation-page visit, phone click or email click does not qualify as a lead. A missing referrer, blocked storage, an ad blocker or a closed tab can prevent a booking return from being measured. Compare events with confirmed meetings in TimeTuna.
- This setup uses browser events only. Leave the portfolio-wide Conversions API option and automatic matching off for this integration. The retired SEO audit stays hidden.

## Verification

1. Run `npm test` after changing `site.js`. For markup changes, edit `index.html` and use `npm run sync:search` to regenerate the service pages, case studies and booking confirmation.
2. In [Events Manager](https://eventsmanager.facebook.com/), select **J Scott Chapman** and **Missoula.business Pixel**. Use **Test events** with [the production homepage](https://www.missoula.business/).
3. Use a clean browser session. Confirm there is no request to Meta before choosing **Allow**. Check for one `PageView` after allowing. Visit another page, then decline from the footer and check that no Pixel loads on the next navigation.
4. Check the next genuine booking return for a single `Lead`. Never create fake production leads to test reporting. For automated browser checks, intercept outbound measurement requests.
