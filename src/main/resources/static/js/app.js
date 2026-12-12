const API_BASE = '/api/applications';

const STATUS_OPTIONS = [
    'APPLIED',
    'ASSESSMENT',
    'INTERVIEW',
    'OFFER',
    'REJECTED',
    'WITHDRAWN'
];

const state = {
    applications: [],
    statusFilter: '',
    searchQuery: '',
    deleteTargetId: null,
    searchTimer: null
};

// DOM Elements
const elements = {
    statTotal: document.getElementById('statTotal'),
    statApplied: document.getElementById('statApplied'),
    statAssessment: document.getElementById('statAssessment'),
    statInterview: document.getElementById('statInterview'),
    statOffer: document.getElementById('statOffer'),
    statRejected: document.getElementById('statRejected'),
    statCards: document.querySelectorAll('.stat-card'),

    searchInput: document.getElementById('searchInput'),
    statusFilter: document.getElementById('statusFilter'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    resultsCount: document.getElementById('resultsCount'),

    loadingState: document.getElementById('loadingState'),
    emptyState: document.getElementById('emptyState'),
    tableWrapper: document.getElementById('tableWrapper'),
    tableBody: document.getElementById('applicationsTableBody'),

    openAddModalBtn: document.getElementById('openAddModalBtn'),
    emptyAddBtn: document.getElementById('emptyAddBtn'),
    applicationModal: document.getElementById('applicationModal'),
    modalTitle: document.getElementById('modalTitle'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    cancelModalBtn: document.getElementById('cancelModalBtn'),
    applicationForm: document.getElementById('applicationForm'),
    formErrorBanner: document.getElementById('formErrorBanner'),
    saveApplicationBtn: document.getElementById('saveApplicationBtn'),

    applicationId: document.getElementById('applicationId'),
    companyName: document.getElementById('companyName'),
    jobTitle: document.getElementById('jobTitle'),
    jobType: document.getElementById('jobType'),
    location: document.getElementById('location'),
    salary: document.getElementById('salary'),
    status: document.getElementById('status'),
    applicationDate: document.getElementById('applicationDate'),
    interviewDate: document.getElementById('interviewDate'),
    jobUrl: document.getElementById('jobUrl'),
    notes: document.getElementById('notes'),

    detailsModal: document.getElementById('detailsModal'),
    detailsModalTitle: document.getElementById('detailsModalTitle'),
    detailsContent: document.getElementById('detailsContent'),
    closeDetailsBtn: document.getElementById('closeDetailsBtn'),
    closeDetailsFooterBtn: document.getElementById('closeDetailsFooterBtn'),

    deleteModal: document.getElementById('deleteModal'),
    deleteTargetName: document.getElementById('deleteTargetName'),
    closeDeleteBtn: document.getElementById('closeDeleteBtn'),
    cancelDeleteBtn: document.getElementById('cancelDeleteBtn'),
    confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),

    toast: document.getElementById('toast')
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    refreshDashboard();
});

function bindEvents() {
    elements.openAddModalBtn.addEventListener('click', () => openApplicationModal());
    elements.emptyAddBtn.addEventListener('click', () => openApplicationModal());
    elements.closeModalBtn.addEventListener('click', closeApplicationModal);
    elements.cancelModalBtn.addEventListener('click', closeApplicationModal);

    elements.applicationForm.addEventListener('submit', handleFormSubmit);

    elements.searchInput.addEventListener('input', (e) => {
        clearTimeout(state.searchTimer);
        state.searchTimer = setTimeout(() => {
            state.searchQuery = e.target.value.trim();
            updateFilterUI();
            loadApplications();
        }, 250);
    });

    elements.statusFilter.addEventListener('change', (e) => {
        state.statusFilter = e.target.value;
        updateFilterUI();
        loadApplications();
    });

    elements.statCards.forEach((card) => {
        card.addEventListener('click', () => {
            state.statusFilter = card.dataset.status || '';
            elements.statusFilter.value = state.statusFilter;
            updateFilterUI();
            loadApplications();
        });
    });

    elements.clearFiltersBtn.addEventListener('click', () => {
        state.statusFilter = '';
        state.searchQuery = '';
        elements.searchInput.value = '';
        elements.statusFilter.value = '';
        updateFilterUI();
        loadApplications();
    });

    elements.closeDetailsBtn.addEventListener('click', closeDetailsModal);
    elements.closeDetailsFooterBtn.addEventListener('click', closeDetailsModal);

    elements.closeDeleteBtn.addEventListener('click', closeDeleteModal);
    elements.cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    elements.confirmDeleteBtn.addEventListener('click', confirmDelete);

    // Close modals on backdrop click or Escape key
    [elements.applicationModal, elements.detailsModal, elements.deleteModal].forEach((backdrop) => {
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) {
                backdrop.classList.add('hidden');
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeApplicationModal();
            closeDetailsModal();
            closeDeleteModal();
        }
    });
}

