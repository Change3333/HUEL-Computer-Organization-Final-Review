"""Build the website and the self-contained release file using Python's standard library."""
from pathlib import Path
from collections import Counter
import argparse
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
SITE = ROOT / "docs" / "index.html"
OFFLINE = ROOT / "dist" / "HUEL-CO-Review.html"
JS = ("core", "labs", "modes", "booklab", "goals", "terms", "quiz", "review", "app")


def read(path):
    return path.read_text(encoding="utf-8-sig").replace("\r\n", "\n")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def validate(data):
    lessons = {lesson["id"]: lesson for lesson in data["lessons"]}
    bank = data["bank"]
    require(len(lessons) == len(data["lessons"]) == 40, "40 unique lessons required")
    require(len(data["chapters"]) == 9 and len(data["dates"]) == 15, "Check chapter/day lists")
    require(len({q["stem"] for q in bank.values()}) == len(bank) == 312, "Duplicate or missing question")
    counts = Counter(k[0] for k in bank)
    require(counts == dict(P=40, C=40, F=40, T=25, S=30, J=40, A=40, B=33, Z=24), "Unexpected question counts")
    for key, q in bank.items():
        require(re.fullmatch(r"[A-Z]\d{2}", key), key)
        require(q["lesson"] in lessons and q["ch"] in range(1, 10), key)
        require(q["day"] in range(1, 13) and q["why"].strip(), key)
        require(q["kind"] in ("j", "s", "fill"), key)
        if q["kind"] == "fill":
            require(str(q["a"]).strip() and q["a"] != "?", key)
        else:
            options = q["opts"]
            choices = ("AB",) if q["kind"] == "j" else ("AB", "ABC", "ABCD")
            require("".join(options) in choices, key)
            require(q["a"] in options and len(set(options.values())) == len(options), key)
    for lesson in lessons.values():
        keys = [lesson[name] for name in ("question", "predict", "fill")] + lesson["keys"]
        require(all(k in bank and bank[k]["lesson"] == lesson["id"] for k in keys), lesson["id"])
    require(len(data["models"]) == len({v[0] for v in data["models"]}) == 47, "Check example index")
    for v in data["models"]:
        require(v[1] in lessons and v[8].split("/")[0] in lessons, v[0])
    for section in ("bridges", "check"):
        require(all(v[0] in lessons for v in data[section]), section)
    require(len(data["days"]) == 12, "Schedule length")
    for i, day in enumerate(data["days"], 1):
        require(sum(s[0] for s in day["steps"]) == 180, f"Day {i} does not sum to 180 minutes")
        require(all(k in bank for k in data["pick"][str(i)]), f"Day {i} questions")
    require(len(data["scopeNotes"]) == 9 and data["scopeRev"] == "2026-12-23", "Check course boundaries")
    allowed = ["例 " + str(ch) + "." + str(i)
               for ch, ids in [(1, range(1, 4)), (2, range(1, 12)), (3, [*range(1, 12), 14, 15, 16]),
                               (4, range(1, 7)), (5, range(1, 5)), (6, [1]), (8, range(1, 5)), (9, range(1, 4))]
               for i in ids] + ["图 7.4"]
    require({m[0] for m in data["models"]} == set(allowed), "Review example scope")
    for day, keys in data["pick"].items():
        require(all(bank[k]["day"] == int(day) for k in keys), "Wrong day for a review item")
    for paper in data["mock"]:
        require(sum(int(item[0]) for item in paper) == 100, "Practice paper total")
    require(all(unit["keys"] for unit in lessons.values()), "Lesson with no applied exercise")
    for k, q in bank.items():
        unit = lessons[q["lesson"]]
        require((unit["day"], unit["ch"]) == (q["day"], q["ch"]), "Bad reference " + k)
    first = [k for k in bank if k[0] in "SJ"]
    second = data["mix"]
    require(not set(first).intersection(second), "Exam overlap")
    require({bank[k]["ch"] for k in second} == set(range(1, 10)), "Incomplete chapter coverage")
    for keys in (first, second):
        require(len(set(keys)) == len(keys) == 70, "Check paper length")
        require([bank[k]["kind"] for k in keys] == ["s"] * 30 + ["j"] * 40, "Check paper order")

    cards = data["guide"]
    ids = {c["code"] for c in cards}
    require(len(ids) == len(cards) == 44, "Classroom review card count")
    priorities = set()
    for c in cards:
        key = c["code"]
        require(re.fullmatch(r"[1-9]\d", key) and int(key[0]) == c["ch"], key)
        require(lessons[c["lesson"]]["ch"] == c["ch"], key)
        require(re.fullmatch(r"\d+(-\d+)?", c["pg"]) and c["steps"] and c["question"], key)
        require(len(set(c["opts"])) == 3 and c["ans"] in range(3) and c["reason"], key)
        if "table" in c:
            require(len({len(row) for row in c["table"]}) == 1, key)
        priorities.update("例 " + num for num in c.get("models", []))
    require(len(priorities) == 15 and priorities <= set(allowed), "Priority examples")
    require(len(data["sprint"]) == 7, "Sprint length")
    for keys in ([k for day in data["days"] for k in day["gids"]],
                 [k for row in data["sprint"] for k in row[2]]):
        require(len(keys) == len(ids) and set(keys) == ids, "Check daily coverage")
    require(len(data["reviewSteps"]) == 3 and len(data["cues"]) == 15, "Final review days")
    for day in data["reviewSteps"]:
        require(len(day) == 4 and sum(row[0] for row in day) == 180, "Review day minutes")
    require(set(data["finals"]) == {"A", "B"}, "Check mock exams")
    seen_stems = set()
    for tag, paper in data["finals"].items():
        require(len(paper["obj"]) == 20 and len(paper["free"]) == 10, tag)
        for j, item in enumerate(paper["obj"]):
            count = 4 if j < 10 else 2
            require(len(set(item["opts"])) == count and item["ans"] in range(count), item["stem"])
            require(item["g"] in ids and item["why"], tag)
        for j, item in enumerate(paper["free"]):
            target = 5 if j < 8 else 10
            require(item["points"] == target == sum(row[0] for row in item["rub"]), tag)
            require(item["tags"] and set(item["tags"]) <= ids, tag)
        for item in paper["obj"] + paper["free"]:
            require(item["stem"] not in seen_stems, item["stem"])
            seen_stems.add(item["stem"])


