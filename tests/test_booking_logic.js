const assert = require("assert");
const { BookingEngine, IT_SERVICES } = require("../app/app.js");

// 1. Services catalog populated
assert(Array.isArray(IT_SERVICES) && IT_SERVICES.length >= 4, "Expected at least 4 IT services");

// 2. Unique reference ID generation
const existing = [{ referenceId: "BK-261203-AAAA" }];
const ref1 = BookingEngine.generateReferenceId(existing);
const ref2 = BookingEngine.generateReferenceId(existing);
assert(/^BK-\d{6}-[A-Z0-9]{4}$/.test(ref1), "Reference ID must match BK-YYMMDD-XXXX format");
assert.notStrictEqual(ref1, "BK-261203-AAAA", "Must avoid existing reference IDs");
assert.notStrictEqual(ref1, ref2, "Should generate distinct IDs");

// 3. Input validation
const invalidResult = BookingEngine.validateBookingInput({
  customerName: "A",
  contactInfo: "invalid-contact",
  serviceId: "",
  preferredDate: "",
  appointmentTime: ""
});
assert.strictEqual(invalidResult.isValid, false, "Invalid fields should fail validation");

const validResult = BookingEngine.validateBookingInput({
  customerName: "Jane Doe",
  contactInfo: "jane@example.com",
  serviceId: "cloud-migration",
  preferredDate: "2026-12-10",
  appointmentTime: "09:00 AM"
});
assert.strictEqual(validResult.isValid, true, "Valid booking payload should pass validation");

// 4. Duplicate active slot prevention
const bookings = [
  {
    id: "1",
    referenceId: "BK-261203-1111",
    serviceId: "cloud-migration",
    preferredDate: "2026-12-10",
    appointmentTime: "09:00 AM",
    status: "Confirmed"
  },
  {
    id: "2",
    referenceId: "BK-261203-2222",
    serviceId: "cloud-migration",
    preferredDate: "2026-12-10",
    appointmentTime: "11:00 AM",
    status: "Cancelled"
  }
];

assert.strictEqual(
  BookingEngine.hasDuplicateActiveSlot(bookings, {
    serviceId: "cloud-migration",
    preferredDate: "2026-12-10",
    appointmentTime: "09:00 AM"
  }),
  true,
  "Should block duplicate active booking on same service, date, and slot"
);

assert.strictEqual(
  BookingEngine.hasDuplicateActiveSlot(bookings, {
    serviceId: "cloud-migration",
    preferredDate: "2026-12-10",
    appointmentTime: "11:00 AM"
  }),
  false,
  "Cancelled booking should not block a slot"
);

// 5. Summary counts
const summary = BookingEngine.computeSummary([
  { status: "Pending" },
  { status: "Confirmed" },
  { status: "Completed" },
  { status: "Cancelled" }
]);
assert.deepStrictEqual(summary, {
  total: 4,
  upcoming: 99,
  completed: 1,
  cancelled: 1
});

console.log("All BookingEngine unit tests passed.");