async function refreshDashboard() {
    await Promise.all([loadStats(), loadApplications()]);
}

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/stats`);
        if (!response.ok) {
            throw new Error('Failed to load dashboard statistics');
        }
        const stats = await response.json();
        elements.statTotal.textContent = stats.total ?? 0;
        elements.statApplied.textContent = stats.applied ?? 0;
        elements.statAssessment.textContent = stats.assessment ?? 0;
        elements.statInterview.textContent = stats.interview ?? 0;
        elements.statOffer.textContent = stats.offer ?? 0;
        elements.statRejected.textContent = stats.rejected ?? 0;
    } catch (err) {
        showToast(err.message, true);
    }
}

async function loadApplications() {
    setLoading(true);
    try {
        const params = new URLSearchParams();
        if (state.statusFilter) {
            params.set('status', state.statusFilter);
        }
        if (state.searchQuery) {
            params.set('search', state.searchQuery);
        }
        const queryString = params.toString();
        const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Failed to load job applications');
        }

        state.applications = await response.json();
        renderApplications();
    } catch (err) {
        showToast(err.message, true);
    } finally {
        setLoading(false);
    }
}

function renderApplications() {
    const apps = state.applications;
    elements.resultsCount.textContent = `${apps.length} ${apps.length === 1 ? 'application' : 'applications'}`;

    if (apps.length === 0) {
        elements.tableWrapper.classList.add('hidden');
        elements.emptyState.classList.remove('hidden');
        elements.tableBody.innerHTML = '';
        return;
    }

    elements.emptyState.classList.add('hidden');
    elements.tableWrapper.classList.remove('hidden');

    elements.tableBody.innerHTML = apps.map((app) => {
        const safeUrl = sanitizeHttpUrl(app.jobUrl);
        const statusSelectHtml = `
            <select
                class="status-select status-${escapeHtml(app.status)}"
                aria-label="Change status for ${escapeHtml(app.companyName)}"
                data-action="status"
                data-id="${app.id}"
            >
                ${STATUS_OPTIONS.map((opt) => `
                    <option value="${opt}" ${opt === app.status ? 'selected' : ''}>${opt}</option>
                `).join('')}
            </select>
        `;

        return `
            <tr>
                <td>
                    <div class="company-name">${escapeHtml(app.companyName)}</div>
                    <div class="job-title">${escapeHtml(app.jobTitle)}</div>
                </td>
                <td>
                    <div class="meta-primary">${escapeHtml(app.jobType || '—')}</div>
                    <div class="meta-secondary">${escapeHtml(app.location || 'Unspecified')}</div>
                </td>
                <td>${formatSalary(app.salary)}</td>
                <td>${formatDate(app.applicationDate)}</td>
                <td>${app.interviewDate ? formatDate(app.interviewDate) : '<span class="meta-secondary">—</span>'}</td>
                <td>${statusSelectHtml}</td>
                <td class="actions-col">
                    <div class="row-actions">
                        <button type="button" class="action-btn" data-action="view" data-id="${app.id}">Details</button>
                        ${safeUrl ? `<a class="action-btn" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">Link</a>` : ''}
                        <button type="button" class="action-btn" data-action="edit" data-id="${app.id}">Edit</button>
                        <button type="button" class="action-btn action-btn-danger" data-action="delete" data-id="${app.id}">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    attachRowHandlers();
}

