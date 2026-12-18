#!/usr/bin/env python
"""Normalize headings across all skills:
## When to Activate  ->  ## When to Use

NOTE: This is a ONE-OFF migration codemod. It is NOT part of CI and it
rewrites files in place. After running it, refresh hashes and the packaged
asset copy so the manifest/validator stay green:

    python scripts/build-manifest.py
    python scripts/sync-assets.py
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILLS_DIR = ROOT / ".agent" / "skills"

REPLACEMENTS = {
    "## When to Activate": "## When to Use",
}


def fix_file(path):
    content = open(path, encoding="utf-8").read()
    original = content
    for old, new in REPLACEMENTS.items():
        content = content.replace(old, new)
    if content != original:
        open(path, "w", encoding="utf-8", newline="\n").write(content)
        return True
    return False


def main():
    fixed = []
    not_fixed = []
    for f in sorted(SKILLS_DIR.rglob("SKILL.md")):
        if fix_file(f):
            fixed.append(f.parent.name)
        else:
            not_fixed.append(f.parent.name)

    if fixed:
        print(f"Fixed {len(fixed)} files:")
        for s in fixed:
            print(f"  {s}")
        if not_fixed:
            print(f"\nUnchanged ({len(not_fixed)} files): headings already canonical")
    else:
        print(f"Fixed 0 files: all headings already canonical ({len(not_fixed)} files)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
