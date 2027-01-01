#!/usr/bin/env python3
"""The app's word list (handout-ios Handout/common.txt) as one short string: each word, then its job as a capital letter.
   python3 tools/handout-test/make_words.py common.txt
DO NOT run this again once links are in use: links hold places in this list. A new list needs a new link version (link.js)."""
import os, sys
job = {"n": "N", "v": "V", "a": "A", "-": "X", "?": "Q"}
rows = [l.split(" ") for l in open(sys.argv[1], encoding="utf-8").read().split("\n") if l]
s = "".join(w + job[j] for w, j in rows)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "handout", "words.js")
with open(out, "w") as f:
    f.write("// 12,000 words, most common in children's books first, each followed by its usual job: N noun, V verb, A adjective, X other, Q unsure.\n"
            "// The same list as the Handout app. FROZEN: every shared link holds places in this list, so changing it breaks old links (see link.js).\n"
            '(function (root) {\n  "use strict";\n  var WORDS = "' + s + '";\n'
            '  if (typeof module !== "undefined" && module.exports) module.exports = WORDS; else root.HANDOUT_WORDS = WORDS;\n'
            '})(typeof window !== "undefined" ? window : this);\n')
print(os.path.getsize(out), "bytes,", len(rows), "words")
