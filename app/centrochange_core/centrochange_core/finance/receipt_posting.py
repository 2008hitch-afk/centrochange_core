"""One native Payment Entry per operational receipt; allocate its existing credit to invoices."""
from collections import defaultdict
import json

import frappe
from centrochange_core.finance.guards import require_synthetic
from centrochange_core.finance.native_adapter import payment_mode_account
from centrochange_core.security.audit import append, internal_write
from centrochange_core.security.guards import current_rows


def _net_receipts(patient, center):
    rows = current_rows('CC Operational Receipt', {'patient': patient, 'center': center},
                        fields=['name', 'allocations'])
    allocations = {r.name: json.loads(r.allocations) for r in rows}
    reversed_names = {a['reversal_of'] for entries in allocations.values() for a in entries if a.get('reversal_of')}
    return {key: entries for key, entries in allocations.items() if key not in reversed_names and
            entries and all(not a.get('reversal_of') and a['cents'] > 0 for a in entries)}


def native_payment(receipt, customer, reason):
    company = require_synthetic()
    existing = frappe.db.get_value('Payment Entry', {'cc_operational_receipt': receipt.name}, 'name', for_update=True)
    if existing:
        payment = frappe.get_doc('Payment Entry', existing, for_update=True)
        if payment.docstatus != 1 or payment.party != customer or payment.company != company:
            frappe.throw('Verifica il pagamento nativo già collegato a questo incasso.')
        return payment
    branch = frappe.get_doc('Branch', receipt.center)
    if branch.cc_company != company or not branch.cc_cost_center:
        frappe.throw('Configura società e centro di costo della sede prima della registrazione contabile.')
    account = payment_mode_account(receipt.mode_of_payment, company)
    from erpnext.accounts.party import get_party_account
    receivable = get_party_account('Customer', customer, company)
    if not receivable or frappe.db.get_value('Account', receivable, 'account_currency') != 'EUR':
        frappe.throw('Verifica il conto crediti EUR dell’intestatario fiscale.')
    amount = sum(a['cents'] for a in json.loads(receipt.allocations)) / 100
    if amount <= 0:
        frappe.throw('Seleziona un incasso originale con importo positivo.')
    payment = frappe.get_doc({'doctype': 'Payment Entry', 'company': company, 'payment_type': 'Receive',
        'posting_date': receipt.receipt_date, 'party_type': 'Customer', 'party': customer, 'paid_from': receivable,
        'paid_from_account_currency': 'EUR', 'paid_to': account, 'paid_to_account_currency': 'EUR',
        'source_exchange_rate': 1, 'target_exchange_rate': 1, 'paid_amount': amount, 'received_amount': amount,
        'mode_of_payment': receipt.mode_of_payment, 'cost_center': branch.cc_cost_center, 'cc_center': receipt.center,
        'cc_operational_receipt': receipt.name, 'reference_no': receipt.name, 'reference_date': receipt.receipt_date})
    with internal_write('cc_accounting_write'):
        payment.flags.ignore_permissions = True
        payment.insert(ignore_permissions=True)
        payment.submit()
    append('OPERATIONAL_RECEIPT_POSTED', payment.doctype, payment.name, None,
           {'receipt': receipt.name, 'amount': amount}, reason)
    return payment


def allocate(payment, invoice, cents, reason):
    """ERPNext's native invoice allocation reposts payment ledger references, never cash."""
    if payment.party != invoice.customer or payment.company != invoice.company or payment.paid_from != invoice.debit_to:
        frappe.throw('L’anticipo non corrisponde a intestatario, società o conto crediti della fattura.')
    previous = sum(frappe.utils.flt(r.allocated_amount, 2) for r in payment.references
                   if r.reference_doctype == invoice.doctype and r.reference_name == invoice.name)
    amount = frappe.utils.flt(cents / 100 - previous, 2)
    if amount == 0:
        return
    if amount < 0 or amount > payment.unallocated_amount or amount > invoice.outstanding_amount:
        frappe.throw('L’importo attribuito supera il residuo dell’incasso o della fattura.')
    from erpnext.accounts.utils import reconcile_against_document
    allocation = frappe._dict(voucher_type='Payment Entry', voucher_no=payment.name, account=payment.paid_from,
        party_type='Customer', party=invoice.customer, against_voucher_type='Sales Invoice',
        against_voucher=invoice.name, allocated_amount=amount, unadjusted_amount=payment.unallocated_amount,
        grand_total=invoice.grand_total, outstanding_amount=invoice.outstanding_amount,
        difference_amount=0, exchange_rate=1, precision=2)
    with internal_write('cc_accounting_write'):
        reconcile_against_document([allocation])
    invoice.reload()
    append('OPERATIONAL_RECEIPT_ALLOCATED', 'Payment Entry', payment.name, None,
           {'invoice': invoice.name, 'amount': amount}, reason)


def apply_to_invoice(invoice, reason):
    if invoice.is_return:
        return []
    groups = defaultdict(set)
    for row in invoice.items:
        source = frappe.db.get_value('CC Economic Source Link', row.cc_economic_source,
                                     ['patient', 'center', 'appointment'], as_dict=True, for_update=True)
        groups[source.patient, source.center].add(source.appointment)
    posted = []
    for (patient, center), appointments in groups.items():
        for receipt, entries in _net_receipts(patient, center).items():
            amount = sum(x['cents'] for x in entries if x['appointment'] in appointments)
            if amount:
                payment = native_payment(frappe.get_doc('CC Operational Receipt', receipt), invoice.customer, reason)
                allocate(payment, invoice, amount, reason)
                posted.append(payment.name)
    return posted


def cancel_receipt_payment(receipt, reason):
    payment = frappe.db.get_value('Payment Entry', {'cc_operational_receipt': receipt}, 'name', for_update=True)
    if payment:
        doc = frappe.get_doc('Payment Entry', payment, for_update=True)
        if doc.docstatus != 1:
            frappe.throw('Verifica lo stato del movimento contabile collegato prima della rettifica.')
        with internal_write('cc_accounting_write'):
            doc.flags.ignore_permissions = True
            doc.cancel()
        append('OPERATIONAL_PAYMENT_CANCELLED', doc.doctype, doc.name, {'receipt': receipt}, {'docstatus': 2}, reason)
    return payment
