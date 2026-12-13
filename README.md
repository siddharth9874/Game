<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/ab435c68-5b35-47ab-b67d-a07e9b0ad2e5

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Quiz categories

Choose Founder or Marketing on the landing screen. Each game has 12 questions in four rounds of three: four easy, four medium, and four difficult questions. Questions are shuffled within each difficulty group, and each category has its own question bank under `src/data/questionBanks/`.

Run the focused question-bank checks with `npm test`.

## Jammie sharing form

The final results card collects only a workspace and email address. To save submissions to Google Sheets:

1. The receiver is preconfigured for the shared spreadsheet and its `Sheet1` tab. Make sure the first two header cells are `Workspace` and `Email`, or leave the tab empty so the script can add them.
2. Open that sheet's **Extensions → Apps Script** and paste the code from [`google-apps-script/Code.gs`](./google-apps-script/Code.gs).
3. Optionally add `SHEET_NAME` in Apps Script **Project Settings → Script properties** to select a tab other than `Sheet1`.
4. Deploy the Apps Script as a **Web app**, set **Execute as** to yourself, and set access to **Anyone**. Copy the deployed `/exec` URL.
5. Set that URL as `GOOGLE_SHEETS_WEBHOOK_URL` in `.env.local` for local testing, then add the same variable to the Vercel project's environment settings for each environment where the form should work.

The Vercel function at `/api/share` forwards only `workspace` and `email` to Apps Script. Keep the URL server-side; do not add it to frontend code. The Apps Script writes only those two columns (and creates their headers if the tab is empty). Without the URL configured, the form displays a setup error and does not report a successful save.
