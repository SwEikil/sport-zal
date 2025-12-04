 const navToggle = document.querySelector('.nav-toggle');
 const navLinks = document.querySelector('.nav-links');
 const navbar = document.querySelector('.navbar');
 const navAnchors = document.querySelectorAll('.nav-links a');
 const sections = document.querySelectorAll('main section');
const setNavState = (isOpen) => {
  if (!navToggle || !navLinks) return;
  navLinks.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Lukk menyen' : 'Åpne menyen');
};
if (navToggle && navLinks) {
  setNavState(false);
  navToggle.addEventListener('click', () => {
    const willOpen = !navLinks.classList.contains('open');
    setNavState(willOpen);
  });
  navLinks.addEventListener('click', (event) => {
    if (event.target instanceof HTMLAnchorElement && navLinks.classList.contains('open')) {
      setNavState(false);
    }
  });
}
 const highlightLink = (id) => {
    navAnchors.forEach((anchor) => {
      const isActive = anchor.getAttribute('href') === `#${id}`;
    anchor.classList.toggle('active', isActive);
  });
};
 if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
          highlightLink(entry.target.id);
        }
      });
    },
    { threshold: 0.45 }
  );
  sections.forEach((section) => observer.observe(section));
} else {
  highlightLink(sections[0]?.id ?? '');
}
 const toggleStickyNav = () => {
   if (!navbar) return;
  navbar.classList.toggle('is-sticky', window.scrollY > 80);
};
window.addEventListener('scroll', toggleStickyNav);
toggleStickyNav();
const memberForm = document.querySelector('#member-form');
const memberTableBody = document.querySelector('#member-table-body');
const memberSearch = document.querySelector('#member-search');
const memberFeedback = document.querySelector('#member-feedback');
const memberEmptyState = document.querySelector('#member-empty-state');
const paidThroughInput = document.querySelector('#paid-through');
const customerIdInput = document.querySelector('#customer-id');
const defaultMembers = [
  { customerId: '3001', firstName: 'Nora', lastName: 'Aas', paidThrough: '2026-02' },
  { customerId: '3012', firstName: 'Julian', lastName: 'Nilsen', paidThrough: '2025-12' },
  { customerId: '3055', firstName: 'Sara', lastName: 'Hauge', paidThrough: '2025-08' },
  { customerId: '3090', firstName: 'Markus', lastName: 'Solberg', paidThrough: '2025-05' },
  { customerId: '3122', firstName: 'Eira', lastName: 'Lie', paidThrough: '2026-04' },
];
const storageSupported = (() => {
  try {
    const testKey = '__sportzal__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch (error) {
    console.warn('Lokal lagring er ikke tilgjengelig, data lagres kun i økten.', error);
    return false;
  }
})();
const readStoredMembers = () => {
  if (!storageSupported) return null;
  try {
    const raw = window.localStorage.getItem('sportzal-member-ledger');
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Kunne ikke lese medlemstabellen.', error);
    return null;
  }
};
const persistMembers = (payload) => {
  if (!storageSupported) return;
  try {
    window.localStorage.setItem('sportzal-member-ledger', JSON.stringify(payload));
  } catch (error) {
    console.error('Kunne ikke lagre medlemstabellen.', error);
  }
};
const getMonthDate = (value) => {
  if (!value) return null;
  const [year, month] = value.split('-').map(Number);
  if (!year || !month) return null;
  return new Date(year, month - 1, 1);
};
const formatMonthLabel = (value) => {
  const date = getMonthDate(value);
  if (!date) return 'Ikke oppgitt';
  return date.toLocaleDateString('no-NO', {
    month: 'long',
    year: 'numeric',
  });
};
const describeStatus = (value) => {
  const date = getMonthDate(value);
  if (!date) {
    return { label: 'Ukjent', modifier: 'expired' };
  }
  const today = new Date();
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthsDiff =
    (date.getFullYear() - currentMonth.getFullYear()) * 12 +
    (date.getMonth() - currentMonth.getMonth());
  if (monthsDiff < 0) return { label: 'Utløpt', modifier: 'expired' };
  if (monthsDiff === 0) return { label: 'Ut denne måneden', modifier: 'soon' };
  if (monthsDiff === 1) return { label: 'Utløper neste mnd', modifier: 'soon' };
  return { label: 'Aktiv', modifier: 'ok' };
};
const sortByExpiry = (data) =>
  data.slice().sort((a, b) => {
    const aDate = getMonthDate(a.paidThrough)?.getTime() ?? 0;
    const bDate = getMonthDate(b.paidThrough)?.getTime() ?? 0;
    return aDate - bDate;
  });
if (memberForm && memberTableBody && memberEmptyState) {
  let members = readStoredMembers() ?? [...defaultMembers];
  let currentFilter = '';
  const setDefaultMonth = () => {
    if (!paidThroughInput) return;
    const today = new Date();
    const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    paidThroughInput.value = month;
  };
  const renderMembers = () => {
    const trimmedFilter = currentFilter.trim().toLowerCase();
    const normalizedFilter = trimmedFilter.normalize('NFKD');
    const filtered = sortByExpiry(
      members.filter((member) => {
        if (!trimmedFilter) return true;
        const haystack = `${member.customerId} ${member.firstName} ${member.lastName}`
          .toLowerCase()
          .normalize('NFKD');
        return haystack.includes(normalizedFilter);
      })
    );
    memberTableBody.innerHTML = '';
    if (!filtered.length) {
      memberEmptyState.hidden = false;
      return;
    }
    memberEmptyState.hidden = true;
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
  memberForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(memberForm);
    const payload = {
      customerId: String(formData.get('customerId') ?? '').trim(),
      firstName: String(formData.get('firstName') ?? '').trim(),
      lastName: String(formData.get('lastName') ?? '').trim(),
      paidThrough: String(formData.get('paidThrough') ?? '').trim(),
    };
    if (!payload.customerId || !payload.firstName || !payload.lastName || !payload.paidThrough) {
      memberFeedback && (memberFeedback.textContent = 'Fyll ut alle feltene for å lagre betalingen.');
      return;
    }
    const existingIndex = members.findIndex((member) => member.customerId === payload.customerId);
    const message =
      existingIndex >= 0
        ? `Oppdatert betaling for kunde #${payload.customerId}.`
        : `La til kunde #${payload.customerId}.`;
    if (existingIndex >= 0) {
      members[existingIndex] = payload;
    } else {
      members = [...members, payload];
    }
    persistMembers(members);
    renderMembers();
    memberFeedback && (memberFeedback.textContent = message);
    memberForm.reset();
    setDefaultMonth();
    customerIdInput?.focus();
  });
  memberSearch?.addEventListener('input', (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    currentFilter = event.target.value;
    renderMembers();
  });
  renderMembers();
  setDefaultMonth();
}