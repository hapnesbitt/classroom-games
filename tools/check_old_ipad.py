#!/usr/bin/env python3
"""Check that every game still runs on an old iPad (iOS 12 / Safari 12, e.g. a first-generation iPad Air).

Run before committing:  python3 tools/check_old_ipad.py      (needs Node; fetches the acorn parser once with npx)

1. Every script, and every inline <script> in a page, must parse as ES2019. That is the newest JavaScript Safari 12 reads:
   no ?. or ?? (a single one stops the whole file on the iPad), no class fields, no #private, no 1n, no ??= / ||=.
   (ES2019 rather than ES2018 because Safari 12 does have the one ES2019 syntax, `catch {` with no binding.)
2. Scripts must not use browser features Safari 12 lacks (list below). Some are filled in by compat.js, which every page
   with scripts must load before its own scripts:  <script src="../compat.js"></script>
3. CSS that Safari 12 ignores is listed as a warning: give it a fallback (see the @supports not (aspect-ratio: 1) blocks).

A line can opt out of check 2 with the comment  old-ipad-ok  when the feature is guarded (e.g. inside try or an if).
"""
import os
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ACORN = "acorn@8.14.0"
SKIP = {"sw.js"}  # generated, runs in the service worker: parsed, but not searched for page features

# Features missing from Safari 12 that compat.js does NOT fill in.  (pattern, what to do instead)
BANNED = [
    (r"\.replaceAll\(", "String.replaceAll is Safari 13.1+: use .split(x).join(y) or a /g regex"),
    (r"\.at\(", ".at() is Safari 15.4+: use a[a.length - 1]"),
    (r"\bstructuredClone\b", "structuredClone is Safari 15.4+: use JSON.parse(JSON.stringify(x))"),
    (r"\bglobalThis\b", "globalThis is Safari 12.1+: use window or self"),
    (r"\bPromise\.(allSettled|any)\b", "Promise.allSettled / any are Safari 13+"),
    (r"\.(toSorted|toReversed|toSpliced|findLast|findLastIndex)\(", "ES2023 array methods are Safari 15.4+/16+"),
    (r"\bObject\.hasOwn\b", "Object.hasOwn is Safari 15.4+: use Object.prototype.hasOwnProperty.call"),
    (r"\.matchAll\(", "String.matchAll is Safari 13+"),
    (r"\bqueueMicrotask\b", "queueMicrotask is Safari 12.1+: use Promise.resolve().then(fn)"),
    (r"\b(ResizeObserver|IntersectionObserver|AbortController|BroadcastChannel|requestIdleCallback)\b",
     "not in Safari 12 (guard it and mark old-ipad-ok, or avoid)"),
    (r"\bcrypto\.randomUUID\b", "crypto.randomUUID is Safari 15.4+"),
    (r"\bIntl\.(ListFormat|RelativeTimeFormat|Segmenter|DisplayNames)\b", "not in Safari 12"),
    (r"\(\?<[=!]", "regex lookbehind is Safari 16.4+: the whole script fails to load"),
    (r"matchMedia\([^)]*\)\.addEventListener", "MediaQueryList.addEventListener is Safari 14+: use addListener"),
    (r"navigator\.clipboard", "navigator.clipboard is Safari 13.1+: wrap in try and mark old-ipad-ok"),
    (r"\b(CompressionStream|DecompressionStream)\b", "Safari 16.4+: check typeof first and mark old-ipad-ok"),
]
# Filled in by compat.js: allowed only on pages that load compat.js first.
NEEDS_COMPAT_NOTE = r"\breplaceChildren\b|\bObject\.fromEntries\b|\bpointer(down|move|up|cancel)\b|\bshowModal\b|\bsetPointerCapture\b"

CSS_WARN = [
    (r"aspect-ratio", "aspect-ratio (Safari 15): give a height fallback"),
    (r"clamp\(", "clamp() (Safari 13.1): give a plain value fallback"),
    (r"(^|[;{\s])inset\s*:", "inset (Safari 14.1): use top/right/bottom/left"),
    (r"\b[dsl]vh\b", "dvh/svh/lvh (Safari 15.4): use vh"),
    (r"color-mix\(|@container|@layer", "not in Safari 12"),
]
# These kill the whole rule (every selector in it) on Safari 12, so they are errors, not warnings.
CSS_BANNED = [(r":(is|where|has|focus-visible|not\([^)]*,)", "a selector Safari 12 does not know drops every selector in its rule: give it a rule of its own")]


