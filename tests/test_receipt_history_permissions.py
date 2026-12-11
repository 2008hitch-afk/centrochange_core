import importlib.util
import json
from pathlib import Path
import sys
import types
import unittest
from unittest.mock import patch

SOURCE = Path(__file__).resolve().parents[1] / 'app/centrochange_core/centrochange_core/finance/operational_receipts.py'

class Row(dict):
    __getattr__ = dict.__getitem__

class ReceiptHistoryPermissions(unittest.TestCase):
    def setUp(self):
        frappe = types.ModuleType('frappe')
        frappe.whitelist = lambda **kwargs: lambda f: f
        frappe.PermissionError = PermissionError
        frappe.throw = lambda message, exc=Exception: (_ for _ in ()).throw(exc(message))
        frappe.db = types.SimpleNamespace(get_value=lambda doctype, name, fields, as_dict=False: Row(
            patient='P', cc_center='C', appointment_date='2026-01-01', appointment_time='09:00',
            practitioner='D', practitioner_name='D', cc_closure_state='Closed', cc_service_label='Service'))
        frappe.has_permission = lambda doctype, permission, name: name == 'allowed'
        guards = types.ModuleType('centrochange_core.finance.guards')
        guards.patient_context = lambda *a, **k: None
        guards.require_synthetic = lambda: None
        audit = types.ModuleType('centrochange_core.security.audit')
        audit.atomic = lambda f: f
        audit.append = audit.internal_write = audit.serialize = lambda *a, **k: None
        security = types.ModuleType('centrochange_core.security.guards')
        security.current_rows = lambda *a, **k: []
        lifecycle = types.ModuleType('centrochange_core.security.lifecycle')
        lifecycle.lock = lambda: None
        modules = {'frappe': frappe, 'centrochange_core.finance.guards': guards,
                   'centrochange_core.security.audit': audit, 'centrochange_core.security.guards': security,
                   'centrochange_core.security.lifecycle': lifecycle}
        with patch.dict(sys.modules, modules):
            spec = importlib.util.spec_from_file_location('receipt_history_under_test', SOURCE)
            self.module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(self.module)
        self.module._rows = lambda *args: [Row(name='R', reason='sensitive', allocations=json.dumps([
            {'appointment': 'allowed', 'cents': 100}, {'appointment': 'denied', 'cents': 200}]))]

    def test_receipt_with_inaccessible_allocation_is_not_disclosed(self):
        self.assertEqual(self.module.history('P', 'C'), [])

    def test_receipt_with_only_accessible_allocations_remains_visible(self):
        self.module._rows = lambda *args: [Row(name='R', reason='ok', allocations=json.dumps([
            {'appointment': 'allowed', 'cents': 100}]))]
        result = self.module.history('P', 'C')
        self.assertEqual(result[0]['allocations'][0]['session']['name'], 'allowed')
        self.assertFalse(result[0]['reversed'])

    def test_center_records_hides_amount_if_any_session_is_inaccessible(self):
        self.module.current_rows = lambda *a, **k: [Row(name='R', patient='P', receipt_date='2026-01-01',
            mode_of_payment='Cash', creation='2026-01-01', allocations=json.dumps([
                {'appointment': 'allowed', 'cents': 100}, {'appointment': 'denied', 'cents': 200}]))]
        guards = types.ModuleType('centrochange_core.finance.guards')
        guards.require_finance = lambda *a, **k: None
        with patch.dict(sys.modules, {'centrochange_core.finance.guards': guards}):
            self.assertEqual(self.module.center_records('C'), [])

if __name__ == '__main__':
    unittest.main()
