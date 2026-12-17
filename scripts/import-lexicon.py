#!/usr/bin/env python3
"""
Import OpenRussian CSVs + frequency list into compact JSON for the app.

Usage:
  python scripts/import-lexicon.py

Reads:
  data/openrussian/{nouns,adjectives,verbs}.csv
  ../10,000 most common russian words - 10,000 most common russian words.csv

Writes:
  src/data/lexicon/{nouns,adjectives,verbs,report}.json
"""

from __future__ import annotations

import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OR = ROOT / "data" / "openrussian"
FREQ_CANDIDATES = [
    ROOT.parent / "10,000 most common russian words - 10,000 most common russian words.csv",
    ROOT / "data" / "frequency-10k.csv",
]
OUT = ROOT / "src" / "data" / "lexicon"

# Frequency list is only used to attach frequencyRank (optional UI filters).
# All lemmas with usable complete paradigms are imported — no frequency cut-off.

ACCENT_RE = re.compile(r"[\u0300\u0301\u0303']")
VOWELS = set("аеёиоуыэюяАЕЁИОУЫЭЮЯ")


def strip_accent(s: str) -> str:
    s = s.replace("'", "")
    # combining acute sometimes present
    return ACCENT_RE.sub("", s).strip()


def to_learning_accent(s: str) -> str:
    """Convert OpenRussian apostrophe stress (го'д) to combining acute (го́д)."""
    s = s.strip()
    if not s:
        return s
    out: list[str] = []
    for ch in s:
        if ch == "'":
            if out and out[-1] in VOWELS:
                out.append("\u0301")
            continue
        if ch in "\u0300\u0303":
            continue
        if ch == "\u0301":
            if out and out[-1] in VOWELS:
                out.append(ch)
            continue
        out.append(ch)
    return "".join(out)


def first_de(translations_de: str | None) -> str:
    if not translations_de:
        return ""
    # take first sense chunk before semicolon, trim
    part = translations_de.split(";")[0].strip()
    # drop very long tails
    if len(part) > 80:
        part = part[:77] + "…"
    return part


def split_forms(raw: str | None) -> list[str]:
    if not raw or not str(raw).strip():
        return []
    parts = re.split(r"[;,/|]", str(raw))
    out: list[str] = []
    seen: set[str] = set()
    for p in parts:
        accented = to_learning_accent(p)
        bare = strip_accent(accented)
        if not bare or bare in seen:
            continue
        # skip placeholders
        if bare in {"-", "—", "?", "#DEF#"}:
            continue
        seen.add(bare)
        out.append(accented)
    return out


def _clean_freq_token(raw: str) -> str:
    s = strip_accent(raw)
    # drop corpus tags: (i), (p), (+a), (с +inst), …
    s = re.sub(r"\s*\([^)]*\)\s*", "", s)
    return s.strip(" \t-")


def _register_rank(ranks: dict[str, int], lemma: str, rank: int) -> None:
    lemma = _clean_freq_token(lemma)
    if not lemma:
        return
    prev = ranks.get(lemma)
    if prev is None or rank < prev:
        ranks[lemma] = rank