def tracked(*globs):
    out = subprocess.run(["git", "ls-files", "--cached", "--others", "--exclude-standard", *globs], cwd=ROOT,
                         capture_output=True, text=True, check=True).stdout.split()
    return sorted(f for f in out if not f.startswith(("tools/", ".")) and os.path.isfile(os.path.join(ROOT, f)))


def strip_comments(line):
    return re.sub(r"//.*$", "", line) if "://" not in line else line


def parse(path, module):
    cmd = ["npx", "--yes", ACORN, "--ecma2019", "--silent"] + (["--module"] if module else []) + [path]
    r = subprocess.run(cmd, capture_output=True, text=True)
    return None if r.returncode == 0 else (r.stderr or r.stdout).strip().splitlines()[-1]


def main():
    errors, warnings = [], []
    js = tracked("*.js")
    pages = tracked("*.html")
    modules = set()
    jobs = []  # (label, path, module, line offset)
    tmp = tempfile.mkdtemp()

    for page in pages:
        html = open(os.path.join(ROOT, page), encoding="utf-8").read()
        tags = list(re.finditer(r"<script\b([^>]*)>(.*?)</script>", html, re.S))
        srcs = [re.search(r'src="([^"]+)"', t.group(1)) for t in tags]
        for t, s in zip(tags, srcs):
            if s and "module" in t.group(1):
                modules.add(os.path.normpath(os.path.join(os.path.dirname(page), s.group(1))))
            if not s and t.group(2).strip():
                p = os.path.join(tmp, page.replace("/", "__") + f".{len(jobs)}.js")
                open(p, "w", encoding="utf-8").write(t.group(2))
                jobs.append((page + " (inline script)", p, "module" in t.group(1), html[: t.start(2)].count("\n")))
        if tags:
            first = srcs[0].group(1) if srcs[0] else "(inline)"
            if not first.endswith("compat.js"):
                errors.append(f"{page}: load compat.js before any other script (first script is {first})")

    # ES modules import each other: anything with import/export at the top level is a module.
    for f in js:
        src = open(os.path.join(ROOT, f), encoding="utf-8").read()
        if re.search(r"^(import|export)\s", src, re.M):
            modules.add(f)
        jobs.append((f, os.path.join(ROOT, f), f in modules, 0))

    parse(jobs[0][1], jobs[0][2])  # fetch acorn once before running in parallel
    with ThreadPoolExecutor(8) as ex:
        results = list(ex.map(lambda j: (j, parse(j[1], j[2])), jobs))
    for (label, _, _, off), err in results:
        if err:
            m = re.search(r"\([^()]* (\d+):(\d+)\)", err)
            if m and off:
                err = err.replace(m.group(0), f"(page line {int(m.group(1)) + off}:{m.group(2)})")
            errors.append(f"{label}: does not parse as ES2019 (Safari 12): {err}")

    script_texts = [(f, open(os.path.join(ROOT, f), encoding="utf-8").read()) for f in js if f not in SKIP]
    script_texts += [(label, open(p, encoding="utf-8").read()) for label, p, _, _ in jobs if label.endswith("(inline script)")]
    for name, src in script_texts:
        for n, line in enumerate(src.splitlines(), 1):
            if "old-ipad-ok" in line:
                continue
            code = strip_comments(line)
            for pat, why in BANNED:
                if re.search(pat, code):
                    errors.append(f"{name}:{n}: {why}")

    for f in tracked("*.css", "*.html"):
        text = open(os.path.join(ROOT, f), encoding="utf-8").read()
        if f.endswith(".html"):
            text = "\n".join(m.group(1) for m in re.finditer(r"<style[^>]*>(.*?)</style>", text, re.S))
        has_fallback = "@supports not" in text
        for n, line in enumerate(text.splitlines(), 1):
            for pat, why in CSS_BANNED:
                for m in re.finditer(r"[^{}]*\{", line):
                    sels = [x for x in m.group(0).rstrip("{").split(",") if x.strip()]
                    unknown = [x for x in sels if re.search(pat, x)]
                    if unknown and len(unknown) < len(sels):  # alone it is only skipped; in a list it takes the others with it
                        errors.append(f"{f}:{n}: {why} ({','.join(sels).strip()})")
            if not has_fallback and "old-ipad-ok" not in line:
                for pat, why in CSS_WARN:
                    if re.search(pat, line):
                        warnings.append(f"{f}:{n}: {why}")

    for w in warnings:
        print("warning:", w)
    for e in errors:
        print("ERROR:", e)
    print(f"Checked {len(jobs)} scripts and {len(pages)} pages for Safari 12 (iOS 12): "
          + ("OK" if not errors else f"{len(errors)} problem(s)"))
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
