#!/usr/bin/env python3
"""Join the app's own answers (ref.json, written by the app's Page.swift and Picker.swift) with its page texts into pages.json.
   python3 tools/handout-test/make_ref.py ref.json truth.json"""
import json, os, sys
ref, truth = (json.load(open(p)) for p in sys.argv[1:3])
by = {t["n"]: t for t in truth}
for p in ref:
    p["name"], p["text"] = by[p["n"]]["name"], by[p["n"]]["text"]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "pages.json")
json.dump(ref, open(out, "w"), ensure_ascii=False, indent=0, sort_keys=True)
print(out, len(ref), "pages", os.path.getsize(out), "bytes")
