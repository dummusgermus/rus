# Падежи — Russische Grammatik

Vite + React App zum Üben der russischen Deklination.

Live: https://rus.erikmueller.io

## Lokal starten

```bash
npm install
npm run dev
```

## Deploy (GitHub Pages + Custom Domain)

Voraussetzungen:

1. GitHub-Repo für dieses Projekt (`grammar-app`)
2. Remote gesetzt: `git remote add origin <repo-url>`
3. DNS: CNAME `rus` → `username.github.io` (oder Apex nach GitHub-Doku)
4. Im Repo: **Settings → Pages** → Source: Branch `gh-pages` / root

Dann:

```bash
npm run deploy
```

Das baut die App, legt `404.html` für React Router an und pusht nach `gh-pages`.  
`public/CNAME` enthält `rus.erikmueller.io` und wird mitdeployt.

## Lizenzhinweis Daten

Übungsvokabular ist handkuratiert. Größere OpenRussian-Dumps liegen unter `data/openrussian/` (nicht im Git) und stehen unter CC BY-SA 4.0.
