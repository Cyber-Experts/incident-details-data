# Proposing a correction

One file per proposal, in `corrections/<INC identifier>/`, named after the day and what it changes:

```
corrections/INC-2024-00006/2026-11-30-disclosure-date.json
```

```json
{
  "$schema": "../../schema/correction.schema.json",
  "incident": "INC-2024-00006",
  "changes": [
    { "field": "disclosedOn", "from": "2024-02-12", "to": "2025-02-12" },
    { "field": "references", "add": "https://example.org/the-source" }
  ],
  "sources": ["https://example.org/the-source"],
  "note": "The breach was announced in February 2025, not 2024; the record's own text says so."
}
```

- **`from`** is what the record says today, exactly as the record's JSON gives it
  (`https://www.incidentdetails.com/api/v1/incidents/<id>`). A correction applies only while the record
  still says `from`, so it never overwrites a newer change.
- **`sources`** must support every change. Weighed most: a statement by the victim, a regulator's filing,
  a court document, a law-enforcement notice. Credible press reporting is welcome too.
- **`note`** says in a sentence or two, in your own words, what the sources show.
- Your editor can check the file against `schema/correction.schema.json`; Incident Details checks it again when the correction is applied.

## Fields

| field | holds | where the record's JSON shows it today |
|---|---|---|
| `disclosedOn` | the day the incident became public, `YYYY-MM-DD` | `dates.disclosed` |
| `occurredOn` | the day the intrusion began, or `null` | `dates.occurred` |
| `confirmedOn` | the day the victim, a regulator or a court first acknowledged it, or `null` | `dates.confirmed` |
| `vector` | how the attacker got in | `classification.vector` |
| `impact` | what happened to the victim | `classification.impact` |
| `motive` | why | `classification.motive` |
| `confidence` | `confirmed` only when a source is the victim, a regulator, a court or a law-enforcement body; `reported` for credible press; `claimed` when only the attacker says so; `disputed` | `classification.confidence` |
| `actorType` | kind of actor | `classification.actorType` |
| `responseStatus` | ongoing, contained, resolved | `classification.responseStatus` |
| `recordsAffected`, `peopleAffected` | a number a source gives, never an estimate, or `null` | `impact.recordsAffected`, `impact.peopleAffected` |
| `figureBasis` | `stated` (by the victim, an authority or someone who examined the data) or `claimed` (by the attacker alone) | `impact.countBasis` |
| `sectors` | the victim's NAICS 2022 sectors, e.g. `["healthcare"]` (list in schema/vocabulary.json) | `victim.sectors` |
| `countries` | ISO 3166-1 alpha-2 codes, e.g. `["FR"]` | `victim.countries` |
| `references` | adds a source URL (`"add"`) | `references` |
| `cves` | adds a CVE exploited in the incident (`"add"`) | `vulnerabilities` |
| `crosswalk` | adds the incident's identifier in another tracker, e.g. `{"ransomware.live": "…"}` (`"add"`) | `crosswalk` |

The allowed values are in [schema/vocabulary.json](schema/vocabulary.json); definitions are on the
[methodology page](https://www.incidentdetails.com/en/methodology).

## What goes in an issue instead

The victim organisation, a supplier or third party, a threat actor or attribution, malware and techniques,
splitting a record that names several organisations as one victim, joining two records of one incident, and
withdrawing a record. These change several records and organisations at once, so the editors make them by hand.
A real person is named as an attacker only on a conviction.
