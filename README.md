# Finbrief India

Search RBI and SEBI notices, build a reading list and practise five questions a day. The local app doubles as a small feed parser for researchers building their own tools.

## Run locally

Install Node.js 22 or newer. In this folder run the following commands. No dependencies or API keys are required.

```sh
node --test
node server.mjs
```

Open http://127.0.0.1:8787 in your browser. Stop with Ctrl+C. For a fully offline session on macOS or Linux use `OFFLINE=1 node server.mjs`. On Windows PowerShell set `$env:OFFLINE="1"` before starting the server. Opening source links requires internet access.

## Try it

1. Search for **rural**. Bookmark a notification and open Saved.
2. Export results downloads all filtered items as JSON, including those beyond the visible page.
3. Start a daily quiz. Missed questions return tomorrow. Correct answers move to 3, 7 and 14 day intervals. The study day changes at midnight in India.
4. Open Sources to see the last successful check for each feed.

## Data and limitations

The bundled 14 December 2026 archive has 162 distinct RBI and SEBI URLs. Some notices appear on multiple boards. The 12 AI-assisted practice questions use fixed source links and rotate independently of feed updates. Check original documents and subsequent amendments before relying on any explanation. Topic priorities are keyword estimates. This is an independent educational project.

The server requests RBI, SEBI and Economic Times pages on demand, with a ten-minute cache for successful checks. The page refreshes every 30 minutes while visible. Publishers may block requests or change formats. Coverage is partial. A failed check can leave older items visible. RBI releases appear under News. PFRDA is not connected.

Bookmarks, study history and recent results stay in browser storage for this origin. Clearing site data removes them. Export saves listing metadata only. Use the server locally. No accounts, analytics or cloud sync.

## Developer interface

`GET /feed` returns an array in the order of `names` in parser.mjs. Each entry has `time` (last success in Unix milliseconds, zero if unavailable) and `items`. Each item includes title, url, source, kind, date (Unix milliseconds) and month (true when only month precision is available). The endpoint excludes the bundled archive.

```js
import {parse, names} from './parser.mjs'
import {readFileSync} from 'node:fs'
const notices = parse(readFileSync('notifications.xml','utf8'), names.indexOf('RBI notifications'))
console.log(notices.map(item => item.url))
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the review process. MIT covers original code. Linked publications and third-party metadata remain subject to their respective owners’ terms.
