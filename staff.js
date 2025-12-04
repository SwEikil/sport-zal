const body = document.body;
const isStaffPage = body?.classList?.contains('staff-page');
if (isStaffPage) {
  const ACCESS_KEY = 'sportzal-staff-access';
  const ACCESS_WINDOW_MINUTES = 8 * 60;
  const PASSCODE = 'sportzal-crew-2025';
  const fallbackOrigin =
    window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : 'http://localhost:3000';
  const API_BASE_URL = body?.dataset?.apiBase?.trim() || fallbackOrigin;
  const accessForm = document.querySelector('#staff-access-form');
  const accessInput = document.querySelector('#access-code');
  const accessFeedback = document.querySelector('#access-feedback');
  const toggleCodeBtn = document.querySelector('#toggle-code');
  const statusBadge = document.querySelector('#staff-status');
  const guardedSections = document.querySelectorAll('[data-guarded="true"]');
  const memberForm = document.querySelector('#member-form');
  const memberFeedback = document.querySelector('#member-feedback');
  const memberTableBody = document.querySelector('#member-table-body');
  const memberSearch = document.querySelector('#member-search');
  const memberEmptyState = document.querySelector('#member-empty-state');
  const paidThroughInput = document.querySelector('#paid-through');
  const customerIdInput = document.querySelector('#customer-id');
  const reviewForm = document.querySelector('#review-form');
  const reviewFeedback = document.querySelector('#review-feedback');
  const reviewTimeline = document.querySelector('#review-timeline');
  const reviewEmpty = document.querySelector('#review-empty');
  const statusFilter = document.querySelector('#status-filter');
  const reviewDateInput = document.querySelector('#review-date');
  const priorityLabels = {
    low: 'Lav',
    medium: 'Middels',
    high: 'Høy',
  };
  const reviewTypeLabels = {
    utstyr: 'Maskiner & utstyr',
    sikkerhet: 'Sikkerhet & HMS',
    kunde: 'Kundehendelse',
    renhold: 'Renhold & komfort',
  };
  let memberData = [];
  let memberFilter = '';
  let reviewData = [];
  let isHydrated = false;
  const request = async (path, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      ...options,
    });
    if (!response.ok) {
      let message = 'Noe gikk galt mot API-et.';
      try {
        const payload = await response.json();
        message = payload.message ?? message;
      } catch {
      }
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }
    return response.status === 204 ? null : response.json();
  };
  const readAccess = () => {
    try {
      const raw = sessionStorage.getItem(ACCESS_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (error) {
      console.error('Klarte ikke å lese tilgangsstatus.', error);
      return null;
    }
  };
  const storeAccess = () => {
    try {
      sessionStorage.setItem(ACCESS_KEY, JSON.stringify({ grantedAt: Date.now() }));
    } catch (error) {
      console.error('Klarte ikke å lagre tilgangsstatus.', error);
    }
  };
  const hasValidAccess = () => {
    const data = readAccess();
    if (!data?.grantedAt) return false;
    const elapsed = Date.now() - Number(data.grantedAt);
    return elapsed < ACCESS_WINDOW_MINUTES * 60 * 1000;
  };
  const ensureMonthDate = (value) => {
    if (!value) return null;
    if (/^\d{4}-\d{2}$/.test(value)) return `${value}-01`;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    return null;
  };
  const formatMonthLabel = (value) => {
    const normalized = ensureMonthDate(value);
    if (!normalized) return 'Ukjent';
    const date = new Date(normalized);
    return date.toLocaleDateString('no-NO', { month: 'long', year: 'numeric' });
  };
  const describeStatus = (value) => {
    const normalized = ensureMonthDate(value);
    if (!normalized) return { label: 'Ukjent', modifier: 'expired' };
    const paidDate = new Date(normalized);
    const today = new Date();
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const diff =
      (paidDate.getFullYear() - currentMonth.getFullYear()) * 12 +
      (paidDate.getMonth() - currentMonth.getMonth());
    if (diff < 0) return { label: 'Utløpt', modifier: 'expired' };
    if (diff === 0) return { label: 'Ut denne måneden', modifier: 'soon' };
    if (diff === 1) return { label: 'Utløper neste mnd', modifier: 'soon' };
    return { label: 'Aktiv', modifier: 'ok' };
  };
  const renderMembers = () => {
    if (!memberTableBody) return;
    const trimmedFilter = memberFilter.trim().toLowerCase();
    const normalizedFilter = trimmedFilter.normalize('NFKD');
    const filtered = memberData
      .slice()
      .filter((member) => {
        if (!trimmedFilter) return true;
        const haystack = `${member.customerId} ${member.firstName} ${member.lastName}`
          .toLowerCase()
          .normalize('NFKD');
        return haystack.includes(normalizedFilter);
      })
      .sort((a, b) => a.customerId.localeCompare(b.customerId));
    memberTableBody.innerHTML = '';
    if (!filtered.length) {
      memberEmptyState && (memberEmptyState.hidden = false);
      return;
    }
    memberEmptyState && (memberEmptyState.hidden = true);
    filtered.forEach((member) => {
      const row = document.createElement('tr');
      const status = describeStatus(member.paidThrough);
      row.dataset.status = status.modifier;
      const idCell = document.createElement('td');
      idCell.dataset.label = 'Kundenr';
      idCell.textContent = member.customerId;
      const nameCell = document.createElement('td');
      nameCell.dataset.label = 'Navn';
      const nameStrong = document.createElement('strong');
      nameStrong.textContent = `${member.firstName} ${member.lastName}`;
      nameCell.append(nameStrong);
      const dateCell = document.createElement('td');
      dateCell.dataset.label = 'Betalt til og med';
      const monthLabel = document.createElement('span');
      monthLabel.className = 'month-label';
      monthLabel.textContent = formatMonthLabel(member.paidThrough);
      const badge = document.createElement('span');
      badge.className = `status-badge ${status.modifier}`;
      badge.textContent = status.label;
      dateCell.append(monthLabel, badge);
      row.append(idCell, nameCell, dateCell);
      memberTableBody.append(row);
    });
  };
  const refreshMemberLedger = async () => {
    if (!memberTableBody) return;
    try {
      const data = await request('/api/member-ledger');
      memberData = Array.isArray(data) ? data : [];
      renderMembers();
    } catch (error) {
      console.error('Kunne ikke laste medlemsdata.', error);
      memberFeedback && (memberFeedback.textContent = error.message);
    }
  };
  const handleMemberSubmit = async (event) => {
    event.preventDefault();
    if (!memberForm) return;
    const formData = new FormData(memberForm);
    const payload = {
      customerId: String(formData.get('customerId') ?? '').trim(),
      firstName: String(formData.get('firstName') ?? '').trim(),
      lastName: String(formData.get('lastName') ?? '').trim(),
      paidThrough: String(formData.get('paidThrough') ?? '').trim(),
    };
    if (!payload.customerId || !payload.firstName || !payload.lastName || !payload.paidThrough) {
      memberFeedback && (memberFeedback.textContent = 'Fyll ut alle feltene før du lagrer.');
      return;
    }
    try {
      await request('/api/member-ledger', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      memberFeedback && (memberFeedback.textContent = `Lagret betaling for #${payload.customerId}.`);
      memberForm.reset();
      setDefaultMonth();
      customerIdInput?.focus();
      await refreshMemberLedger();
    } catch (error) {
      memberFeedback && (memberFeedback.textContent = error.message);
    }
  };
  const formatDate = (value) => {
    if (!value) return 'Ukjent dato';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('no-NO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };
  const createChip = (text, modifier) => {
    const span = document.createElement('span');
    span.className = `chip ${modifier}`;
    span.textContent = text;
    return span;
  };
  const renderTimeline = () => {
    if (!reviewTimeline) return;
    reviewTimeline.innerHTML = '';
    const filter = statusFilter?.value ?? 'all';
    const filtered = reviewData
      .slice()
      .sort((a, b) => {
        const dateDiff = new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime();
        if (dateDiff !== 0) return dateDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })
      .filter((entry) => (filter === 'all' ? true : entry.status === filter));
    if (!filtered.length) {
      reviewEmpty && (reviewEmpty.hidden = false);
      return;
    }
    reviewEmpty && (reviewEmpty.hidden = true);
    filtered.forEach((entry) => {
      const item = document.createElement('li');
      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.append(
        createChip(`Prioritet ${priorityLabels[entry.priority] ?? entry.priority}`, `chip-priority-${entry.priority}`),
        createChip(
          entry.status === 'closed' ? 'Lukket' : entry.status === 'in-progress' ? 'Under arbeid' : 'Åpen',
          `chip-status-${entry.status}`
        ),
        createChip(reviewTypeLabels[entry.reviewType] ?? entry.reviewType, 'chip-flat')
      );
      const title = document.createElement('strong');
      title.textContent = entry.summary;
      const desc = document.createElement('p');
      desc.textContent = entry.actions || 'Ingen tiltak registrert ennå.';
      desc.className = 'timeline-description';
      const details = document.createElement('dl');
      [
        ['Dato', formatDate(entry.reviewDate)],
        ['Ansvarlig', entry.trainerName],
        ['Referanse', entry.memberRef],
        [
          'Sjekkliste',
          entry.checklist?.length
            ? entry.checklist
                .map((item) => {
                  if (item === 'equipment') return 'Utstyr';
                  if (item === 'cleanliness') return 'Renhold';
                  if (item === 'incident') return 'Hendelsesrapport';
                  return item;
                })
                .join(', ')
            : 'Ikke registrert',
        ],
      ].forEach(([term, value]) => {
        const dt = document.createElement('dt');
        dt.textContent = term;
        const dd = document.createElement('dd');
        dd.textContent = value;
        details.append(dt, dd);
      });
      item.append(meta, title, desc, details);
      reviewTimeline.append(item);
    });
  };
  const refreshReviews = async () => {
    try {
      const data = await request('/api/reviews');
      reviewData = Array.isArray(data) ? data : [];
      renderTimeline();
    } catch (error) {
      console.error('Kunne ikke hente reviews.', error);
      reviewFeedback && (reviewFeedback.textContent = error.message);
    }
  };
  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!reviewForm) return;
    const formData = new FormData(reviewForm);
    const checklist = formData.getAll('checklist');
    const payload = {
      reviewDate: formData.get('reviewDate') || new Date().toISOString().slice(0, 10),
      memberRef: String(formData.get('memberRef') ?? '').trim(),
      trainerName: String(formData.get('trainerName') ?? '').trim(),
      reviewType: String(formData.get('reviewType') ?? ''),
      priority: String(formData.get('priority') ?? 'medium'),
      status: String(formData.get('status') ?? 'open'),
      summary: String(formData.get('summary') ?? '').trim(),
      actions: String(formData.get('actions') ?? '').trim(),
      checklist,
      referenceCode: String(formData.get('memberRef') ?? '').trim(),
    };
    if (!payload.memberRef || !payload.summary) {
      reviewFeedback && (reviewFeedback.textContent = 'Fyll ut alle obligatoriske felt.');
      return;
    }
    try {
      await request('/api/reviews', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      reviewFeedback && (reviewFeedback.textContent = 'Gjennomgang lagret.');
      reviewForm.reset();
      setDefaultDate();
      await refreshReviews();
    } catch (error) {
      reviewFeedback && (reviewFeedback.textContent = error.message);
    }
  };
  const setDefaultDate = () => {
    if (!reviewDateInput) return;
    const today = new Date();
    const value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate()
    ).padStart(2, '0')}`;
    reviewDateInput.value = value;
  };
  const setDefaultMonth = () => {
    if (!paidThroughInput) return;
    const today = new Date();
    const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    paidThroughInput.value = month;
  };
  const hydrateProtectedData = async () => {
    if (isHydrated) return;
    isHydrated = true;
    setDefaultMonth();
    setDefaultDate();
    await Promise.all([refreshMemberLedger(), refreshReviews()]);
  };
  const applyAccessState = (granted) => {
    if (granted) {
      body.dataset.access = 'granted';
      guardedSections.forEach((section) => section.removeAttribute('hidden'));
      statusBadge && (statusBadge.textContent = 'Tilgang bekreftet');
      accessFeedback && (accessFeedback.textContent = 'Tilgang gitt for denne økten.');
      hydrateProtectedData();
    } else {
      body.dataset.access = 'denied';
      guardedSections.forEach((section) => section.setAttribute('hidden', 'true'));
      statusBadge && (statusBadge.textContent = 'Krever autorisasjon');
    }
  };
  const handleAccessSubmit = (event) => {
    event.preventDefault();
    const code = accessInput?.value.trim();
    if (!code) {
      accessFeedback && (accessFeedback.textContent = 'Skriv inn personalkoden.');
      return;
    }
    if (code === PASSCODE) {
      storeAccess();
      applyAccessState(true);
      accessForm?.reset();
    } else {
      accessFeedback &&
        (accessFeedback.textContent = 'Feil kode. Kontakt administrasjonen for å få riktig versjon.');
      applyAccessState(false);
    }
  };
  const toggleAccessVisibility = () => {
    if (!accessInput || !toggleCodeBtn) return;
    const isPassword = accessInput.getAttribute('type') === 'password';
    accessInput.setAttribute('type', isPassword ? 'text' : 'password');
    toggleCodeBtn.textContent = isPassword ? 'Skjul' : 'Vis';
    toggleCodeBtn.setAttribute('aria-pressed', String(isPassword));
  };
  toggleCodeBtn?.addEventListener('click', toggleAccessVisibility);
  accessForm?.addEventListener('submit', handleAccessSubmit);
  memberForm?.addEventListener('submit', handleMemberSubmit);
  reviewForm?.addEventListener('submit', handleReviewSubmit);
  statusFilter?.addEventListener('change', renderTimeline);
  memberSearch?.addEventListener('input', (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    memberFilter = event.target.value;
    renderMembers();
  });
  if (hasValidAccess()) {
    applyAccessState(true);
  } else {
    applyAccessState(false);
  }
}