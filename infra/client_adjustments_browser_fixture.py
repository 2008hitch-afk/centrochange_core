"""Private in-memory inputs for the browser on the disposable presentation CI Site."""
import json
import logging
import secrets
from calendar import day_name

import frappe
from frappe.utils.password import update_password
from centrochange_core.scheduling.availability import set_schedule
from centrochange_core.security.lifecycle import set_assignment
from centrochange_core.service_settings import save_center, settings


def prepare():
    center = frappe.db.get_value("CC Public Booking Route", "Marco", "center")
    users = {}
    for role, local in (("director", "marco.direzione"), ("professional", "giulia.moretti")):
        user = local + "@presentation.example.invalid"
        assert frappe.db.get_value("User", user, "enabled") == 1
        assert ("CC Manager" in frappe.get_roles(user)) == (role == "director")
        password = secrets.token_urlsafe(30)
        update_password(user, password)
        users[role] = {"user": user, "password": password}

    practitioner = frappe.db.get_value("Healthcare Practitioner", {"user_id": users["professional"]["user"]}, "name")
    patient = frappe.db.get_value("CC Patient Assignment", {"practitioner": practitioner, "center": center, "active": 1}, "patient")
    assert practitioner and patient
    prices = {int(s["price"]): s["name"] for s in settings()["services"]
              if not s["first_meeting"] and s["internal_visible"] and s["price"] in (39, 44)}
    assert set(prices) == {39, 44}
    site = save_center("Sede sintetica browser", "Indirizzo dimostrativo CI", [
        {"weekday": i, "start": "09:00", "end": "13:00"} for i in range(7)
    ], True, [practitioner], list(prices.values()))["name"]
    assert not frappe.db.exists("CC Public Booking Route", {"center": site})
    set_schedule(practitioner, site, [
        {"day": day, "from_time": "09:00", "to_time": "13:00"} for day in day_name
    ], "Collaudo browser isolato")
    set_assignment(patient, site, practitioner, 1, "Collaudo browser isolato")
    frappe.db.commit()
    return {"users": users, "site": site, "practitioner": practitioner,
            "patient": patient, "service": prices[39]}


def verify_guest():
    patient = frappe.db.get_value("Patient", {"email": "browser.guest@example.invalid"}, "name")
    assert patient
    expected = {"street": "Via Sintetica", "house_number": "12/B", "postal_code": "00100",
                "city": "Comune Sintetico", "province": "RM"}
    doc = frappe.get_doc("Patient", patient)
    assert not doc.sex and all(doc.get("cc_address_" + k) == v for k, v in expected.items())
    appointments = frappe.get_all("Patient Appointment", filters={"patient": patient},
                                  fields=["name", "practitioner", "duration", "cc_price_snapshot", "cc_service_label"])
    assert len(appointments) == 1
    booking = appointments[0]
    assert booking.practitioner == frappe.db.get_value("CC Public Booking Route", "Marco", "practitioner")
    assert float(booking.duration) == 20 and booking.cc_price_snapshot == 0 and "sede" in booking.cc_service_label.casefold()
    assert frappe.db.count("CC Booking Confirmation", {"appointment": booking.name}) == 1


frappe.logger = lambda *a, **k: logging.getLogger("presentation_browser_clone")
frappe.init("centrochange.local", sites_path="/home/frappe/frappe-bench/sites")
frappe.connect()
try:
    if (frappe.conf.get("cc_presentation_site") != frappe.local.site
            or not all(str(frappe.conf.get(flag)) == "1" for flag in
                       ("cc_synthetic_dev", "cc_director_clone_ci", "cc_director_clone_test", "mute_emails"))):
        raise RuntimeError("Browser fixture requires the disposable synthetic CI site")
    frappe.set_user("Administrator")
    if BROWSER_PHASE == "prepare":
        print("CC_BROWSER_INPUT=" + json.dumps(prepare()))
    elif BROWSER_PHASE == "verify":
        verify_guest()
    else:
        raise RuntimeError("Unexpected browser fixture phase")
finally:
    frappe.destroy()
