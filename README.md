# Incident Details data

**Every record of [Incident Details](https://www.incidentdetails.com), the open reference of cyber incidents, as
files you can download, diff and cite.** One JSON file per incident, in the
[Incident Record Format (IRF)](https://github.com/Incident-Details/incident-details-standards/blob/main/irf.md):
a permanent INC ID, dates, victim, attackers, cause, figures, an ISS severity score with its vector, and the sources
behind every fact.

```
records/2017/INC-2017-00041.json     NotPetya
records/2024/INC-2024-00009.json     Change Healthcare
index.csv                            one line per record
```

## What is in it

| | |
|---|---|
| `records/<year>/INC-<year>-<n>.json` | Every published record, exactly as the API serves it (`/api/v1/incidents/<id>`). The year is the year of the ID. |
| `index.csv` | One line per record: ID, title, victim, dates, confidence, ISS score and level, vector, URL. |
| `schema/` | The schema and vocabulary of correction files. The IRF schema itself is in the [standards](https://github.com/Incident-Details/incident-details-standards/tree/main/schema). |

Each record says how well it is established, in `classification.confidence`:

- **confirmed:** by the organisation, a regulator, a court or law enforcement;
- **reported:** by credible press or researchers;
- **claimed:** by the attacker only, typically a leak-site post. A claim has no ISS score, and its figures are the
  attacker's;
- **disputed:** denied, or contradicted by the evidence.

To work with established incidents only, filter out `claimed`:

```sh
# Python
import csv; rows = [r for r in csv.DictReader(open("index.csv")) if r["confidence"] != "claimed"]
# jq
jq -s 'map(select(.classification.confidence != "claimed"))' records/2024/*.json
```

## How it is updated

The files are rewritten from the database each time Incident Details publishes, so the history of this repository
is the history of the records: `git log -p records/2017/INC-2017-00041.json` shows every change to NotPetya's
record, and a record removed from the site disappears here in the same commit. The site and the API stay the
reference: the files can lag behind them by up to a day.

## Use and citation

The data is published under [CC BY 4.0](LICENSE): use it, adapt it and republish it, commercially too, with credit.
Cite the record's INC ID and its URL, for example:

> Incident Details, INC-2017-00041, "NotPetya destructive wiper", https://www.incidentdetails.com/en/incident/inc-2017-00041

The standards the data follows (INC ID, ISS, ICE, IRF) are public domain, in
[incident-details-standards](https://github.com/Incident-Details/incident-details-standards).

## Corrections

Found something wrong or missing? Every record page has **Report a problem** (an issue here) and **Propose an
edit** (a pull request with a small correction file in `corrections/`). Bring a source. Accepted corrections are
applied at the next publication and then show in the record's file here. How to write one:
[CONTRIBUTING.md](CONTRIBUTING.md).
