from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "app/index.html",
    "app/styles.css",
    "app/app.js",
    "config/httpd-booking.conf",
    "config/nginx-reverse-proxy.conf",
    "tests/test_booking_logic.js",
]

errors = []

for rel_path in REQUIRED_FILES:
    file_path = ROOT / rel_path
    if not file_path.is_file() or file_path.stat().st_size == 0:
        errors.append(f"Missing or empty required file: {rel_path}")

index_html = (ROOT / "app/index.html").read_text(encoding="utf-8")
for token in ["<form", "bookingForm", "servicesGrid", "bookingsTableBody", "styles.css", "app.js"]:
    if token not in index_html:
        errors.append(f"app/index.html missing expected element/reference: {token}")

app_js = (ROOT / "app/app.js").read_text(encoding="utf-8")
for status in ["Pending", "Confirmed", "Completed", "Cancelled"]:
    if status not in app_js:
        errors.append(f"app/app.js missing status '{status}'")

if errors:
    for err in errors:
        print(f"ERROR: {err}")
    sys.exit(1)

print("Validation passed: all required files and UI/status contracts are present.")