def load_frequency() -> dict[str, int]:
    """Load lemma→rank. Expands aspect-pair rows like говорить/сказать and писать/на-."""
    path = next((p for p in FREQ_CANDIDATES if p.exists()), None)
    if not path:
        print("WARN: frequency list not found", file=sys.stderr)
        return {}
    ranks: dict[str, int] = {}
    with path.open(encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        for i, row in enumerate(reader, start=1):
            if not row:
                continue
            raw = strip_accent(row[0]).strip()
            if not raw:
                continue
            parts = [p.strip() for p in raw.split("/") if p.strip()]
            if not parts:
                continue
            base = _clean_freq_token(parts[0])
            _register_rank(ranks, base, i)
            for part in parts[1:]:
                token = part.strip()
                # Prefix shorthand: писать/на- → написать; делать/с- → сделать
                if token.endswith("-") and base:
                    prefix = _clean_freq_token(token)
                    if prefix:
                        _register_rank(ranks, prefix + base, i)
                else:
                    _register_rank(ranks, token, i)
    print(f"frequency lemmas: {len(ranks)} from {path.name}")
    return ranks


def pick_acc_pair(acc_raw: str, nom_forms: list[str], gen_forms: list[str]) -> dict[str, list[str]]:
    """Resolve adjective masculine/plural accusative animate vs inanimate."""
    parts = split_forms(acc_raw)
    nom_set = set(nom_forms)
    gen_set = set(gen_forms)
    if not parts:
        return {"inanimate": nom_forms[:], "animate": gen_forms[:] or nom_forms[:]}
    if len(parts) == 1:
        return {"inanimate": parts[:], "animate": parts[:]}

    inan: list[str] = []
    anim: list[str] = []
    for p in parts:
        if p in nom_set and p not in gen_set:
            inan.append(p)
        elif p in gen_set and p not in nom_set:
            anim.append(p)
        elif p in nom_set:
            inan.append(p)
        elif p in gen_set:
            anim.append(p)
        else:
            # unknown: keep in both cautiously? better attach by position later
            pass
    if not inan and not anim:
        # fallback positional: if one matches nom use that as inan
        inan = [parts[0]]
        anim = [parts[-1]]
    if not inan:
        inan = nom_forms[:] or parts[:]
    if not anim:
        anim = gen_forms[:] or parts[:]
    return {"inanimate": inan, "animate": anim}


def import_nouns(freq: dict[str, int]) -> tuple[list[dict], Counter]:
    stats: Counter = Counter()
    path = OR / "nouns.csv"
    rows: list[dict] = []
    with path.open(encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            stats["read"] += 1
            bare = strip_accent(row.get("bare") or "")
            if not bare:
                stats["skip_empty"] += 1
                continue
            if row.get("indeclinable") == "1":
                stats["skip_indeclinable"] += 1
                continue
            gender = (row.get("gender") or "").strip()
            if gender not in {"m", "f", "n"}:
                stats["skip_gender"] += 1
                continue
            animate_raw = (row.get("animate") or "").strip()
            if animate_raw not in {"0", "1"}:
                stats["skip_animacy"] += 1
                continue

            sg_only = row.get("sg_only") == "1"
            pl_only = row.get("pl_only") == "1"
            form_keys = {
                "nominative": ("sg_nom", "pl_nom"),
                "genitive": ("sg_gen", "pl_gen"),
                "dative": ("sg_dat", "pl_dat"),
                "accusative": ("sg_acc", "pl_acc"),
                "instrumental": ("sg_inst", "pl_inst"),
                "prepositional": ("sg_prep", "pl_prep"),
            }
            forms: dict = {}
            complete = True
            for case, (sk, pk) in form_keys.items():
                sg = split_forms(row.get(sk))
                pl = split_forms(row.get(pk))
                forms[case] = {}
                if not sg_only:
                    if not pl and case != "nominative":
                        # allow missing only if plural-only handled
                        pass
                    if not pl_only and not sg:
                        complete = False
                    if sg:
                        forms[case]["singular"] = sg
                if not pl_only:
                    if not sg_only and not pl:
                        complete = False
                    if pl:
                        forms[case]["plural"] = pl
                if sg_only and sg:
                    forms[case]["singular"] = sg
                if pl_only and pl:
                    forms[case]["plural"] = pl

            # require core cases present for usable drills
            needed_sg = not pl_only
            needed_pl = not sg_only
            for case in form_keys:
                if needed_sg and "singular" not in forms[case]:
                    complete = False
                if needed_pl and "plural" not in forms[case]:
                    complete = False
            if not complete:
                stats["skip_incomplete"] += 1
                continue

            rank = freq.get(bare)

            meaning = first_de(row.get("translations_de"))
            if not meaning:
                meaning = first_de(row.get("translations_en")) or bare
                stats["missing_de"] += 1

            accented = to_learning_accent(row.get("accented") or "") or bare
            rows.append(
                {
                    "id": f"n:{bare}:{gender}:{animate_raw}",
                    "lemma": bare,
                    "accented": accented,
                    "meaningDe": meaning,
                    "frequencyRank": rank,
                    "gender": {"m": "masculine", "f": "feminine", "n": "neuter"}[gender],
                    "animacy": "animate" if animate_raw == "1" else "inanimate",
                    "singularOnly": sg_only,
                    "pluralOnly": pl_only,
                    "forms": forms,
                    "source": "openrussian",
                }
            )
            stats["kept"] += 1

    # prefer lower frequency rank, then lemma; drop duplicate lemma+gender keeping best rank
    rows.sort(key=lambda r: (r["frequencyRank"] is None, r["frequencyRank"] or 10**9, r["lemma"]))
    dedup: dict[str, dict] = {}
    for r in rows:
        key = f"{r['lemma']}|{r['gender']}"
        if key not in dedup:
            dedup[key] = r
        else:
            stats["dedup"] += 1
    out = list(dedup.values())
    out.sort(key=lambda r: (r["frequencyRank"] is None, r["frequencyRank"] or 10**9, r["lemma"]))
    stats["unique"] = len(out)
    return out, stats


def import_adjectives(freq: dict[str, int]) -> tuple[list[dict], Counter]:
    stats: Counter = Counter()
    path = OR / "adjectives.csv"
    rows: list[dict] = []
    with path.open(encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            stats["read"] += 1
            bare = strip_accent(row.get("bare") or "")
            if not bare:
                stats["skip_empty"] += 1
                continue
            # require long-form paradigm
            required = [
                "decl_m_nom", "decl_m_gen", "decl_m_dat", "decl_m_acc", "decl_m_inst", "decl_m_prep",
                "decl_f_nom", "decl_f_gen", "decl_f_dat", "decl_f_acc", "decl_f_inst", "decl_f_prep",
                "decl_n_nom", "decl_n_gen", "decl_n_dat", "decl_n_acc", "decl_n_inst", "decl_n_prep",
                "decl_pl_nom", "decl_pl_gen", "decl_pl_dat", "decl_pl_acc", "decl_pl_inst", "decl_pl_prep",
            ]
            if any(not (row.get(k) or "").strip() for k in required):
                stats["skip_incomplete"] += 1
                continue

            m_nom = split_forms(row.get("decl_m_nom"))
            m_gen = split_forms(row.get("decl_m_gen"))
            f_nom = split_forms(row.get("decl_f_nom"))
            n_nom = split_forms(row.get("decl_n_nom"))
            pl_nom = split_forms(row.get("decl_pl_nom"))
            pl_gen = split_forms(row.get("decl_pl_gen"))
            if not (m_nom and f_nom and n_nom and pl_nom):
                stats["skip_incomplete"] += 1
                continue

            m_acc = pick_acc_pair(row.get("decl_m_acc") or "", m_nom, m_gen)
            pl_acc = pick_acc_pair(row.get("decl_pl_acc") or "", pl_nom, pl_gen)

            forms = {
                "masculine": {
                    "nominative": {"singular": m_nom},
                    "genitive": {"singular": m_gen},
                    "dative": {"singular": split_forms(row.get("decl_m_dat"))},
                    "accusative": {
                        "singularInanimate": m_acc["inanimate"],
                        "singularAnimate": m_acc["animate"],
                    },
                    "instrumental": {"singular": split_forms(row.get("decl_m_inst"))},
                    "prepositional": {"singular": split_forms(row.get("decl_m_prep"))},
                },
                "feminine": {
                    "nominative": {"singular": f_nom},
                    "genitive": {"singular": split_forms(row.get("decl_f_gen"))},
                    "dative": {"singular": split_forms(row.get("decl_f_dat"))},
                    "accusative": {"singular": split_forms(row.get("decl_f_acc"))},
                    "instrumental": {"singular": split_forms(row.get("decl_f_inst"))},
                    "prepositional": {"singular": split_forms(row.get("decl_f_prep"))},
                },
                "neuter": {
                    "nominative": {"singular": n_nom},
                    "genitive": {"singular": split_forms(row.get("decl_n_gen"))},
                    "dative": {"singular": split_forms(row.get("decl_n_dat"))},
                    "accusative": {"singular": split_forms(row.get("decl_n_acc"))},
                    "instrumental": {"singular": split_forms(row.get("decl_n_inst"))},
                    "prepositional": {"singular": split_forms(row.get("decl_n_prep"))},
                },
                "plural": {
                    "nominative": {"plural": pl_nom},
                    "genitive": {"plural": pl_gen},
                    "dative": {"plural": split_forms(row.get("decl_pl_dat"))},
                    "accusative": {
                        "pluralInanimate": pl_acc["inanimate"],
                        "pluralAnimate": pl_acc["animate"],
                    },
                    "instrumental": {"plural": split_forms(row.get("decl_pl_inst"))},
                    "prepositional": {"plural": split_forms(row.get("decl_pl_prep"))},
                },
            }

            # validate non-empty critical
            ok = True
            for g in ("masculine", "feminine", "neuter"):
                for c in ("nominative", "genitive", "dative", "instrumental", "prepositional"):
                    if not forms[g][c].get("singular"):
                        ok = False
            if not forms["feminine"]["accusative"].get("singular"):
                ok = False
            if not forms["plural"]["nominative"].get("plural"):
                ok = False
            if not ok:
                stats["skip_incomplete"] += 1
                continue

            rank = freq.get(bare)

            ending = bare[-2:] if len(bare) >= 2 else bare
            paradigm = "soft" if ending in {"ий", "яя", "ее"} and bare.endswith("ий") else "hard"
            # soft adjectives typically end with ий after soft stem; hard with ый/ой
            if bare.endswith("ий"):
                paradigm = "soft"
            elif bare.endswith(("ый", "ой")):
                paradigm = "hard"

            meaning = first_de(row.get("translations_de")) or first_de(row.get("translations_en")) or bare
            accented = to_learning_accent(row.get("accented") or "") or bare
            rows.append(
                {
                    "id": f"a:{bare}",
                    "lemma": bare,
                    "accented": accented,
                    "meaningDe": meaning,
                    "frequencyRank": rank,
                    "paradigm": paradigm,
                    "forms": forms,
                    "source": "openrussian",
                }
            )
            stats["kept"] += 1

    rows.sort(key=lambda r: (r["frequencyRank"] is None, r["frequencyRank"] or 10**9, r["lemma"]))
    dedup: dict[str, dict] = {}
    for r in rows:
        if r["lemma"] not in dedup:
            dedup[r["lemma"]] = r
        else:
            stats["dedup"] += 1
    out = list(dedup.values())
    stats["unique"] = len(out)
    return out, stats


def import_verbs(freq: dict[str, int]) -> tuple[list[dict], Counter]:
    stats: Counter = Counter()
    path = OR / "verbs.csv"
    rows: list[dict] = []
    with path.open(encoding="utf-8", newline="") as f:
        for idx, row in enumerate(csv.DictReader(f, delimiter="\t")):
            stats["read"] += 1
            bare = strip_accent(row.get("bare") or "")
            if not bare:
                stats["skip_empty"] += 1
                continue
            aspect_raw = (row.get("aspect") or "").strip().lower()
            if aspect_raw not in {"imperfective", "perfective"}:
                stats["skip_aspect"] += 1
                continue

            past = {
                "masculine": split_forms(row.get("past_m")),
                "feminine": split_forms(row.get("past_f")),
                "neuter": split_forms(row.get("past_n")),
                "plural": split_forms(row.get("past_pl")),
            }
            presfut = {
                "sg1": split_forms(row.get("presfut_sg1")),
                "sg2": split_forms(row.get("presfut_sg2")),
                "sg3": split_forms(row.get("presfut_sg3")),
                "pl1": split_forms(row.get("presfut_pl1")),
                "pl2": split_forms(row.get("presfut_pl2")),
                "pl3": split_forms(row.get("presfut_pl3")),
            }
            # need at least past OR full presfut
            has_past = all(past[k] for k in past)
            has_pf = all(presfut[k] for k in presfut)
            if not (has_past or has_pf):
                stats["skip_incomplete"] += 1
                continue
            # exclude быть-like broken present "есть" spam as conjugation target later via filters
            rank = freq.get(bare)
            # Aspect partner may carry the list rank when this lemma is the pair mate.
            partner_raw = (row.get("partner") or "").strip()
            partner = ""
            if partner_raw and partner_raw not in {"-", "—"}:
                partners = split_forms(partner_raw.replace(";", ","))
                # keep bare partner for stable lemma lookups / frequency join
                partner = strip_accent(partners[0]) if partners else ""
            if rank is None and partner:
                rank = freq.get(partner)

            meaning = first_de(row.get("translations_de")) or first_de(row.get("translations_en")) or bare
            accented = to_learning_accent(row.get("accented") or "") or bare

            rows.append(
                {
                    "id": f"v:{bare}:{aspect_raw}:{idx}",
                    "lemma": bare,
                    "accented": accented,
                    "meaningDe": meaning,
                    "frequencyRank": rank,
                    "aspect": aspect_raw,
                    "partner": partner or None,
                    "reflexive": bare.endswith(("ся", "сь")),
                    "past": past if has_past else None,
                    "presfut": presfut if has_pf else None,
                    "imperative": {
                        "singular": split_forms(row.get("imperative_sg")),
                        "plural": split_forms(row.get("imperative_pl")),
                    },
                    "source": "openrussian",
                }
            )
            stats["kept"] += 1

    # Prefer entries with both past+presfut and better rank; for duplicate lemma+aspect keep best
    def score(r: dict) -> tuple:
        return (
            0 if r.get("presfut") and r.get("past") else 1,
            r["frequencyRank"] is None,
            r["frequencyRank"] or 10**9,
            # prefer non-"pinkeln" style if same lemma: longer meaning? keep first after sort
        )

    rows.sort(key=score)
    dedup: dict[str, dict] = {}
    for r in rows:
        key = f"{r['lemma']}|{r['aspect']}"
        if key not in dedup:
            dedup[key] = r
        else:
            stats["dedup"] += 1
    out = list(dedup.values())
    out.sort(key=lambda r: (r["frequencyRank"] is None, r["frequencyRank"] or 10**9, r["lemma"]))
    stats["unique"] = len(out)
    return out, stats


def main() -> None:
    for required in (OR / "nouns.csv", OR / "adjectives.csv", OR / "verbs.csv"):
        if not required.exists():
            raise SystemExit(
                f"Missing {required}. Download OpenRussian CSVs into data/openrussian/ first."
            )

    OUT.mkdir(parents=True, exist_ok=True)
    freq = load_frequency()
    nouns, nstats = import_nouns(freq)
    adjs, astats = import_adjectives(freq)
    verbs, vstats = import_verbs(freq)

    # Drop noun entries that are also adjectives (русский, греческий, …).
    # OpenRussian lists substantivized adjectives as nouns; keep them only as adjectives.
    adj_lemmas = {a["lemma"] for a in adjs}
    before = len(nouns)
    nouns = [n for n in nouns if n["lemma"] not in adj_lemmas]
    nstats["skip_also_adjective"] = before - len(nouns)
    nstats["unique"] = len(nouns)

    (OUT / "nouns.json").write_text(
        json.dumps(nouns, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    (OUT / "adjectives.json").write_text(
        json.dumps(adjs, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    (OUT / "verbs.json").write_text(
        json.dumps(verbs, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )

    report = {
        "source": "openrussian + frequency-10k",
        "license": "OpenRussian CC BY-SA 4.0 — attribute OpenRussian.org",
        "note": "Imports all complete paradigms. frequencyRank from 10k list when available (optional UI filter).",
        "counts": {
            "nouns": len(nouns),
            "adjectives": len(adjs),
            "verbs": len(verbs),
        },
        "stats": {
            "nouns": dict(nstats),
            "adjectives": dict(astats),
            "verbs": dict(vstats),
        },
        "referenceChecks": {
            "книга_pl_gen": next((n["forms"]["genitive"]["plural"] for n in nouns if n["lemma"] == "книга"), None),
            "окно_pl_gen": next((n["forms"]["genitive"]["plural"] for n in nouns if n["lemma"] == "окно"), None),
            "друг_pl_gen": next((n["forms"]["genitive"]["plural"] for n in nouns if n["lemma"] == "друг"), None),
            "ребёнок_pl_gen": next((n["forms"]["genitive"]["plural"] for n in nouns if n["lemma"] == "ребёнок"), None),
            "писать_sg2": next((v["presfut"]["sg2"] for v in verbs if v["lemma"] == "писать" and v.get("presfut")), None),
            "идти_past_m": next((v["past"]["masculine"] for v in verbs if v["lemma"] == "идти" and v.get("past")), None),
            "учиться_sg1": next((v["presfut"]["sg1"] for v in verbs if v["lemma"] == "учиться" and v.get("presfut")), None),
        },
    }
    (OUT / "report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print(json.dumps(report["counts"], ensure_ascii=False))
    print("referenceChecks:", json.dumps(report["referenceChecks"], ensure_ascii=False))
    print(f"Wrote JSON to {OUT}")


if __name__ == "__main__":
    main()
