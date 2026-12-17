# OpenRussian source dumps

Download (not committed — see `.gitignore`):

```bash
curl -L -o nouns.csv https://raw.githubusercontent.com/Badestrand/russian-dictionary/master/nouns.csv
curl -L -o adjectives.csv https://raw.githubusercontent.com/Badestrand/russian-dictionary/master/adjectives.csv
curl -L -o verbs.csv https://raw.githubusercontent.com/Badestrand/russian-dictionary/master/verbs.csv
```

Then build app JSON:

```bash
npm run import:lexicon
```

License: CC BY-SA 4.0 — [OpenRussian](https://en.openrussian.org/dictionary-data)
Attribute OpenRussian.org when redistributing derived data.
