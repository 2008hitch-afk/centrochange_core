"""Finance dashboard contracts against posted synthetic GL and line sources."""
from datetime import timedelta
from decimal import Decimal
import frappe
from centrochange_core.finance import economics, patient_billing
from centrochange_core.finance.patient_billing_acceptance import _guard, _prepare, _session, _native_totals


def run():
    _guard()
    frappe.db.savepoint('cc215_management_projection')
    original_clock = frappe.flags.get('cc_test_clock')
    try:
        venue, pro, patients, services, mode, start = _prepare()
        day = frappe.utils.getdate()
        prior = economics.dashboard('*', day, day)
        sessions = [_session(patients[0],pro,venue,services[rate],start+timedelta(weeks=60+i),'dashboard-'+str(i))
                    for i,rate in enumerate((44,39,44,39))]
        result = patient_billing.process(patients[0], venue, 'payment_and_invoice', sessions,
            'cc215-dashboard-166','Prova di quadratura', posting_date=day, mode_of_payment=mode)
        assert _native_totals(result['invoice'])==166
        after=economics.dashboard('*',day,day)
        for key in ('revenue','collected'):
            assert after['totals'][key]-prior['totals'][key]==Decimal('166.00'), key
        facts = after['documents']
        for measure, refs in (('revenue',[result['invoice']]),('collected',result['payments'])):
            assert sum(r['amount'] for r in facts if r['measure']==measure and r['name'] in refs)==166
            assert sum(r['amount'] for r in economics.dashboard(venue,day,day,practitioner=pro)['documents']
                       if r['measure']==measure and r['name'] in refs)==166
        assert after['totals']['receivables']==prior['totals']['receivables']
        assert after['totals']['operating_due']==prior['totals']['operating_due']
        return {'result':'PASS','native_revenue':166,'native_cash':166,'open_after':0}
    finally:
        frappe.flags.cc_test_clock=original_clock
        frappe.db.rollback(save_point='cc215_management_projection')
