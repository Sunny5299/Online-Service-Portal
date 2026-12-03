/**
 * TechPulse Online Service Booking Portal
 * Pure client-side implementation with LocalStorage persistence,
 * validation, duplicate-slot prevention, and exportable logic for unit testing.
 */

const STORAGE_KEY = 'techpulse_service_bookings_v1';

const IT_SERVICES = [
  {
    id: 'cloud-migration',
    name: 'Cloud Infrastructure & Migration',
    category: 'Cloud Ops',
    sla: '90 Mins',
    description: 'AWS/Azure workload assessment, VPC architecture review, and zero-downtime migration planning.'
  },
  {
    id: 'cyber-audit',
    name: 'Cybersecurity & Vulnerability Audit',
    category: 'Security',
    sla: '90 Mins',
    description: 'Endpoint hardening, IAM policy review, firewall rule inspection, and compliance readiness.'
  },
  {
    id: 'network-setup',
    name: 'Enterprise Network & VPN Setup',
    category: 'Networking',
    sla: '90 Mins',
    description: 'Site-to-site VPN configuration, Wi-Fi coverage optimization, and router/switch diagnostics.'
  },
  {
    id: 'workstation-support',
    name: 'Managed Workstation & OS Troubleshooting',
    category: 'Helpdesk',
    sla: '60 Mins',
    description: 'OS recovery, malware remediation, performance tuning, and enterprise software provisioning.'
  }
];

const VALID_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

/**
 * Core Business Logic Functions (Exported for tests/test_booking_logic.js)
 */
