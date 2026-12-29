"""Run from repository root with Python and jsonschema."""
import json
from pathlib import Path
from jsonschema import Draft7Validator

def read(name):
    return json.loads(Path(name).read_text(encoding="utf-8"))

schema = read("prayers/schema.json")
validator = Draft7Validator(schema)
shared = read("prayers/traditional/prayers.json")
used = set()
sections = readings = 0
for mode in ("traditional","contemporary","lite","joseph"):
    files = sorted(Path("prayers",mode).glob("day-*.json"))
    assert len(files)==33
    for n,file in enumerate(files,1):
        day=read(file)
        validator.validate(day)
        assert day["day"]==n and file.stem==f"day-{n:02}"
        ids=[s["id"] for s in day["sections"]]
        assert len(set(ids))==len(ids)
        sections+=len(ids)
        readings+=sum(s["type"]=="scripture" for s in day["sections"])
        if mode=="traditional":
            assert day["phase"]==("preparation" if n<13 else f"week{1+(n-13)//7}")
            assert day["dailyPrayers"]
        used.update(day.get("dailyPrayers",[]))
assert used==shared.keys()
for key,value in shared.items():
    validator.validate(dict(day=1,title=key,theme=key,catchupSummary=key,sections=[dict(value,id=key)]))
print(f"132 days, {sections} sections, {readings} Scripture passages, {len(shared)} shared prayers")
