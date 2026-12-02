# Incident Details data

**Every cyber incident on [Incident Details](https://www.incidentdetails.com), as open data.** One JSON file per incident with a permanent
ID, the victim, the attackers, the cause, the figures, a severity score anyone can recompute, and the sources behind
every fact. Free to use under CC BY 4.0.

| Records | Confirmed | Reported | Claimed by an attacker | Disputed | Years |
|---:|---:|---:|---:|---:|---|
| 51,589 | 18,061 | 938 | 32,585 | 5 | 2007–2026 |

Counts as of 2026-12-02, the last publication.

## Get it

```sh
git clone --depth 1 https://github.com/Incident-Details/incident-details-data.git
```

Or download the [ZIP](https://github.com/Incident-Details/incident-details-data/archive/refs/heads/main.zip), or
only [`index.csv`](index.csv). For one record or a live query, use the [API](https://www.incidentdetails.com/en/data): the same JSON,
always current.

## What is in it

```
index.csv                          one line per record
records/
  2017/INC-2017-00041.json         NotPetya
  2024/INC-2024-00009.json         Change Healthcare
  …
```

- **`records/<year>/<INC ID>.json`**: each record in the [Incident Record Format](https://github.com/Incident-Details/incident-details-standards/blob/main/irf.md)
  (IRF 1.0), exactly as the API serves it. The folder is the year of the ID.
- **`index.csv`**: `id, title, victim, disclosed, occurred, confidence, iss, level, vector, url`.

The main fields of a record:

| Field | What it holds |
|---|---|
| `id`, `url` | The permanent INC ID and the record's page |
| `title`, `summary`, `timeline` | What happened, in a few sentences, and when |
| `dates` | `disclosed`, `occurred`, `confirmed`, and when the record was published and last updated |
| `classification` | `vector`, `impact`, `motive`, ICE `causes`, and `confidence` (below) |
| `victim` | Its permanent ORG ID, name, NAICS sectors, countries |
| `actors`, `malware`, `campaigns` | Who did it, with permanent ACT IDs and their IDs in MITRE ATT&CK, MISP and Malpedia |
| `impact` | People and records affected, loss, ransom demanded and paid, downtime, and who gave each figure |
| `severity` | The ISS score, its level and vector, the harm to people, organisations and society |
| `supplyChain` | The supplier through which the victim was hit, and the organisations hit through it |
| `vulnerabilities`, `techniques`, `indicators` | CVEs, ATT&CK techniques, indicators of compromise |
| `references` | The sources |
| `veris`, `crosswalk` | VERIS categories, and the record's names in other trackers |

## Confirmed, reported, claimed

Every record says how well it is established, in `classification.confidence`:

- **confirmed**: by the organisation, a regulator, a court or law enforcement;
- **reported**: by credible press or researchers, with no statement from the organisation;
- **claimed**: by the attacker only, typically a post on a leak site. A claim is a record of what a group says, not
  of an incident: it has no score, and its figures are the attacker's;
- **disputed**: denied, or contradicted by the evidence.

For incidents only, leave the claims out.

## Severity: ISS

Each established record carries an [ISS](https://github.com/Incident-Details/incident-details-standards/blob/main/iss.md) score from 0 to 10, from who was harmed
(people, organisations, society), how many and how badly, with a vector anyone can recompute:
`ISS:1.0/PB:M/PS:2/OB:L/OS:3/SB:H/SS:3/H:P-PRI2+O-FUN3+S-FUN3/AS:C`. Of the 19,004
established records: 3 critical, 26 high, 306 medium,
18,473 low.

The highest scored:

| ISS | Record | Victim |
|---:|---|---|
| 9.6 | [INC-2024-00009](records/2024/INC-2024-00009.json) Change Healthcare ransomware (ALPHV/BlackCat) | Change Healthcare |
| 9.4 | [INC-2015-00027](records/2015/INC-2015-00027.json) U.S. Office of Personnel Management breach | U.S. Office of Personnel Management |
| 9.1 | [INC-2017-00041](records/2017/INC-2017-00041.json) NotPetya destructive wiper | M.E.Doc users |
| 8.8 | [INC-2022-00028](records/2022/INC-2022-00028.json) Conti ransomware attack on the Government of Costa Rica | Government of Costa Rica |
| 8.5 | [INC-2017-00050](records/2017/INC-2017-00050.json) Equifax data breach | Equifax |
| 8.2 | [INC-2021-00053](records/2021/INC-2021-00053.json) HSE Ireland ransomware (Conti) | Health Service Executive (HSE) of Ireland |
| 8.2 | [INC-2023-00061](records/2023/INC-2023-00061.json) PhilHealth Medusa ransomware attack | Philippine Health Insurance Corporation |
| 8.2 | [INC-2024-00038](records/2024/INC-2024-00038.json) Ascension Health ransomware attack | Ascension |
| 8.1 | [INC-2016-00091](records/2016/INC-2016-00091.json) Yahoo data breaches (3 billion accounts) | Yahoo |
| 8.0 | [INC-2022-00013](records/2022/INC-2022-00013.json) Viasat KA-SAT AcidRain wiper | Viasat KA-SAT |

## Examples

```python
# pandas: established incidents of 2025, highest score first
import pandas as pd
df = pd.read_csv("index.csv")
df[(df.confidence != "claimed") & df.id.str.startswith("INC-2025")].sort_values("iss", ascending=False)
```

```sql
-- DuckDB: confirmed incidents per year
SELECT substr(id, 5, 4) AS year, count(*) FROM 'index.csv' WHERE confidence = 'confirmed' GROUP BY year ORDER BY year;
```

```sh
# jq: healthcare records of 2024 with more than a million people affected
jq -r 'select(.victim.sectors | index("healthcare")) | select(.impact.peopleAffected > 1000000) | "\(.id) \(.title)"' records/2024/*.json
```

## Updates and history

The files are rewritten from the database each time Incident Details publishes. The history of this repository is
the history of the records: `git log -p records/2017/INC-2017-00041.json` shows every change to one record, and a
record removed from the site is removed here in the same commit. The site and the API stay the reference; the files
can lag them by up to a day.

## Cite it

Cite the record's INC ID and URL:

> Incident Details, INC-2024-00009, "Change Healthcare ransomware (ALPHV/BlackCat)", https://www.incidentdetails.com/en/incident/inc-2024-00009

## Something wrong or missing

Open an [issue](https://github.com/Incident-Details/incident-details-data/issues/new/choose), or use **Report a
problem** on the record's page: one record per issue, with a source. Corrections are made at the next publication.

## Licence

The data is published under [CC BY 4.0](LICENSE): use, adapt and republish it, commercially too, with credit to
Incident Details. The standards it follows (INC ID, ISS, ICE, IRF) are public domain, in
[incident-details-standards](https://github.com/Incident-Details/incident-details-standards).
