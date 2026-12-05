# Incident Details data

**The source of [Incident Details](https://www.incidentdetails.com), the open reference of cyber incidents.** Every
record, organisation, actor and regulator's filing is a file here. The site is built from these files and from
nothing else: a change merged into `main` is a new version of the site.

```
records/2017/INC-2017-00041.json     NotPetya
records/2024/INC-2024-00009.json     Change Healthcare
organizations/48/ORG-48167.json      one organisation
actors/ACT-00269.json                one threat actor
```

## What is in it

| | |
|---|---|
| `records/<year>/INC-<year>-<n>.json` | One incident: dates, classification, figures, harm, the parties involved, sources, and its text in English and French. The year is the year of the ID. |
| `organizations/<nn>/ORG-<nnnnn>.json` | One organisation: names, country, legal-entity identifiers, relations to other organisations. `<nn>` is the first two digits of the ID. |
| `actors/ACT-<nnnnn>.json`, `people/ACT-<nnnnn>.json` | Threat actors, with their names across vendors and their relations; people named on a conviction. |
| `malware/`, `products/`, `campaigns/` | Malware families, exploited products and campaigns, one file each, named by slug. |
| `notices/<register>.json` | The breach notices of one regulator's register, one per line. |
| `vocabulary/` | Facts about the CVEs records cite; the names and structure of MITRE ATT&CK. |
| `sequences.json` | The last identifier handed out, per year for INC and per family for ACT and ORG. |

A file holds what a source or an analyst established. **What is computed is not stored**: the ISS severity score
and its vector, the STIX objects and the IRF document are produced when the site is built, and served by the
[API](https://www.incidentdetails.com/api/v1/incidents) (`/api/v1/incidents/<id>` is the record in the
[Incident Record Format](https://github.com/Incident-Details/incident-details-standards/blob/main/irf.md)).

Reading a file:

- **A field left out is unknown.** `0` and `false` are statements: a source says none.
- `state` is `published` or `withdrawn`. A withdrawn record keeps its identifier for ever; `mergedInto` names the
  record it turned out to duplicate.
- `classification.confidence` says how well the incident is established: **confirmed** by the organisation, a
  regulator, a court or law enforcement; **reported** by credible press or researchers; **claimed** by the attacker
  only, typically a leak-site post (a claim has no score, and its figures are the attacker's); **disputed** when
  denied or contradicted by the evidence.
- `parties` names the organisations, actors, malware and products of the incident by identifier (`ref`), with the
  role each plays. `name` repeats the party's name for the reader; the party's own file is the reference.
- `rated` is the ISS Base an analyst rated from the sources; without it the Base is derived from the facts.

To work with established incidents only, filter out claims:

```sh
jq -s 'map(select(.state == "published" and .classification.confidence != "claimed"))' records/2024/*.json
```

## How it changes

Git is the change log: `git log -p records/2017/INC-2017-00041.json` shows every change to NotPetya's record and
why. Identifiers are permanent and never reused.

## Use and citation

The data is published under [CC BY 4.0](LICENSE): use it, adapt it and republish it, commercially too, with credit.
Cite the record's INC ID and its URL, for example:

> Incident Details, INC-2017-00041, "NotPetya destructive wiper", https://www.incidentdetails.com/en/incident/inc-2017-00041

The standards the data follows (INC ID, ISS, ICE, IRF) are public domain, in
[incident-details-standards](https://github.com/Incident-Details/incident-details-standards).

## Something wrong or missing

Open an [issue](https://github.com/Incident-Details/incident-details-data/issues/new/choose), or use **Report a
problem** on the record's page: one record per issue, with a source. A statement by the organisation, a regulator's
filing, a court document or a law-enforcement notice weigh most.
