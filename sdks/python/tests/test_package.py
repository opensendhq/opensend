from __future__ import annotations

import ast
import inspect
import tomllib
import unittest
from functools import cached_property
from pathlib import Path

import opensend
from opensend import OpenSend, types
from opensend._client import Resource

ROOT = Path(__file__).resolve().parent.parent
LOWEST = (3, 11)


class Package(unittest.TestCase):
    def test_every_file_is_python_of_the_lowest_version_it_names(self) -> None:
        manifest = tomllib.loads((ROOT / "pyproject.toml").read_text())
        self.assertEqual(manifest["project"]["requires-python"], f">={LOWEST[0]}.{LOWEST[1]}")
        files = sorted((ROOT / "src").rglob("*.py")) + sorted((ROOT / "tests").rglob("*.py"))
        self.assertGreater(len(files), 8)
        for file in files:
            ast.parse(file.read_text(), filename=str(file), feature_version=LOWEST)

    def test_carries_the_version_of_its_manifest(self) -> None:
        manifest = tomllib.loads((ROOT / "pyproject.toml").read_text())
        self.assertEqual(opensend.__version__, manifest["project"]["version"])

    def test_exports_what_it_names(self) -> None:
        for name in opensend.__all__:
            self.assertTrue(hasattr(opensend, name), name)

    def test_every_resource_is_an_attribute_and_every_call_is_documented(self) -> None:
        client = OpenSend("os_test_key", base_url="https://mail.example.com")
        resources = [
            name
            for name, value in inspect.getmembers(OpenSend)
            if isinstance(value, cached_property)
        ]
        self.assertGreater(len(resources), 20)
        calls = 0
        for name in resources:
            resource = getattr(client, name)
            self.assertIsInstance(resource, Resource)
            self.assertIs(resource, getattr(client, name))
            for call, method in inspect.getmembers(type(resource), inspect.isfunction):
                if call.startswith("_"):
                    continue
                calls += 1
                self.assertIn("Calls `", inspect.getdoc(method) or "", f"{name}.{call}")
        self.assertGreater(calls, 100)

    def test_the_types_load_at_run_time(self) -> None:
        self.assertEqual(types.EmailsSendInput.__required_keys__, frozenset({"to"}))
        self.assertIn("from", types.EmailsSendInput.__optional_keys__)


if __name__ == "__main__":
    unittest.main()
