# Proposing a correction

Open an issue that names the record (its INC ID) and what is wrong, or a pull request that edits the record's file
in `records/<year>/`. Either way, bring a source for every change.

- **Sources weighed most:** a statement by the organisation, a regulator's filing, a court document, a
  law-enforcement notice. Credible press reporting is welcome too. Add the URL to the record's `references`.
- **`classification.confidence`** is `confirmed` only when a source is the organisation, a regulator, a court or a
  law-enforcement body; `reported` for credible press; `claimed` when only the attacker says so; `disputed` when
  the organisation denies it.
- **Figures** (`figures.peopleAffected`, `recordsAffected`, `lossUsd`…) are what a source states. Leave a field out
  when no source gives it; `0` means a source says none. A count only the attacker gives carries
  `"basis": "claimed"`.
- **Text** (`texts.en`, `texts.fr`) is written in our own words and says who said what. Nothing estimated, nothing
  a source does not say.
- **People** are named as attackers only on a conviction.
- Do not change an identifier, and do not add `score` or `vector` fields: the severity score is computed from the
  facts when the site is built.

Every push is checked: the files must compile into the site's database before a new version is built.
