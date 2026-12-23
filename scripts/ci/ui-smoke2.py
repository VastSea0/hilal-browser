#!/usr/bin/env python3
"""Tests a packaged browser with real mouse and keyboard input.

    python3 scripts/ci/ui-smoke2.py --binary path/to/firefox [--only workspaces]

Works on Linux, macOS and Windows and needs only Python.
"""

import argparse
import json
import unittest
from pathlib import Path

from smoke.browser import Browser
from smoke.case import BrowserTest
from smoke.site import Site


class Result(unittest.TextTestResult):
    def addFailure(self, test, error):
        self.take_screenshot(test)
        super().addFailure(test, error)

    def addError(self, test, error):
        self.take_screenshot(test)
        super().addError(test, error)

    def addSubTest(self, test, subtest, error):
        if error:
            self.take_screenshot(test)
        super().addSubTest(test, subtest, error)

    def take_screenshot(self, test):
        try:
            BrowserTest.browser.screenshot(f"failed-{test.id().rpartition('.')[2]}")
        except Exception as error:
            print(f"No screenshot: {error}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--binary", required=True)
    parser.add_argument("--out", type=Path, default="ui-smoke", help="folder for screenshots and logs")
    parser.add_argument("--only", action="append", help="run the tests whose names contain this")
    parser.add_argument("--pref", action="append", default=[], metavar="NAME=JSON")
    args = parser.parse_args()

    args.out.mkdir(parents=True, exist_ok=True)
    prefs = {name: json.loads(value) for name, value in (pref.split("=", 1) for pref in args.pref)}
    BrowserTest.site = Site()
    BrowserTest.browser = Browser(args.binary, args.out, prefs)
    try:
        BrowserTest.browser.start()
        loader = unittest.TestLoader()
        loader.testNamePatterns = args.only and [f"*{pattern}*" for pattern in args.only]
        tests = loader.discover(str(Path(__file__).parent / "smoke"), top_level_dir=str(Path(__file__).parent))
        result = unittest.TextTestRunner(resultclass=Result, verbosity=2, durations=5).run(tests)
    finally:
        BrowserTest.browser.kill()
    raise SystemExit(not result.wasSuccessful())


if __name__ == "__main__":
    main()
