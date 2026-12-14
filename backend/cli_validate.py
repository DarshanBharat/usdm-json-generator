#!/usr/bin/env python3
"""
Standalone CLI to validate one or more USDM v4.0.0 JSON files using official
CDISC usdm4 (Pydantic) and CDISC CORE CLI (if installed).

Usage:
    python3 cli_validate.py path/to/study.json
    python3 cli_validate.py path/to/folder_of_jsons/
"""

import glob
import json
import os
import sys
from server import run_usdm4_validation, run_cdisc_core_cli


def validate_file(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        payload = json.load(f)

    u = run_usdm4_validation(payload)
    c = run_cdisc_core_cli(payload)

    u_tag = "PASS" if u["valid"] else ("SKIP" if u["valid"] is None else "FAIL")
    c_tag = "PASS" if c["valid"] else ("SKIP" if c["valid"] is None else "FAIL")
    print(f"[{u_tag}:usdm4 | {c_tag}:CORE] {filepath}")

    if u["valid"] is False:
        for e in u["errors"][:10]:
            print(f"   usdm4 ERROR {e['loc']}: {e['msg']}")
    if c["valid"] is False:
        for iss in c["issues"][:10]:
            print(f"   CORE ISSUE {iss.get('core_id', '')}: {iss.get('message', iss)}")

    return (u["valid"] is not False) and (c["valid"] is not False)


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 cli_validate.py <file.json | directory>")
        sys.exit(2)

    target = sys.argv[1]
    files = sorted(glob.glob(os.path.join(target, "*.json"))) if os.path.isdir(target) else [target]
    if not files:
        print(f"No JSON files found at {target}")
        sys.exit(1)

    all_ok = True
    for fp in files:
        if not validate_file(fp):
            all_ok = False

    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
