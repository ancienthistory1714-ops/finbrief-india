# Contributing

Run `node --test` before submitting changes. Include the observed behaviour, expected behaviour and a short reproduction. Remove private details and browser history from screenshots.

- **Corrections** — Include the original regulator URL, relevant paragraph, publication date and any later amendment. Check the question, answer and explanation together.
- **New questions** — Append a unique integer ID in questions.json. Preserve previous IDs for saved schedules. Supply four distinct choices with the correct one first. The app rotates their display order. Use a URL present in snapshot.json.
- **New sources** — Append to urls and names in parser.mjs. Check publisher terms, restrict the host, add a synthetic fixture and test malformed input. Verify dates against the official listing and check the source filter in index.html.
- **First contribution idea** — Add a test covering a month-only SEBI regulation or improve the empty-state message when all feeds fail.

Maintainers should check source attribution, run tests, reproduce reported defects, review changes to network access and summarise user-visible changes in release notes. Report sensitive issues privately to the repository owner.
