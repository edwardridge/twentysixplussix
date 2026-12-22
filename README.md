# North South Compare

Compares what someone pays in Northern Ireland now with what they would pay under the Republic of Ireland's current rules. It covers tax on wages, healthcare, property tax, car tax, the TV licence, student fees, Child Benefit and the State Pension.

## Run it

Needs Node 22.19 or later.

```sh
npm install
npm run dev        # local site
npm test
npm run typecheck
npm run copy       # print all site text, to read through or paste into Pangram
```

## Where things are

- `src/copy.ts`: all the site's text and source links
- `src/topics/simple.ts`: rates for every topic except tax and healthcare
- `src/topics/tax/uk.ts` and `src/topics/tax/ireland.ts`: tax rates and rules
- `src/topics/tax/compare.ts`: the tax comparison and the exchange rate
- `src/topics/health/compare.ts`: healthcare charges and card income limits
- `src/steps.ts`: which questions are asked, and when
- `src/pages/Topics.tsx`: the topic list
- `src/pages/Questions.tsx`: the questions, one per page

Rates cover UK tax year 2026/27 and Irish tax year 2027. Healthcare, property, car, TV and student charges are the latest published in December 2026. When you update any of them, update the tests, `copy.ts` and the source links too.

## Rules for the site

- Don't take a side. Use the site's blue for both places, never one colour each. Don't use green, orange, red or "better" or "worse" styling on results.
- Say "Northern Ireland", "Republic of Ireland" and "a united Ireland".
- Keep sentences short. Only explain what people need.
- Don't store or send answers. `public/_headers` stops the page making network requests with them. If that ever changes, change the privacy text first.

## Deployment

Every push runs the tests. A push to `main` also deploys to Cloudflare Workers. This needs two GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN`: a token made with Cloudflare's "Edit Cloudflare Workers" template
- `CLOUDFLARE_ACCOUNT_ID`