function attachRowHandlers() {
    elements.tableBody.querySelectorAll('[data-action="status"]').forEach((select) => {
        select.addEventListener('change', async (e) => {
            const id = Number(e.target.dataset.id);
            const newStatus = e.target.value;
            await updateApplicationStatus(id, newStatus);
        });
    });

    elements.tableBody.querySelectorAll('button[data-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.id);
            const action = btn.dataset.action;
            const app = state.applications.find((item) => item.id === id);
            if (!app) {
                return;
            }
            if (action === 'view') {
                openDetailsModal(app);
            } else if (action === 'edit') {
                openApplicationModal(app);
            } else if (action === 'delete') {
                openDeleteModal(app);
            }
        });
    });
}

async function updateApplicationStatus(id, status) {
    try {
        const response = await fetch(`${API_BASE}/${id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        if (!response.ok) {
            throw new Error(await extractErrorMessage(response));
        }
        showToast(`Status updated to ${status}`);
        await refreshDashboard();
    } catch (err) {
        showToast(err.message, true);
        await loadApplications();
    }
}

function openApplicationModal(app = null) {
    hideFormError();
    elements.applicationForm.reset();

    if (app) {
        elements.modalTitle.textContent = 'Edit Job Application';
        elements.saveApplicationBtn.textContent = 'Update Application';
        elements.applicationId.value = app.id;
        elements.companyName.value = app.companyName || '';
        elements.jobTitle.value = app.jobTitle || '';
        elements.jobType.value = app.jobType || '';
        elements.location.value = app.location || '';
        elements.salary.value = app.salary ?? '';
        elements.status.value = app.status || 'APPLIED';
        elements.applicationDate.value = app.applicationDate || getTodayIso();
        elements.interviewDate.value = app.interviewDate || '';
        elements.jobUrl.value = app.jobUrl || '';
        elements.notes.value = app.notes || '';
    } else {
        elements.modalTitle.textContent = 'Add Job Application';
        elements.saveApplicationBtn.textContent = 'Save Application';
        elements.applicationId.value = '';
        elements.status.value = 'APPLIED';
        elements.applicationDate.value = getTodayIso();
    }

    elements.applicationModal.classList.remove('hidden');
    elements.companyName.focus();
}

function closeApplicationModal() {
    elements.applicationModal.classList.add('hidden');
}

async function handleFormSubmit(e) {
    e.preventDefault();
    hideFormError();

    const id = elements.applicationId.value;
    const payload = {
        companyName: elements.companyName.value.trim(),
        jobTitle: elements.jobTitle.value.trim(),
        jobType: elements.jobType.value || null,
        location: elements.location.value.trim() || null,
        salary: elements.salary.value ? Number(elements.salary.value) : null,
        applicationDate: elements.applicationDate.value,
        status: elements.status.value,
        jobUrl: elements.jobUrl.value.trim() || null,
        interviewDate: elements.interviewDate.value || null,
        notes: elements.notes.value.trim() || null
    };

    if (!payload.companyName || !payload.jobTitle || !payload.applicationDate) {
        showFormError('Please fill in all required fields (Company Name, Job Title, and Application Date).');
        return;
    }

    elements.saveApplicationBtn.disabled = true;
    try {
        const isEdit = Boolean(id);
        const url = isEdit ? `${API_BASE}/${id}` : API_BASE;
        const method = isEdit ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(await extractErrorMessage(response));
        }

        closeApplicationModal();
        showToast(isEdit ? 'Application updated successfully' : 'Application added successfully');
        await refreshDashboard();
    } catch (err) {
        showFormError(err.message);
    } finally {
        elements.saveApplicationBtn.disabled = false;
    }
}

function openDetailsModal(app) {
    const safeUrl = sanitizeHttpUrl(app.jobUrl);
    elements.detailsModalTitle.textContent = `${app.companyName} — ${app.jobTitle}`;
    elements.detailsContent.innerHTML = `
        <div class="detail-row">
            <span class="detail-label">Status</span>
            <div><span class="badge status-${escapeHtml(app.status)}">${escapeHtml(app.status)}</span></div>
        </div>
        <div class="detail-row">
            <span class="detail-label">Job Type &amp; Location</span>
            <span>${escapeHtml(app.jobType || '—')} • ${escapeHtml(app.location || 'Unspecified')}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Salary</span>
            <span>${formatSalary(app.salary)}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Application Date</span>
            <span>${formatDate(app.applicationDate)}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Interview Date</span>
            <span>${app.interviewDate ? formatDate(app.interviewDate) : 'Not scheduled'}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Job Posting URL</span>
            <span>${safeUrl ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(safeUrl)}</a>` : 'Not provided'}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Notes</span>
            <div class="detail-notes">${escapeHtml(app.notes || 'No notes added yet.')}</div>
        </div>
    `;
    elements.detailsModal.classList.remove('hidden');
}

function closeDetailsModal() {
    elements.detailsModal.classList.add('hidden');
}

function openDeleteModal(app) {
    state.deleteTargetId = app.id;
    elements.deleteTargetName.textContent = `${app.companyName} (${app.jobTitle})`;
    elements.deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
    state.deleteTargetId = null;
    elements.deleteModal.classList.add('hidden');
}

async function confirmDelete() {
    if (!state.deleteTargetId) {
        return;
    }
    elements.confirmDeleteBtn.disabled = true;
    try {
        const response = await fetch(`${API_BASE}/${state.deleteTargetId}`, {
            method: 'DELETE'
        });
        if (!response.ok) {
            throw new Error(await extractErrorMessage(response));
        }
        closeDeleteModal();
        showToast('Application deleted');
        await refreshDashboard();
    } catch (err) {
        showToast(err.message, true);
    } finally {
        elements.confirmDeleteBtn.disabled = false;
    }
}

function updateFilterUI() {
    const hasFilters = Boolean(state.statusFilter || state.searchQuery);
    elements.clearFiltersBtn.classList.toggle('hidden', !hasFilters);

    elements.statCards.forEach((card) => {
        const cardStatus = card.dataset.status || '';
        card.classList.toggle('active', cardStatus === state.statusFilter);
    });
}

function setLoading(isLoading) {
    elements.loadingState.classList.toggle('hidden', !isLoading);
    if (isLoading) {
        elements.tableWrapper.classList.add('hidden');
        elements.emptyState.classList.add('hidden');
    }
}

function showFormError(message) {
    elements.formErrorBanner.textContent = message;
    elements.formErrorBanner.classList.remove('hidden');
}

function hideFormError() {
    elements.formErrorBanner.textContent = '';
    elements.formErrorBanner.classList.add('hidden');
}

let toastTimer = null;
function showToast(message, isError = false) {
    elements.toast.textContent = message;
    elements.toast.classList.toggle('toast-error', isError);
    elements.toast.classList.remove('hidden');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        elements.toast.classList.add('hidden');
    }, 3200);
}

async function extractErrorMessage(response) {
    try {
        const data = await response.json();
        if (data.fieldErrors) {
            const firstError = Object.values(data.fieldErrors)[0];
            if (firstError) {
                return firstError;
            }
        }
        return data.message || `Request failed (${response.status})`;
    } catch {
        return `Request failed (${response.status})`;
    }
}

function formatSalary(salary) {
    if (salary === null || salary === undefined || salary === '') {
        return '<span class="meta-secondary">—</span>';
    }
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(Number(salary));
}

function formatDate(isoDate) {
    if (!isoDate) {
        return '—';
    }
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function getTodayIso() {
    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offsetMs).toISOString().split('T')[0];
}

function sanitizeHttpUrl(url) {
    if (!url) {
        return '';
    }
    try {
        const parsed = new URL(url);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.href;
        }
    } catch {
        return '';
    }
    return '';
}

function escapeHtml(value) {
    if (value === null || value === undefined) {
        return '';
    }
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
