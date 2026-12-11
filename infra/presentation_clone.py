"""GitHub Actions only: fresh isolated Frappe/MariaDB presentation-load acceptance."""
import json
from pathlib import Path
import os
import subprocess
import sys
import test_audit09_isolated_clone as clone

if os.environ.get("GITHUB_ACTIONS") != "true" or not os.environ.get("RUNNER_TEMP"):
    raise RuntimeError("Presentation clone is CI-only.")
if os.environ.get("CC_CLONE_IMAGE") != "cc205-ci:local":
    raise RuntimeError("Must test the exact candidate image.")

clone.NET_NAME = "cc205-ci-net"
clone.SITES_VOLUME = "cc205-ci-sites"
clone.DB_CONTAINER = "cc205-ci-db"
clone.REDIS_CONTAINER = "cc205-ci-redis"
clone.BACKEND_CONTAINER = "cc205-ci-backend"
clone.FRONTEND_CONTAINER = "cc205-ci-frontend"

def bench(*args):
    return clone.run_cmd(["docker", "exec", clone.BACKEND_CONTAINER,
        "bench", "--site", clone.CLONE_SITE, *args])


def image_id(tag):
    return clone.run_cmd(["docker", "image", "inspect", "--format", "{{.Id}}", tag]).strip()


def switch_backend(image):
    # This hosted CI fixture is disposable. Keep its named sites volume and DB.
    clone.run_cmd(["docker", "rm", "-fv", clone.FRONTEND_CONTAINER, clone.BACKEND_CONTAINER])
    clone.run_cmd(["docker", "run", "-d", "--name", clone.BACKEND_CONTAINER, "--network", clone.NET_NAME,
                   "-v", f"{clone.SITES_VOLUME}:/home/frappe/frappe-bench/sites",
                   image, "sleep", "7200"])
    bench("clear-cache")


def seed_scheduler_log():
    method = "centrochange_core.finance.collections.catch_up"
    job = json.loads(bench("execute", "frappe.client.get_value", "--kwargs", json.dumps({
        "doctype": "Scheduled Job Type", "filters": {"method": method}, "fieldname": "name",
    })))
    entry = {"doctype": "Scheduled Job Log", "scheduled_job_type": job["name"],
             "status": "Complete", "details": "Synthetic migration history check"}
    saved = json.loads(bench("execute", "frappe.client.insert", "--kwargs", json.dumps({"doc": entry})))
    return {field: saved[field] for field in ("name", "scheduled_job_type", "status", "details")}


def check_scheduler_log(expected):
    row = json.loads(bench("execute", "frappe.client.get_value", "--kwargs", json.dumps({
        "doctype": "Scheduled Job Log", "filters": {"name": expected["name"]}, "fieldname": list(expected),
    })))
    if row != expected:
        raise RuntimeError("Historical scheduler log changed during the release rehearsal")


def business_state():
    probe = """import hashlib,json,frappe
from pathlib import Path
frappe.init('centrochange.local', sites_path='/home/frappe/frappe-bench/sites')
frappe.connect(set_admin_as_user=False)
assert frappe.conf.get('cc_synthetic_dev') == 1
fingerprint = hashlib.sha256()
counts = {}
for doctype in ('Patient','Customer','Healthcare Practitioner','Patient Appointment','CC Operational Receipt','CC Economic Source Link'):
    rows = frappe.db.sql(f'SELECT * FROM `tab{doctype}` ORDER BY name')
    counts[doctype] = len(rows)
    fingerprint.update(json.dumps(rows, default=str).encode())
path = Path(frappe.get_site_path('private','files','cc207-commit-proof.txt'))
from centrochange_core.operations.workspace import agenda
for route in ('Marco', 'Francesca'):
    practitioner = frappe.db.get_value('CC Public Booking Route', route, 'practitioner')
    director = frappe.db.get_value('Healthcare Practitioner', practitioner, 'user_id')
    assert director and director.endswith('@presentation.example.invalid')
    bookings = frappe.get_all('Patient Appointment',
        filters={'practitioner': practitioner, 'cc_public_payload_hash': ['is', 'set']},
        fields=['name', 'cc_center', 'appointment_date'], order_by='name')
    assert len(bookings) == 2, 'Expected both post-migration public booking modes for each director'
    frappe.set_user(director)
    assert 'CC Manager' in frappe.get_roles()
    for booking in bookings:
        daily = agenda(booking.cc_center, booking.appointment_date, booking.appointment_date, practitioner)
        assert booking.name in {row.name for row in daily['appointments']}, 'Director agenda lost booking'
    frappe.set_user('Administrator')
print(json.dumps([counts, fingerprint.hexdigest(), hashlib.sha256(path.read_bytes()).hexdigest()]))
"""
    return json.loads(clone.run_cmd(["docker", "exec", "-i", "-w", "/home/frappe/frappe-bench/sites",
                                     clone.BACKEND_CONTAINER,
                                     "/home/frappe/frappe-bench/env/bin/python", "-"], input_str=probe))



try:
    previous = image_id(os.environ["CC_PREVIOUS_IMAGE"])
    candidate = image_id(os.environ["CC_CLONE_IMAGE"])
    if previous == candidate:
        raise RuntimeError("The rehearsal needs two distinct application images")
    clone.CLONE_IMAGE = previous
    clone.setup_clone(skip_uat_seed=True, packaged_app=True)
    bench("set-config", "cc_presentation_seed", "1")
    bench("set-config", "cc_presentation_intake", "1")
    bench("set-config", "cc_presentation_site", clone.CLONE_SITE)
    bench("set-config", "mute_emails", "1")
    bench("set-config", "cc_presentation_backup_sha256", "a" * 64)
    print(bench("execute", "centrochange_core.uat.presentation_acceptance.prepare"))
    # Prepare the Site with the previous version, migrate it with the candidate,
    # then perform the existing acceptance writes after the switch.
    scheduler_log = seed_scheduler_log()
    switch_backend(candidate)
    bench("migrate")
    check_scheduler_log(scheduler_log)
    clone.start_http(candidate, [], [], required=True)
    print(bench("execute", "centrochange_core.uat.presentation_acceptance.run"))
    print(bench("execute", "centrochange_core.uat.presentation_seed.inspect"))
    # This CI clone has one additional patient created by presentation_acceptance.
    # Explicit flags prevent the destructive booking acceptance on shared sites.
    bench("set-config", "cc_director_clone_test", "1")
    bench("set-config", "cc_director_clone_ci", "1")
    director_test = Path(__file__).with_name('director_clone_acceptance.py').read_text()
    print(clone.run_cmd(["docker", "exec", "-i", "-w", "/home/frappe/frappe-bench",
                         clone.BACKEND_CONTAINER, "/home/frappe/frappe-bench/env/bin/python", "-"],
                        input_str=director_test))
    clone.run_cmd(["docker", "exec", clone.BACKEND_CONTAINER, "sh", "-ec",
                   "printf '%s' synthetic-post-release > sites/centrochange.local/private/files/cc207-commit-proof.txt"])
    expected = business_state()
    if expected[0]["Patient"] < 19 or expected[0]["Patient Appointment"] < 35 or expected[0]["CC Operational Receipt"] < 10:
        raise RuntimeError("Missing post-migration synthetic business data")
    switch_backend(previous)
    check_scheduler_log(scheduler_log)
    clone.start_http(previous, [], [], required=True)
    if business_state() != expected:
        raise RuntimeError("Post-migration business records or file changed on application rollback")
    print("PASS synthetic application rollback with post-migration data on the same DB and Site")
finally:
    clone.cleanup()