const BookingEngine = {
  generateReferenceId(existingBookings = []) {
    const existingIds = new Set(existingBookings.map((b) => b.referenceId));
    let refId = '';
    do {
      const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
      refId = `BK-${datePart}-${randomPart}`;
    } while (existingIds.has(refId));
    return refId;
  },

  validateBookingInput(data) {
    const errors = {};

    if (!data.customerName || data.customerName.trim().length < 2) {
      errors.customerName = 'Customer name must be at least 2 characters.';
    }

    const contact = (data.contactInfo || '').trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[+]?[\d\s\-().]{7,20}$/;
    if (!contact || (!emailRegex.test(contact) && !phoneRegex.test(contact))) {
      errors.contactInfo = 'Enter a valid email address or phone number.';
    }

    if (!data.serviceId) {
      errors.serviceId = 'Please select an IT service.';
    }

    if (!data.preferredDate) {
      errors.preferredDate = 'Please select a preferred date.';
    }

    if (!data.appointmentTime) {
      errors.appointmentTime = 'Please choose an appointment slot.';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Prevents duplicate active bookings (Pending or Confirmed)
   * for the exact same serviceId, preferredDate, and appointmentTime.
   */
  hasDuplicateActiveSlot(bookings, candidate, excludeBookingId = null) {
    return bookings.some((booking) => {
      if (excludeBookingId && booking.id === excludeBookingId) return false;
      const isActive = booking.status === 'Pending' || booking.status === 'Confirmed';
      return (
        isActive &&
        booking.serviceId === candidate.serviceId &&
        booking.preferredDate === candidate.preferredDate &&
        booking.appointmentTime === candidate.appointmentTime
      );
    });
  },

  computeSummary(bookings) {
    return bookings.reduce(
      (acc, item) => {
        acc.total += 1;
        if (item.status === 'Pending' || item.status === 'Confirmed') {
          acc.upcoming += 1;
        } else if (item.status === 'Completed') {
          acc.completed += 1;
        } else if (item.status === 'Cancelled') {
          acc.cancelled += 1;
        }
        return acc;
      },
      { total: 0, upcoming: 0, completed: 0, cancelled: 0 }
    );
  }
};

// Export for Node.js test runner if available
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { BookingEngine, IT_SERVICES, VALID_STATUSES };
}

/**
 * Browser UI Controller
 */
if (typeof document !== 'undefined') {
  let bookings = [];

  // DOM References
  const servicesGrid = document.getElementById('servicesGrid');
  const serviceTypeSelect = document.getElementById('serviceType');
  const editServiceTypeSelect = document.getElementById('editServiceType');
  const bookingForm = document.getElementById('bookingForm');
  const preferredDateInput = document.getElementById('preferredDate');
  const bookingsTableBody = document.getElementById('bookingsTableBody');
  const emptyState = document.getElementById('emptyState');
  const alertBanner = document.getElementById('alertBanner');
  const statusFilter = document.getElementById('statusFilter');
  const searchInput = document.getElementById('searchInput');

  // Modal References
  const editModal = document.getElementById('editModal');
  const editBookingForm = document.getElementById('editBookingForm');

  function loadBookings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      bookings = raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.error('Failed to read bookings from localStorage:', err);
      bookings = [];
    }
  }

  function saveBookings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch (err) {
      console.error('Failed to save bookings to localStorage:', err);
    }
  }

  function showAlert(message, type = 'success') {
    alertBanner.textContent = message;
    alertBanner.className = `alert ${type}`;
    window.clearTimeout(showAlert._timer);
    showAlert._timer = window.setTimeout(() => {
      alertBanner.classList.add('hidden');
    }, 5000);
  }

  function getServiceNameById(serviceId) {
    const found = IT_SERVICES.find((s) => s.id === serviceId);
    return found ? found.name : serviceId;
  }

  function renderServices() {
    servicesGrid.innerHTML = '';
    serviceTypeSelect.innerHTML = '<option value="">-- Select a Service --</option>';
    editServiceTypeSelect.innerHTML = '';

    IT_SERVICES.forEach((service) => {
      // Populate dropdowns
      const opt1 = new Option(service.name, service.id);
      const opt2 = new Option(service.name, service.id);
      serviceTypeSelect.add(opt1);
      editServiceTypeSelect.add(opt2);

      // Render service catalog card
      const card = document.createElement('article');
      card.className = 'service-card';
      card.dataset.serviceId = service.id;
      card.innerHTML = `
        <div>
          <div class="service-meta">
            <span class="service-badge">${service.category}</span>
            <span class="service-sla">Est. ${service.sla}</span>
          </div>
          <h3>${service.name}</h3>
          <p>${service.description}</p>
        </div>
        <span class="service-select-link">Book this service &rarr;</span>
      `;

      card.addEventListener('click', () => {
        serviceTypeSelect.value = service.id;
        highlightSelectedServiceCard(service.id);
        bookingForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        document.getElementById('customerName').focus();
      });

      servicesGrid.appendChild(card);
    });
  }

  function highlightSelectedServiceCard(serviceId) {
    document.querySelectorAll('.service-card').forEach((card) => {
      card.classList.toggle('selected', card.dataset.serviceId === serviceId);
    });
  }

  function renderSummary() {
    const stats = BookingEngine.computeSummary(bookings);
    document.getElementById('statTotal').textContent = stats.total;
    document.getElementById('statUpcoming').textContent = stats.upcoming;
    document.getElementById('statCompleted').textContent = stats.completed;
    document.getElementById('statCancelled').textContent = stats.cancelled;
  }

  function renderBookingsTable() {
    const selectedStatus = statusFilter.value;
    const query = searchInput.value.trim().toLowerCase();

    const filtered = bookings.filter((b) => {
      const matchesStatus = selectedStatus === 'ALL' || b.status === selectedStatus;
      const matchesQuery =
        !query ||
        b.referenceId.toLowerCase().includes(query) ||
        b.customerName.toLowerCase().includes(query) ||
        getServiceNameById(b.serviceId).toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });

    bookingsTableBody.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');

    filtered.forEach((booking) => {
      const tr = document.createElement('tr');
      const isCancelled = booking.status === 'Cancelled';

      tr.innerHTML = `
        <td><span class="ref-code">${booking.referenceId}</span></td>
        <td class="customer-cell">
          <strong>${escapeHtml(booking.customerName)}</strong>
          <span>${escapeHtml(booking.contactInfo)}</span>
        </td>
        <td>
          <strong>${escapeHtml(getServiceNameById(booking.serviceId))}</strong>
          ${booking.notes ? `<div class="muted">${escapeHtml(booking.notes)}</div>` : ''}
        </td>
        <td>
          <div>${booking.preferredDate}</div>
          <span class="muted">${booking.appointmentTime}</span>
        </td>
        <td>
          <span class="status-pill status-${booking.status}">${booking.status}</span>
        </td>
        <td>
          <div class="action-group">
            <select class="status-select-inline" aria-label="Change status for ${booking.referenceId}" data-id="${booking.id}">
              ${VALID_STATUSES.map(
                (st) => `<option value="${st}" ${st === booking.status ? 'selected' : ''}>${st}</option>`
              ).join('')}
            </select>
            <button type="button" class="btn-icon edit-btn" data-id="${booking.id}">Edit</button>
            ${
              !isCancelled
                ? `<button type="button" class="btn-icon cancel-action cancel-btn" data-id="${booking.id}">Cancel</button>`
                : ''
            }
          </div>
        </td>
      `;

      bookingsTableBody.appendChild(tr);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clearFormErrors() {
    document.querySelectorAll('.error-msg').forEach((el) => (el.textContent = ''));
    document.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
  }

  function displayFormErrors(errors) {
    Object.entries(errors).forEach(([field, message]) => {
      const errEl = document.getElementById(`err-${field === 'serviceId' ? 'serviceType' : field}`);
      const inputEl = document.getElementById(field === 'serviceId' ? 'serviceType' : field);
      if (errEl) errEl.textContent = message;
      if (inputEl) inputEl.classList.add('invalid');
    });
  }

  function refreshUI() {
    renderSummary();
    renderBookingsTable();
  }

  // Create Booking Handler
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors();

    const payload = {
      customerName: document.getElementById('customerName').value.trim(),
      contactInfo: document.getElementById('contactInfo').value.trim(),
      serviceId: serviceTypeSelect.value,
      preferredDate: preferredDateInput.value,
      appointmentTime: document.getElementById('appointmentTime').value,
      notes: document.getElementById('notes').value.trim()
    };

    const validation = BookingEngine.validateBookingInput(payload);
    if (!validation.isValid) {
      displayFormErrors(validation.errors);
      showAlert('Please correct the highlighted errors in the booking form.', 'error');
      return;
    }

    if (BookingEngine.hasDuplicateActiveSlot(bookings, payload)) {
      showAlert(
        `Slot Conflict: "${getServiceNameById(payload.serviceId)}" is already booked on ${payload.preferredDate} at ${payload.appointmentTime}.`,
        'error'
      );
      return;
    }

    const newBooking = {
      id: crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}`,
      referenceId: BookingEngine.generateReferenceId(bookings),
      ...payload,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    bookings.unshift(newBooking);
    saveBookings();
    refreshUI();

    bookingForm.reset();
    highlightSelectedServiceCard('');
    showAlert(`Booking Confirmed! Reference ID: ${newBooking.referenceId}`, 'success');
  });

  document.getElementById('resetFormBtn').addEventListener('click', () => {
    clearFormErrors();
    highlightSelectedServiceCard('');
  });

  serviceTypeSelect.addEventListener('change', (e) => {
    highlightSelectedServiceCard(e.target.value);
  });

  // Table Actions (Status Change, Edit, Cancel)
  bookingsTableBody.addEventListener('change', (e) => {
    if (!e.target.classList.contains('status-select-inline')) return;
    const bookingId = e.target.dataset.id;
    const newStatus = e.target.value;
    updateBookingStatus(bookingId, newStatus);
  });

  bookingsTableBody.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    if (!id) return;

    if (e.target.classList.contains('cancel-btn')) {
      updateBookingStatus(id, 'Cancelled');
    } else if (e.target.classList.contains('edit-btn')) {
      openEditModal(id);
    }
  });

  function updateBookingStatus(bookingId, newStatus) {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    // If reactivating a cancelled booking into Pending/Confirmed, check slot conflict
    if (
      target.status === 'Cancelled' &&
      (newStatus === 'Pending' || newStatus === 'Confirmed') &&
      BookingEngine.hasDuplicateActiveSlot(bookings, target, target.id)
    ) {
      showAlert(
        `Cannot reactivate ${target.referenceId}: Another active booking already occupies this service, date, and time slot.`,
        'error'
      );
      renderBookingsTable();
      return;
    }

    target.status = newStatus;
    saveBookings();
    refreshUI();
    showAlert(`Booking ${target.referenceId} updated to "${newStatus}".`, 'success');
  }

  // Modal Edit Logic
  function openEditModal(bookingId) {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    document.getElementById('editBookingId').value = target.id;
    document.getElementById('editRefDisplay').textContent = target.referenceId;
    document.getElementById('editCustomerName').value = target.customerName;
    document.getElementById('editContactInfo').value = target.contactInfo;
    document.getElementById('editServiceType').value = target.serviceId;
    document.getElementById('editPreferredDate').value = target.preferredDate;
    document.getElementById('editAppointmentTime').value = target.appointmentTime;
    document.getElementById('editStatus').value = target.status;
    document.getElementById('editModalError').textContent = '';

    editModal.classList.remove('hidden');
  }

  function closeEditModal() {
    editModal.classList.add('hidden');
  }

  document.getElementById('closeModalBtn').addEventListener('click', closeEditModal);
  document.getElementById('cancelModalBtn').addEventListener('click', closeEditModal);

  editBookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('editModalError');
    errorEl.textContent = '';

    const bookingId = document.getElementById('editBookingId').value;
    const updatedFields = {
      customerName: document.getElementById('editCustomerName').value.trim(),
      contactInfo: document.getElementById('editContactInfo').value.trim(),
      serviceId: document.getElementById('editServiceType').value,
      preferredDate: document.getElementById('editPreferredDate').value,
      appointmentTime: document.getElementById('editAppointmentTime').value,
      status: document.getElementById('editStatus').value
    };

    const validation = BookingEngine.validateBookingInput(updatedFields);
    if (!validation.isValid) {
      errorEl.textContent = Object.values(validation.errors)[0];
      return;
    }

    const willBeActive = updatedFields.status === 'Pending' || updatedFields.status === 'Confirmed';
    if (willBeActive && BookingEngine.hasDuplicateActiveSlot(bookings, updatedFields, bookingId)) {
      errorEl.textContent = 'Duplicate slot: An active booking already exists for this service, date, and time.';
      return;
    }

    const index = bookings.findIndex((b) => b.id === bookingId);
    if (index !== -1) {
      bookings[index] = { ...bookings[index], ...updatedFields };
      saveBookings();
      refreshUI();
      closeEditModal();
      showAlert(`Booking ${bookings[index].referenceId} updated successfully.`, 'success');
    }
  });

  // Filters & Search
  statusFilter.addEventListener('change', renderBookingsTable);
  searchInput.addEventListener('input', renderBookingsTable);

  // Sample Data Seeder
  document.getElementById('seedDemoBtn').addEventListener('click', () => {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const samples = [
      {
        id: 'sample-1',
        referenceId: 'BK-261203-A1B2',
        customerName: 'Apex Financial Ltd.',
        contactInfo: 'it-ops@apexfin.io',
        serviceId: 'cyber-audit',
        preferredDate: tomorrow,
        appointmentTime: '09:00 AM',
        notes: 'Quarterly SOC2 firewall review',
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      },
      {
        id: 'sample-2',
        referenceId: 'BK-261203-C3D4',
        customerName: 'BlueRidge Logistics',
        contactInfo: '+1-555-0148',
        serviceId: 'cloud-migration',
        preferredDate: tomorrow,
        appointmentTime: '02:00 PM',
        notes: 'Staging database migration planning',
        status: 'Pending',
        createdAt: new Date().toISOString()
      },
      {
        id: 'sample-3',
        referenceId: 'BK-261201-E5F6',
        customerName: 'Horizon Retail Group',
        contactInfo: 'support@horizonretail.com',
        serviceId: 'network-setup',
        preferredDate: today,
        appointmentTime: '11:00 AM',
        notes: 'Branch VPN tunnel deployment',
        status: 'Completed',
        createdAt: new Date().toISOString()
      }
    ];

    samples.forEach((sample) => {
      if (!bookings.some((b) => b.referenceId === sample.referenceId)) {
        bookings.push(sample);
      }
    });

    saveBookings();
    refreshUI();
    showAlert('Sample IT service bookings loaded.', 'success');
  });

  // Initialize Application
  function init() {
    const todayStr = new Date().toISOString().split('T')[0];
    preferredDateInput.setAttribute('min', todayStr);
    document.getElementById('editPreferredDate').setAttribute('min', todayStr);

    renderServices();
    loadBookings();
    refreshUI();
  }

  init();
}