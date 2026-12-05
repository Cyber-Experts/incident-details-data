# Watch ledger

`ledger.jsonl` records the items of the watched sources (see `ops/incident-watch/sources.json` in the site's
repository) that were looked at and set aside, one JSON object per line:

```json
{"url": "https://…", "on": "2026-12-05", "decision": "skipped", "reason": "names no organisation"}
```

`decision` is `skipped` (with the reason: no named victim, unverifiable, not an incident, out of scope) or
`on-record` (the incident is already on record, `inc` gives its identifier). Items that became or updated a record
need no line: the record cites the URL in its `references`. The daily collector leaves out every URL found here or
cited by a record, so each item is looked at once.
