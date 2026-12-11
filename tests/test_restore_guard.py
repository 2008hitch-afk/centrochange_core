import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch

SOURCE = Path(__file__).resolve().parents[1] / 'infra/verify_isolated_restore.py'
spec = importlib.util.spec_from_file_location('restore_guard_under_test', SOURCE)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class RestoreGuardTests(unittest.TestCase):
    def test_legacy_restore_fails_before_any_cleanup(self):
        with patch.object(module, 'cleanup', side_effect=AssertionError('unsafe cleanup called')):
            with self.assertRaisesRegex(RuntimeError, 'unsafe'):
                module.verify_isolated_restore(__file__, __file__, __file__)

if __name__ == '__main__':
    unittest.main()
