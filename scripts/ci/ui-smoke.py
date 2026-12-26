#!/usr/bin/env python3
"""Tests a packaged browser with real mouse and keyboard input.

    python3 scripts/ci/ui-smoke.py --binary path/to/firefox [--only workspaces]

Works on Linux, macOS and Windows and needs only Python.
"""

import argparse
import json
import os
import re
import unittest
from pathlib import Path

from smoke.browser import Browser
from smoke.case import SmokeTest
from smoke.site import Site


class Result(unittest.TextTestResult):
    def addFailure(self, test, error):
        self.report(test, error)
        super().addFailure(test, error)

    def addError(self, test, error):
        self.report(test, error)
        super().addError(test, error)

    def addSubTest(self, test, subtest, error):
        if error:
            self.report(subtest, error)
        super().addSubTest(test, subtest, error)

    def report(self, test, error):
        name = str(test)
        if "GITHUB_ACTIONS" in os.environ:
            message = f"{error[1]}".strip().replace("%", "%25").replace("\n", "%0A")
            print(f"\n::error title={name}::{message}", flush=True)
        try:
            file = re.sub(r"\W+", "-", test.id().split(".", 3)[-1]).strip("-")
            (getattr(test, "test_case", test)).browser.screenshot(f"failed-{file}")
        except Exception as problem:
            print(f"No screenshot: {problem}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--binary", required=True)
    parser.add_argument("--out", type=Path, default="ui-smoke", help="folder for screenshots and logs")
    parser.add_argument("--only", action="append", help="run the tests whose names contain this")
    parser.add_argument("--pref", action="append", default=[], metavar="NAME=JSON")
    parser.add_argument("--disk-image", help="the disk image that this copy came in")
    parser.add_argument("--package-manager", action="store_true", help="a package manager updates this copy")
    parser.add_argument("--needs-safe-browsing-key", action="store_true", help="fail when the build has no key")
    args = parser.parse_args()

    args.out.mkdir(parents=True, exist_ok=True)
    options = {name: json.loads(value) for name, value in (pref.split("=", 1) for pref in args.pref)}
    SmokeTest.disk_image = args.disk_image
    SmokeTest.package_manager = args.package_manager
    SmokeTest.needs_safe_browsing_key = args.needs_safe_browsing_key
    SmokeTest.site = Site()
    SmokeTest.browser = Browser(args.binary, args.out, options)
    try:
        SmokeTest.browser.start()
        loader = unittest.TestLoader()
        loader.testNamePatterns = args.only and [f"*{pattern}*" for pattern in args.only]
        here = str(Path(__file__).parent)
        tests = loader.discover(f"{here}/smoke", top_level_dir=here)
        result = unittest.TextTestRunner(resultclass=Result, verbosity=2, durations=5).run(tests)
    finally:
        SmokeTest.browser.kill()
    raise SystemExit(not result.wasSuccessful())


if __name__ == "__main__":
    main()