def render():
    data = json.loads(read(SRC / "data.json"))
    validate(data)
    template = read(SRC / "index.html")
    scripts = "\n".join(read(SRC / f"{name}.js") for name in JS)
    license_text = read(ROOT / "LICENSE")
    require("</script" not in (scripts + license_text).lower(), "Unexpected closing tag")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    for name, value in (("STYLE", read(SRC / "styles.css")), ("LICENSE", license_text),
                        ("CODE", scripts), ("DATA", payload)):
        token = "/*" + name + "*/"
        require(template.count(token) == 1, "Missing or duplicate " + token)
        template = template.replace(token, value)
    require(not re.search(r"""<(script|link|img|iframe)\b[^>]*?(src|href)\s*=\s*['"]https?://""", template, re.I),
            "Offline release must not depend on external resources")
    require(not re.search(r"file:/{2,}|[A-Za-z]:[/\\](Users|download)", template, re.I),
            "Remove local paths before publishing")
    return template.encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if docs/index.html is out of date")
    args = parser.parse_args()
    page = render()
    if args.check:
        require(SITE.is_file() and SITE.read_bytes() == page, "Run python build.py to update docs/index.html")
    else:
        for path in (SITE, OFFLINE):
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(page)
    print("9 chapters, 40 lessons, 46 examples + 1 diagram, 312 exercises, 44 cards, 2 full practice exams")
    print("SHA256", hashlib.sha256(page).hexdigest())


if __name__ == "__main__":
    main()
