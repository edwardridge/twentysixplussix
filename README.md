# North South Compare

Compares what someone pays in Northern Ireland now with what they would pay under the Republic of Ireland's current rules. The first topic is tax on wages.

## Run it

Needs Node 22.19 or later.

```sh
npm install
npm run dev        # local site
npm test           # tax and form tests
npm run typecheck
npm run copy       # print all site text, to read through or paste into Pangram
```

## Where things are

- `src/copy.ts`: all the site's text and source links
- `src/tax/uk.ts` and `src/tax/ireland.ts`: rates and rules
- `src/tax/compare.ts`: the comparison and the exchange rate
- `src/pages/Topics.tsx`: the topic list
- `src/pages/Questions.tsx`: the questions, one per page

Rates cover UK tax year 2026/27 and Irish tax year 2027. When you update them, update the tests, `copy.ts` and the source links too.

## Rules for the site

- Don't take a side. The colours come from heather and gorse, which grow on both sides of the border. Don't use green, orange, red or blue, and don't use "better" or "worse" styling on results.
- Say "Northern Ireland", "Republic of Ireland" and "a united Ireland".
- Keep sentences short. Only explain what people need.
- Don't store or send answers. `public/_headers` stops the page making network requests with them. If that ever changes, change the privacy text first.

## Deployment

Every push runs the tests. A push to `main` also deploys to Cloudflare Workers. This needs two GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN`: a token made with Cloudflare's "Edit Cloudflare Workers" template
- `CLOUDFLARE_ACCOUNT_ID`
