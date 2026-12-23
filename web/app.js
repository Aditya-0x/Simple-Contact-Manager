/**
 * Recall - Frontend Logic
 * Implements state management, accessible controls, validation, import/export, and REST API integration.
 */

// Application State
const state = {
    contacts: [],
    searchQuery: '',
    selectedTag: null,
    sortOption: 'fav-first',
    theme: 'dark'
};

// UI Elements
const elements = {
    contactsGrid: document.getElementById('contacts-grid'),
    emptyState: document.getElementById('empty-state'),
    searchInput: document.getElementById('search-input'),
    sortSelect: document.getElementById('sort-select'),
    openAddBtn: document.getElementById('open-add-btn'),
    emptyStateBtn: document.getElementById('empty-state-btn'),
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    themeToggleIcon: document.getElementById('theme-toggle-icon'),
    tagsSidebarList: document.getElementById('tags-sidebar-list'),
    clearTagFilter: document.getElementById('clear-tag-filter'),

    // Stats
    statTotal: document.getElementById('stat-total'),
    statFavorites: document.getElementById('stat-favorites'),

    // Contact Modal
    contactModal: document.getElementById('contact-modal'),
    modalTitle: document.getElementById('modal-title'),
    contactForm: document.getElementById('contact-form'),
    contactId: document.getElementById('contact-id'),
    formName: document.getElementById('form-name'),
    formPhone: document.getElementById('form-phone'),
    formEmail: document.getElementById('form-email'),
    formCompany: document.getElementById('form-company'),
    formTags: document.getElementById('form-tags'),
    formFavorite: document.getElementById('form-favorite'),
    saveBtnText: document.getElementById('save-btn-text'),
    cancelModalBtn: document.getElementById('cancel-modal-btn'),
    closeModalBtn: document.getElementById('close-modal-btn'),

    // Delete Modal
    deleteModal: document.getElementById('delete-modal'),
    deleteContactName: document.getElementById('delete-contact-name'),
    confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
    cancelDeleteBtn: document.getElementById('cancel-delete-btn'),
    closeDeleteModalBtn: document.getElementById('close-delete-modal-btn'),

    // Duplicate Modal
    duplicateModal: document.getElementById('duplicate-modal'),
    duplicateModalText: document.getElementById('duplicate-modal-text'),
    confirmDuplicateBtn: document.getElementById('confirm-duplicate-btn'),
    cancelDuplicateBtn: document.getElementById('cancel-duplicate-btn'),
    closeDuplicateModalBtn: document.getElementById('close-duplicate-modal-btn'),

    // Toast Container
    toastContainer: document.getElementById('toast-container'),

    // Mobile Navigation
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    mobileAddBtn: document.getElementById('mobile-add-btn'),
    sidebar: document.querySelector('.sidebar'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    contentBody: document.querySelector('.content-body'),

    // Import / Export Controls
    exportTriggerBtn: document.getElementById('export-trigger-btn'),
    exportDropdownMenu: document.getElementById('export-dropdown-menu'),
    exportCsvBtn: document.getElementById('export-csv-btn'),
    exportJsonBtn: document.getElementById('export-json-btn'),
    exportVcfBtn: document.getElementById('export-vcf-btn'),
    importBtn: document.getElementById('import-btn'),
    importFileInput: document.getElementById('import-file-input'),

    // Avatar Controls
    avatarPresetsGrid: document.getElementById('avatar-presets-grid'),
    formAvatarUpload: document.getElementById('form-avatar-upload'),
    clearAvatarBtn: document.getElementById('clear-avatar-btn'),
    avatarFilename: document.getElementById('avatar-filename'),
    formAvatarValue: document.getElementById('form-avatar-value'),

    // Detail Workspace
    emptyDetailState: document.getElementById('empty-detail-state'),
    detailDrawer: document.getElementById('detail-drawer'),
    closeDrawerBtn: document.getElementById('close-drawer-btn'),
    drawerFavBtn: document.getElementById('drawer-fav-btn'),
    workspaceEditBtn: document.getElementById('workspace-edit-btn'),
    workspaceDeleteBtn: document.getElementById('workspace-delete-btn'),
    drawerEmailBtn: document.getElementById('drawer-email-btn'),
    drawerCallBtn: document.getElementById('drawer-call-btn'),
    drawerAvatar: document.getElementById('drawer-avatar'),
    drawerName: document.getElementById('drawer-name'),
    drawerCompany: document.getElementById('drawer-company'),
    drawerDate: document.getElementById('drawer-date'),
    drawerPhone: document.getElementById('drawer-phone'),
    drawerEmail: document.getElementById('drawer-email'),
    drawerTagsWrap: document.getElementById('drawer-tags-wrap'),
    drawerNotesInput: document.getElementById('drawer-notes-input'),
    notesStatus: document.getElementById('notes-status'),
    drawerQrBtn: document.getElementById('drawer-qr-btn'),

    // Tag Manager Modal
    tagManagerModal: document.getElementById('tag-manager-modal'),
    closeTagModalBtn: document.getElementById('close-tag-modal-btn'),
    closeTagManagerBtn: document.getElementById('close-tag-manager-btn'),
    openTagManagerBtn: document.getElementById('open-tag-manager-btn'),
    tagManagerList: document.getElementById('tag-manager-list'),

    // Analytics Modal
    analyticsModal: document.getElementById('analytics-modal'),
    closeAnalyticsModalBtn: document.getElementById('close-analytics-modal-btn'),
    closeAnalyticsBtn: document.getElementById('close-analytics-btn'),
    openAnalyticsBtn: document.getElementById('open-analytics-btn'),
    analyticsRingBar: document.getElementById('analytics-ring-bar'),
    analyticsFavPercent: document.getElementById('analytics-fav-percent'),
    analyticsFavText: document.getElementById('analytics-fav-text'),
    analyticsCompanyList: document.getElementById('analytics-company-list'),
    analyticsTagList: document.getElementById('analytics-tag-list'),

    // QR Modal
    qrModal: document.getElementById('qr-modal'),
    closeQrModalBtn: document.getElementById('close-qr-modal-btn'),
    closeQrBtn: document.getElementById('close-qr-btn'),
    qrCodeImg: document.getElementById('qr-code-img'),
    qrContactName: document.getElementById('qr-contact-name')
};

// Modal & Detail State
let activeDeleteId = null;
let duplicatePendingData = null;
let duplicatePendingId = null;
let activeDetailContact = null;
let notesSaveTimeout = null;
let pendingNotesContact = null;

const AVATAR_PRESETS = [
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Jack',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Buddy',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Luna',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Buster',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Milo'
];

// Matches backend InputValidator.java
const EMAIL_REGEX = /^[a-zA-Z0-9_+&*-]+(?:\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,63}$/;
const PHONE_REGEX = /^\+?[0-9\s\-\(\)]{7,20}$/;

/* ==========================================================================
   Initialization & Event Listeners
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    elements.sortSelect.value = state.sortOption;
    renderAvatarPresets();
    setupEventListeners();
    loadContacts();
});

function setupEventListeners() {
    elements.searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        render();
    });

    elements.sortSelect.addEventListener('change', (e) => {
        state.sortOption = e.target.value;
        render();
    });

    elements.clearTagFilter.addEventListener('click', () => {
        state.selectedTag = null;
        render();
    });

    if (elements.themeToggleBtn) {
        elements.themeToggleBtn.addEventListener('click', toggleTheme);
    }

    // Mobile Menu
    if (elements.mobileMenuBtn) {
        elements.mobileMenuBtn.addEventListener('click', () => {
            elements.sidebar.classList.add('mobile-open');
            elements.sidebarBackdrop.classList.add('show');
        });
    }
    if (elements.sidebarBackdrop) {
        elements.sidebarBackdrop.addEventListener('click', closeMobileSidebar);
    }
    if (elements.mobileAddBtn) {
        elements.mobileAddBtn.addEventListener('click', () => openContactModal());
    }

    // Export Dropdown
    if (elements.exportTriggerBtn && elements.exportDropdownMenu) {
        elements.exportTriggerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = elements.exportDropdownMenu.classList.toggle('show');
            elements.exportTriggerBtn.setAttribute('aria-expanded', String(isOpen));
        });
        document.addEventListener('click', () => closeExportDropdown());
    }

    if (elements.exportCsvBtn) {
        elements.exportCsvBtn.addEventListener('click', () => {
            exportContactsAsCSV();
            closeExportDropdown();
        });
    }
    if (elements.exportJsonBtn) {
        elements.exportJsonBtn.addEventListener('click', () => {
            exportContactsAsJSON();
            closeExportDropdown();
        });
    }
    if (elements.exportVcfBtn) {
        elements.exportVcfBtn.addEventListener('click', () => {
            exportContactsAsVCF();
            closeExportDropdown();
        });
    }

    // Import
    if (elements.importBtn && elements.importFileInput) {
        elements.importBtn.addEventListener('click', () => elements.importFileInput.click());
        elements.importFileInput.addEventListener('change', handleImportFile);
    }

    // Detail Workspace Actions
    if (elements.closeDrawerBtn) elements.closeDrawerBtn.addEventListener('click', closeDetailDrawer);
    if (elements.drawerFavBtn) {
        elements.drawerFavBtn.addEventListener('click', () => {
            if (activeDetailContact) toggleFavorite(activeDetailContact.id);
        });
    }
    if (elements.workspaceEditBtn) {
        elements.workspaceEditBtn.addEventListener('click', () => {
            if (activeDetailContact) openContactModal(activeDetailContact);
        });
    }
    if (elements.workspaceDeleteBtn) {
        elements.workspaceDeleteBtn.addEventListener('click', () => {
            if (activeDetailContact) confirmDelete(activeDetailContact.id, activeDetailContact.name);
        });
    }
    if (elements.drawerEmailBtn) {
        elements.drawerEmailBtn.addEventListener('click', () => {
            if (activeDetailContact && activeDetailContact.email) {
                window.location.href = `mailto:${encodeURIComponent(activeDetailContact.email)}`;
            }
        });
    }
    if (elements.drawerCallBtn) {
        elements.drawerCallBtn.addEventListener('click', () => {
            if (activeDetailContact && activeDetailContact.phoneNumber) {
                window.location.href = `tel:${activeDetailContact.phoneNumber.replace(/[^\d+]/g, '')}`;
            }
        });
    }
    if (elements.drawerNotesInput) {
        elements.drawerNotesInput.addEventListener('input', queueNotesSave);
    }
    if (elements.drawerQrBtn) {
        elements.drawerQrBtn.addEventListener('click', () => {
            if (activeDetailContact) openQrCodeModal(activeDetailContact);
        });
    }

    // Avatar Upload
    if (elements.formAvatarUpload) {
        elements.formAvatarUpload.addEventListener('change', handleAvatarFileUpload);
    }
    if (elements.clearAvatarBtn) {
        elements.clearAvatarBtn.addEventListener('click', clearFormAvatar);
    }

    // Tag Manager Modal
    if (elements.openTagManagerBtn) elements.openTagManagerBtn.addEventListener('click', openTagManagerModal);
    if (elements.closeTagModalBtn) elements.closeTagModalBtn.addEventListener('click', closeTagManagerModal);
    if (elements.closeTagManagerBtn) elements.closeTagManagerBtn.addEventListener('click', closeTagManagerModal);

    // Analytics Modal
    if (elements.openAnalyticsBtn) elements.openAnalyticsBtn.addEventListener('click', openAnalyticsModal);
    if (elements.closeAnalyticsModalBtn) elements.closeAnalyticsModalBtn.addEventListener('click', closeAnalyticsModal);
    if (elements.closeAnalyticsBtn) elements.closeAnalyticsBtn.addEventListener('click', closeAnalyticsModal);

    // QR Code Modal
    if (elements.closeQrModalBtn) elements.closeQrModalBtn.addEventListener('click', closeQrCodeModal);
    if (elements.closeQrBtn) elements.closeQrBtn.addEventListener('click', closeQrCodeModal);

    // Add / Confirm Modals
    elements.openAddBtn.addEventListener('click', () => openContactModal());
    elements.emptyStateBtn.addEventListener('click', () => openContactModal());
    elements.closeModalBtn.addEventListener('click', closeContactModal);
    elements.cancelModalBtn.addEventListener('click', closeContactModal);
    elements.closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
    elements.cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    elements.closeDuplicateModalBtn.addEventListener('click', closeDuplicateModal);
    elements.cancelDuplicateBtn.addEventListener('click', closeDuplicateModal);

    // Backdrop click to close modals
    [
        [elements.contactModal, closeContactModal],
        [elements.deleteModal, closeDeleteModal],
        [elements.duplicateModal, closeDuplicateModal],
        [elements.tagManagerModal, closeTagManagerModal],
        [elements.analyticsModal, closeAnalyticsModal],
        [elements.qrModal, closeQrCodeModal]
    ].forEach(([backdrop, handler]) => {
        if (backdrop) {
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) handler();
            });
        }
    });

    // Form & Dialog Actions
    elements.contactForm.addEventListener('submit', handleFormSubmit);
    elements.confirmDeleteBtn.addEventListener('click', executeDelete);
    elements.confirmDuplicateBtn.addEventListener('click', executeDuplicateSave);

    // Voice Search
    const micBtn = document.getElementById('mic-search-btn');
    if (micBtn) {
        micBtn.addEventListener('click', () => {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                elements.searchInput.focus();
                showToast('Voice Search Unavailable', 'Speech recognition is not supported in this browser.', 'info');
                return;
            }
            const recognition = new SpeechRecognition();
            recognition.onstart = () => showToast('Voice Search', 'Listening...', 'info');
            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                elements.searchInput.value = transcript;
                state.searchQuery = transcript;
                render();
            };
            recognition.onerror = () => showToast('Voice Search', 'Could not capture audio.', 'error');
            recognition.start();
        });
    }

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            elements.searchInput.focus();
        } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
            e.preventDefault();
            openContactModal();
        } else if (e.key === 'Escape') {
            closeExportDropdown();
            if (elements.qrModal.style.display === 'flex') closeQrCodeModal();
            else if (elements.duplicateModal.style.display === 'flex') closeDuplicateModal();
            else if (elements.deleteModal.style.display === 'flex') closeDeleteModal();
            else if (elements.contactModal.style.display === 'flex') closeContactModal();
            else if (elements.tagManagerModal.style.display === 'flex') closeTagManagerModal();
            else if (elements.analyticsModal.style.display === 'flex') closeAnalyticsModal();
            else if (elements.sidebar.classList.contains('mobile-open')) closeMobileSidebar();
            else if (document.activeElement === elements.searchInput) elements.searchInput.blur();
        }
    });

    // Real-time Validation
    elements.formName.addEventListener('input', () => validateField('name'));
    elements.formPhone.addEventListener('input', () => validateField('phone'));
    elements.formEmail.addEventListener('input', () => validateField('email'));
}

function closeExportDropdown() {
    if (elements.exportDropdownMenu) elements.exportDropdownMenu.classList.remove('show');
    if (elements.exportTriggerBtn) elements.exportTriggerBtn.setAttribute('aria-expanded', 'false');
}

function closeMobileSidebar() {
    if (elements.sidebar) elements.sidebar.classList.remove('mobile-open');
    if (elements.sidebarBackdrop) elements.sidebarBackdrop.classList.remove('show');
}

/* ==========================================================================
   API Communications
   ========================================================================== */
async function loadContacts() {
    try {
        const response = await fetch('/api/contacts');
        if (!response.ok) throw new Error('Failed to retrieve contacts.');
        const data = await response.json();
        state.contacts = Array.isArray(data) ? data.map(normalizeContact) : [];

        if (activeDetailContact) {
            const refreshed = state.contacts.find(c => c.id === activeDetailContact.id);
            if (refreshed) {
                populateDetailWorkspace(refreshed);
            } else {
                resetDetailWorkspace();
            }
        }
        render();
    } catch (err) {
        showToast('System Error', 'Could not load contacts from server.', 'error');
        console.error(err);
    }
}

function normalizeContact(c) {
    return {
        id: c.id || '',
        name: c.name || '',
        phoneNumber: c.phoneNumber || '',
        email: c.email || '',
        company: c.company || '',
        tags: Array.isArray(c.tags) ? c.tags : [],
        isFavorite: Boolean(c.isFavorite ?? c.favorite),
        notes: c.notes || '',
        avatar: c.avatar || '',
        dateAdded: c.dateAdded || ''
    };
}

async function saveContact(contactData, id = null, force = false) {
    const url = id
        ? `/api/contacts/${encodeURIComponent(id)}${force ? '?force=true' : ''}`
        : `/api/contacts${force ? '?force=true' : ''}`;
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(contactData)
        });

        if (response.status === 409) {
            const errData = await response.json();
            showDuplicateWarning(errData.message, contactData, id);
            return;
        }

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error || 'Failed to save contact.');
        }

        const savedContact = normalizeContact(await response.json());

        if (id) {
            state.contacts = state.contacts.map(c => c.id === id ? savedContact : c);
            if (activeDetailContact && activeDetailContact.id === id) {
                populateDetailWorkspace(savedContact);
            }
            showToast('Success', `${savedContact.name} updated successfully!`, 'success');
        } else {
            state.contacts.push(savedContact);
            populateDetailWorkspace(savedContact);
            showToast('Success', `${savedContact.name} created successfully!`, 'success');
        }

        closeContactModal();
        render();
    } catch (err) {
        showToast('Operation Failed', err.message, 'error');
        console.error(err);
    }
}

async function toggleFavorite(id) {
    try {
        const response = await fetch(`/api/contacts/${encodeURIComponent(id)}/favorite`, { method: 'POST' });
        if (!response.ok) throw new Error('Failed to update favorite status.');
        const updatedContact = normalizeContact(await response.json());

        state.contacts = state.contacts.map(c => c.id === id ? updatedContact : c);
        if (activeDetailContact && activeDetailContact.id === id) {
            activeDetailContact = updatedContact;
            syncDetailFavoriteButton(updatedContact.isFavorite);
        }

        render();
        const statusText = updatedContact.isFavorite ? 'added to favorites' : 'removed from favorites';
        showToast('Favorite Updated', `${updatedContact.name} ${statusText}.`, 'info');
    } catch (err) {
        showToast('Error', err.message, 'error');
        console.error(err);
    }
}

async function executeDelete() {
    if (!activeDeleteId) return;
    const deleteId = activeDeleteId;
    try {
        const response = await fetch(`/api/contacts/${encodeURIComponent(deleteId)}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete contact.');

        const deletedContact = state.contacts.find(c => c.id === deleteId);
        state.contacts = state.contacts.filter(c => c.id !== deleteId);

        if (activeDetailContact && activeDetailContact.id === deleteId) {
            if (notesSaveTimeout) {
                clearTimeout(notesSaveTimeout);
                notesSaveTimeout = null;
                pendingNotesContact = null;
            }
            resetDetailWorkspace();
            if (elements.contentBody) elements.contentBody.classList.remove('mobile-detail-open');
        }

        showToast('Contact Deleted', `${deletedContact ? deletedContact.name : 'Contact'} was deleted.`, 'success');
        closeDeleteModal();
        render();
    } catch (err) {
        showToast('Delete Failed', err.message, 'error');
        console.error(err);
    }
}

/* ==========================================================================
   Modals Control
   ========================================================================== */
function openContactModal(contact = null) {
    clearValidationErrors();
    elements.contactForm.reset();

    if (contact) {
        elements.modalTitle.textContent = 'Edit Contact';
        elements.saveBtnText.textContent = 'Save Changes';
        elements.contactId.value = contact.id;
        elements.formName.value = contact.name;
        elements.formPhone.value = contact.phoneNumber;
        elements.formEmail.value = contact.email;
        elements.formCompany.value = contact.company;
        elements.formTags.value = (contact.tags || []).join(', ');
        elements.formFavorite.checked = Boolean(contact.isFavorite);

        elements.formAvatarValue.value = contact.avatar || '';
        if (contact.avatar) {
            if (AVATAR_PRESETS.includes(contact.avatar)) {
                selectPresetAvatar(contact.avatar);
            } else {
                clearPresetSelection();
                elements.avatarFilename.textContent = 'Custom image selected';
                elements.clearAvatarBtn.style.display = 'inline-flex';
            }
        } else {
            clearFormAvatar();
        }
    } else {
        elements.modalTitle.textContent = 'Create Contact';
        elements.saveBtnText.textContent = 'Create Contact';
        elements.contactId.value = '';
        elements.formFavorite.checked = false;
        clearFormAvatar();
    }

    elements.contactModal.style.display = 'flex';
    elements.formName.focus();
}

function closeContactModal() {
    elements.contactModal.style.display = 'none';
}

function confirmDelete(id, name) {
    activeDeleteId = id;
    elements.deleteContactName.textContent = name;
    elements.deleteModal.style.display = 'flex';
    elements.cancelDeleteBtn.focus();
}

function closeDeleteModal() {
    elements.deleteModal.style.display = 'none';
    activeDeleteId = null;
}

function showDuplicateWarning(message, contactData, id) {
    duplicatePendingData = contactData;
    duplicatePendingId = id;
    elements.duplicateModalText.textContent = message;
    elements.duplicateModal.style.display = 'flex';
    elements.cancelDuplicateBtn.focus();
}

function closeDuplicateModal() {
    elements.duplicateModal.style.display = 'none';
    duplicatePendingData = null;
    duplicatePendingId = null;
}

function executeDuplicateSave() {
    if (!duplicatePendingData) return;
    const data = duplicatePendingData;
    const id = duplicatePendingId;
    closeDuplicateModal();
    saveContact(data, id, true);
}

/* ==========================================================================
   Input Form Validations
   ========================================================================== */
function validateField(fieldName) {
    const errorEl = document.getElementById(`error-${fieldName}`);

    if (fieldName === 'name') {
        const val = elements.formName.value.trim();
        if (val.length === 0) {
            errorEl.textContent = 'Contact name cannot be empty.';
            return false;
        }
        errorEl.textContent = '';
        return true;
    }

    if (fieldName === 'phone') {
        const val = elements.formPhone.value.trim();
        if (val.length === 0) {
            errorEl.textContent = 'Phone number is required.';
            return false;
        }
        if (!PHONE_REGEX.test(val)) {
            errorEl.textContent = 'Invalid characters. Use numbers, dashes, spaces or parentheses.';
            return false;
        }
        const digits = val.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) {
            errorEl.textContent = `Must contain 7 to 15 digits (currently ${digits.length}).`;
            return false;
        }
        errorEl.textContent = '';
        return true;
    }

    if (fieldName === 'email') {
        const val = elements.formEmail.value.trim();
        if (val.length === 0) {
            errorEl.textContent = 'Email address is required.';
            return false;
        }
        if (!EMAIL_REGEX.test(val)) {
            errorEl.textContent = 'Please enter a valid email format (e.g. name@domain.com).';
            return false;
        }
        errorEl.textContent = '';
        return true;
    }

    return true;
}

function clearValidationErrors() {
    ['name', 'phone', 'email', 'company', 'tags'].forEach(field => {
        const el = document.getElementById(`error-${field}`);
        if (el) el.textContent = '';
    });
}

function handleFormSubmit(e) {
    e.preventDefault();

    const isNameValid = validateField('name');
    const isPhoneValid = validateField('phone');
    const isEmailValid = validateField('email');

    if (!isNameValid || !isPhoneValid || !isEmailValid) {
        showToast('Validation Error', 'Please check validation errors in the form.', 'error');
        return;
    }

    const tags = elements.formTags.value
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

    const id = elements.contactId.value || null;
    const existing = id ? state.contacts.find(c => c.id === id) : null;

    const contactData = {
        name: elements.formName.value.trim(),
        phoneNumber: elements.formPhone.value.trim(),
        email: elements.formEmail.value.trim(),
        company: elements.formCompany.value.trim(),
        tags,
        isFavorite: elements.formFavorite.checked,
        avatar: elements.formAvatarValue.value || '',
        notes: existing ? existing.notes : '',
        dateAdded: existing ? existing.dateAdded : ''
    };

    saveContact(contactData, id);
}

/* ==========================================================================
   Rendering
   ========================================================================== */
function render() {
    let filtered = [...state.contacts];

    if (state.selectedTag) {
        filtered = filtered.filter(c => c.tags.includes(state.selectedTag));
        elements.clearTagFilter.style.display = 'inline-block';
    } else {
        elements.clearTagFilter.style.display = 'none';
    }

    if (state.searchQuery.trim().length > 0) {
        const query = state.searchQuery.trim().toLowerCase();
        const isPhoneLike = /^[+0-9\s\-\(\)]+$/.test(query);
        const queryDigits = isPhoneLike ? query.replace(/\D/g, '') : '';
        filtered = filtered.filter(c => {
            const phoneDigits = c.phoneNumber.replace(/\D/g, '');
            return c.name.toLowerCase().includes(query)
                || c.phoneNumber.toLowerCase().includes(query)
                || (queryDigits.length > 0 && phoneDigits.includes(queryDigits))
                || c.email.toLowerCase().includes(query)
                || c.company.toLowerCase().includes(query)
                || c.notes.toLowerCase().includes(query)
                || c.tags.some(tag => tag.toLowerCase().includes(query));
        });
    }

    if (state.sortOption === 'name-asc') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sortOption === 'name-desc') {
        filtered.sort((a, b) => b.name.localeCompare(a.name));
    } else {
        filtered.sort((a, b) => {
            if (a.isFavorite && !b.isFavorite) return -1;
            if (!a.isFavorite && b.isFavorite) return 1;
            return a.name.localeCompare(b.name);
        });
    }

    const totalCount = state.contacts.length;
    const favoriteCount = state.contacts.filter(c => c.isFavorite).length;
    if (elements.statTotal) elements.statTotal.textContent = String(totalCount);
    if (elements.statFavorites) elements.statFavorites.textContent = String(favoriteCount);

    renderSidebarTags();

    if (activeDetailContact) {
        elements.detailDrawer.style.display = 'flex';
        elements.emptyDetailState.style.display = 'none';
    } else {
        elements.detailDrawer.style.display = 'none';
        elements.emptyDetailState.style.display = 'flex';
    }

    elements.contactsGrid.innerHTML = '';
    if (filtered.length === 0) {
        elements.contactsGrid.style.display = 'none';
        elements.emptyState.style.display = 'flex';
    } else {
        elements.contactsGrid.style.display = 'flex';
        elements.emptyState.style.display = 'none';
        filtered.forEach(contact => {
            elements.contactsGrid.appendChild(createContactCardDOM(contact));
        });
    }
}

function getTagColor(tag) {
    const lowerTag = tag.toLowerCase();
    if (lowerTag === 'work') return '#6366f1';
    if (lowerTag === 'tech') return '#06b6d4';
    if (lowerTag === 'friends') return '#ec4899';
    if (lowerTag === 'family') return '#10b981';
    if (lowerTag === 'testing' || lowerTag === 'qa' || lowerTag === 'verification') return '#f59e0b';
    return '#94a3b8';
}

function renderSidebarTags() {
    const tagCounts = {};
    state.contacts.forEach(c => {
        c.tags.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
    });

    elements.tagsSidebarList.innerHTML = '';
    const tags = Object.keys(tagCounts).sort();

    if (tags.length === 0) {
        elements.tagsSidebarList.innerHTML = '<p class="label-helper">No tags defined yet.</p>';
        return;
    }

    tags.forEach(tag => {
        const count = tagCounts[tag];
        const isActive = state.selectedTag === tag;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tag-filter-btn ${isActive ? 'active' : ''}`;
        btn.setAttribute('aria-pressed', String(isActive));
        btn.innerHTML = `<span class="tag-label-wrap"><span class="tag-dot" style="background-color: ${getTagColor(tag)}" aria-hidden="true"></span>${escapeHtml(tag)}</span><span class="tag-count">${count}</span>`;
        btn.addEventListener('click', () => {
            state.selectedTag = isActive ? null : tag;
            closeMobileSidebar();
            render();
        });
        elements.tagsSidebarList.appendChild(btn);
    });
}

function createContactCardDOM(contact) {
    const card = document.createElement('div');
    const isActive = activeDetailContact && activeDetailContact.id === contact.id;
    card.className = `contact-card ${contact.isFavorite ? 'favorite-card' : ''} ${isActive ? 'active-contact' : ''}`;
    card.setAttribute('data-id', contact.id);

    const initials = getInitials(contact.name);
    const avatarStyle = getAvatarGradientStyle(contact.name);
    const safeAvatar = sanitizeAvatarUrl(contact.avatar);

    const tagsHtml = contact.tags.map(t => (
        `<span class="tag-pill"><span class="tag-dot" style="background-color: ${getTagColor(t)}" aria-hidden="true"></span>${escapeHtml(t)}</span>`
    )).join('');

    const avatarContent = safeAvatar
        ? `<img src="${escapeHtml(safeAvatar)}" alt="" loading="lazy" decoding="async">`
        : escapeHtml(initials);
    const avatarBgStyle = safeAvatar ? '' : `background: ${avatarStyle}`;

    card.innerHTML = `
        <div class="dribbble-row-content" role="button" tabindex="0">
            <div class="avatar-badge" style="${avatarBgStyle}" aria-hidden="true">${avatarContent}</div>
            <div class="dribbble-row-info">
                <div class="dribbble-name-line">
                    <span class="contact-name">${escapeHtml(contact.name)}</span>
                    ${contact.tags.length > 0 ? `<div class="card-tags dribbble-tags">${tagsHtml}</div>` : ''}
                </div>
                <div class="contact-company">${contact.company ? escapeHtml(contact.company) : 'No Company'}</div>
            </div>
        </div>

        <div class="header-actions">
            <button type="button" class="fav-btn ${contact.isFavorite ? 'active' : ''}" title="${contact.isFavorite ? 'Unstar Contact' : 'Star Contact'}" aria-label="${contact.isFavorite ? 'Remove' : 'Add'} ${escapeHtml(contact.name)} favorite" aria-pressed="${contact.isFavorite}">
                <i class="${contact.isFavorite ? 'fa-solid' : 'fa-regular'} fa-star" aria-hidden="true"></i>
            </button>
            <div class="card-actions-overlay">
                <button type="button" class="action-icon action-edit" title="Edit Contact" aria-label="Edit ${escapeHtml(contact.name)}">
                    <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i>
                </button>
                <button type="button" class="action-icon action-delete" title="Delete Contact" aria-label="Delete ${escapeHtml(contact.name)}">
                    <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
                </button>
            </div>
        </div>
    `;

    card.querySelector('.fav-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(contact.id);
    });

    card.querySelector('.action-edit').addEventListener('click', (e) => {
        e.stopPropagation();
        openContactModal(contact);
    });

    card.querySelector('.action-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        confirmDelete(contact.id, contact.name);
    });

    const openCard = () => {
        if (activeDetailContact && activeDetailContact.id !== contact.id) {
            flushPendingNotes();
        }
        populateDetailWorkspace(contact);
        if (elements.contentBody) elements.contentBody.classList.add('mobile-detail-open');
        render();
    };

    const openTarget = card.querySelector('.dribbble-row-content');
    card.addEventListener('click', openCard);
    openTarget.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openCard();
        }
    });

    return card;
}

/* ==========================================================================
   Theme Management
   ========================================================================== */
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    state.theme = savedTheme === 'light' ? 'light' : 'dark';
    applyTheme();
}

function setTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    localStorage.setItem('theme', state.theme);
    applyTheme();
}

function applyTheme() {
    if (state.theme === 'dark') {
        document.body.classList.remove('light-theme');
        document.body.classList.add('dark-theme');
        if (elements.themeToggleIcon) elements.themeToggleIcon.className = 'fa-solid fa-sun';
        if (elements.themeToggleBtn) {
            elements.themeToggleBtn.title = 'Switch to Light Mode';
            elements.themeToggleBtn.setAttribute('aria-label', 'Switch to light theme');
        }
    } else {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
        if (elements.themeToggleIcon) elements.themeToggleIcon.className = 'fa-solid fa-moon';
        if (elements.themeToggleBtn) {
            elements.themeToggleBtn.title = 'Switch to Dark Mode';
            elements.themeToggleBtn.setAttribute('aria-label', 'Switch to dark theme');
        }
    }
}

function toggleTheme() {
    setTheme(state.theme === 'dark' ? 'light' : 'dark');
}

/* ==========================================================================
   Toast Notifications
   ========================================================================== */
function showToast(title, message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconClass = 'fa-solid fa-circle-check';
    if (type === 'error') iconClass = 'fa-solid fa-circle-xmark';
    else if (type === 'info') iconClass = 'fa-solid fa-circle-info';

    toast.innerHTML = `
        <i class="${iconClass}" aria-hidden="true"></i>
        <div class="toast-content">
            <div class="toast-title">${escapeHtml(title)}</div>
            <div class="toast-message">${escapeHtml(message)}</div>
        </div>
        <button type="button" class="toast-close" aria-label="Dismiss notification">&times;</button>
        <div class="toast-progress" aria-hidden="true"></div>
    `;

    elements.toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 30);

    const duration = 4000;
    const progressEl = toast.querySelector('.toast-progress');
    progressEl.style.transition = `transform ${duration}ms linear`;
    requestAnimationFrame(() => {
        progressEl.style.transform = 'scaleX(0)';
    });

    const dismissTimer = setTimeout(() => dismissToast(toast), duration);
    toast.querySelector('.toast-close').addEventListener('click', () => {
        clearTimeout(dismissTimer);
        dismissToast(toast);
    });
}

function dismissToast(toast) {
    toast.classList.remove('show');
    toast.style.transform = 'translateX(120%)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 350);
}

/* ==========================================================================
   Utilities
   ========================================================================== */
function getInitials(name) {
    if (!name) return '?';
    return name
        .trim()
        .split(/\s+/)
        .map(n => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

function getAvatarGradientStyle(name) {
    const gradients = [
        'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
        'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
        'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
        'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
        'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)'
    ];
    let hash = 0;
    const str = name || '';
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return gradients[Math.abs(hash) % gradients.length];
}

function sanitizeAvatarUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('data:image/')) {
        return trimmed;
    }
    return '';
}

function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/* ==========================================================================
   vCard QR & Import / Export (CSV, JSON, VCF)
   ========================================================================== */
function generateVCard(contact) {
    const parts = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${contact.name}`,
        contact.phoneNumber ? `TEL;TYPE=CELL:${contact.phoneNumber}` : '',
        contact.email ? `EMAIL;TYPE=INTERNET:${contact.email}` : '',
        contact.company ? `ORG:${contact.company}` : '',
        contact.notes ? `NOTE:${contact.notes.replace(/\r?\n/g, '\\n')}` : '',
        'END:VCARD'
    ];
    return parts.filter(Boolean).join('\n');
}

function openQrCodeModal(contact) {
    const vcard = generateVCard(contact);
    elements.qrCodeImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(vcard)}`;
    elements.qrContactName.textContent = contact.name;
    elements.qrModal.style.display = 'flex';
    elements.closeQrBtn.focus();
}

function closeQrCodeModal() {
    elements.qrModal.style.display = 'none';
    elements.qrCodeImg.removeAttribute('src');
}

function exportContactsAsJSON() {
    triggerFileDownload(JSON.stringify(state.contacts, null, 2), 'contacts.json', 'application/json');
    showToast('Export Success', 'Downloaded contacts as JSON file.', 'success');
}

function exportContactsAsCSV() {
    const headers = ['ID', 'Name', 'Phone', 'Email', 'Company', 'Tags', 'Favorite', 'Notes', 'Avatar', 'DateAdded'];
    const rows = state.contacts.map(c => [
        c.id, c.name, c.phoneNumber, c.email, c.company,
        (c.tags || []).join(';'), c.isFavorite ? 'true' : 'false',
        c.notes, c.avatar, c.dateAdded
    ]);
    const csvContent = [headers, ...rows]
        .map(r => r.map(val => `"${String(val || '').replace(/"/g, '""')}"`).join(','))
        .join('\n');
    triggerFileDownload(csvContent, 'contacts.csv', 'text/csv;charset=utf-8;');
    showToast('Export Success', 'Downloaded contacts as CSV file.', 'success');
}

function exportContactsAsVCF() {
    const vcfContent = state.contacts.map(generateVCard).join('\n\n');
    triggerFileDownload(vcfContent, 'contacts.vcf', 'text/vcard;charset=utf-8;');
    showToast('Export Success', 'Downloaded contacts as vCard (.vcf) file.', 'success');
}

function triggerFileDownload(content, filename, contentType) {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function handleImportFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
        const text = String(evt.target.result || '');
        const lowerName = file.name.toLowerCase();

        try {
            let importedList = [];
            if (lowerName.endsWith('.json')) {
                importedList = JSON.parse(text);
                if (!Array.isArray(importedList)) {
                    throw new Error('JSON file must contain an array of contacts.');
                }
            } else if (lowerName.endsWith('.csv')) {
                importedList = parseCSV(text);
            } else if (lowerName.endsWith('.vcf')) {
                importedList = parseVCF(text);
            } else {
                throw new Error('Unsupported format. Please upload .csv, .json, or .vcf.');
            }

            if (importedList.length === 0) {
                showToast('Import Empty', 'No contacts found in file.', 'info');
                return;
            }

            showToast('Import Started', `Importing ${importedList.length} contacts...`, 'info');

            let successCount = 0;
            let failCount = 0;
            for (const contact of importedList) {
                try {
                    const payload = {
                        name: contact.name || 'Unnamed',
                        phoneNumber: contact.phoneNumber || '',
                        email: contact.email || '',
                        company: contact.company || '',
                        tags: Array.isArray(contact.tags)
                            ? contact.tags
                            : (contact.tags ? String(contact.tags).split(';').map(t => t.trim()).filter(Boolean) : []),
                        isFavorite: contact.isFavorite === true || contact.isFavorite === 'true' || contact.favorite === true,
                        notes: contact.notes || '',
                        avatar: contact.avatar || '',
                        dateAdded: contact.dateAdded || ''
                    };
                    const res = await fetch('/api/contacts?force=true', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    if (res.ok) successCount++;
                    else failCount++;
                } catch {
                    failCount++;
                }
            }

            showToast(
                'Import Complete',
                `Imported: ${successCount}. Failed: ${failCount}.`,
                successCount > 0 ? 'success' : 'error'
            );
            await loadContacts();
        } catch (err) {
            showToast('Import Failed', err.message, 'error');
        } finally {
            elements.importFileInput.value = '';
        }
    };
    reader.readAsText(file);
}

function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length <= 1) return [];

    const headers = splitCSVLine(lines[0]).map(h => h.toLowerCase().trim());
    const idx = (names) => {
        for (const n of names) {
            const i = headers.indexOf(n);
            if (i !== -1) return i;
        }
        return -1;
    };
    const nameIdx = idx(['name']);
    const phoneIdx = idx(['phone', 'phonenumber']);
    const emailIdx = idx(['email']);
    const companyIdx = idx(['company']);
    const tagsIdx = idx(['tags']);
    const favIdx = idx(['favorite', 'isfavorite']);
    const notesIdx = idx(['notes']);
    const avatarIdx = idx(['avatar']);
    const dateIdx = idx(['dateadded']);

    const result = [];
    for (let i = 1; i < lines.length; i++) {
        const cells = splitCSVLine(lines[i]);
        if (cells.length === 0) continue;
        result.push({
            name: nameIdx !== -1 ? cells[nameIdx] : '',
            phoneNumber: phoneIdx !== -1 ? cells[phoneIdx] : '',
            email: emailIdx !== -1 ? cells[emailIdx] : '',
            company: companyIdx !== -1 ? cells[companyIdx] : '',
            tags: tagsIdx !== -1 && cells[tagsIdx] ? cells[tagsIdx].split(';').map(t => t.trim()).filter(Boolean) : [],
            isFavorite: favIdx !== -1 && String(cells[favIdx]).toLowerCase() === 'true',
            notes: notesIdx !== -1 ? cells[notesIdx] : '',
            avatar: avatarIdx !== -1 ? cells[avatarIdx] : '',
            dateAdded: dateIdx !== -1 ? cells[dateIdx] : ''
        });
    }
    return result;
}

function parseVCF(text) {
    const cards = text.split(/BEGIN:VCARD/i).slice(1);
    const result = [];
    for (const raw of cards) {
        const lines = raw.split(/\r?\n/);
        const entry = { name: '', phoneNumber: '', email: '', company: '', tags: [], isFavorite: false, notes: '' };
        for (const line of lines) {
            const trimmed = line.trim();
            if (/^END:VCARD$/i.test(trimmed)) break;
            const sep = trimmed.indexOf(':');
            if (sep === -1) continue;
            const key = trimmed.slice(0, sep).split(';')[0].toUpperCase();
            const val = trimmed.slice(sep + 1).trim();
            if (key === 'FN') entry.name = val;
            else if (key === 'TEL' && !entry.phoneNumber) entry.phoneNumber = val;
            else if (key === 'EMAIL' && !entry.email) entry.email = val;
            else if (key === 'ORG') entry.company = val;
            else if (key === 'NOTE') entry.notes = val.replace(/\\n/g, '\n');
            else if (key === 'CATEGORIES') {
                entry.tags = val.split(',').map(t => t.trim()).filter(Boolean);
            }
        }
        if (entry.name || entry.phoneNumber || entry.email) {
            result.push(entry);
        }
    }
    return result;
}

function splitCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);
    return result;
}

/* ==========================================================================
   Detail Workspace & Notes Autosave
   ========================================================================== */
function populateDetailWorkspace(contact) {
    activeDetailContact = contact;

    elements.drawerName.textContent = contact.name;
    elements.drawerCompany.innerHTML = contact.company
        ? `<i class="fa-solid fa-briefcase" aria-hidden="true"></i> ${escapeHtml(contact.company)}`
        : '<span class="label-helper">No Company</span>';
    elements.drawerDate.textContent = contact.dateAdded ? `Added on ${contact.dateAdded}` : '';
    elements.drawerPhone.textContent = contact.phoneNumber;
    elements.drawerPhone.href = `tel:${contact.phoneNumber.replace(/[^\d+]/g, '')}`;
    elements.drawerEmail.textContent = contact.email;
    elements.drawerEmail.href = `mailto:${encodeURIComponent(contact.email)}`;

    syncDetailFavoriteButton(contact.isFavorite);

    elements.drawerTagsWrap.innerHTML = '';
    if (!contact.tags || contact.tags.length === 0) {
        elements.drawerTagsWrap.innerHTML = '<span class="label-helper">No tags assigned.</span>';
    } else {
        contact.tags.forEach(t => {
            const pill = document.createElement('span');
            pill.className = 'tag-pill';
            pill.innerHTML = `<span class="tag-dot" style="background-color: ${getTagColor(t)}" aria-hidden="true"></span>${escapeHtml(t)}`;
            elements.drawerTagsWrap.appendChild(pill);
        });
    }

    elements.drawerNotesInput.value = contact.notes || '';
    elements.notesStatus.textContent = 'All changes saved';
    elements.notesStatus.className = 'notes-status';

    const safeAvatar = sanitizeAvatarUrl(contact.avatar);
    elements.drawerAvatar.innerHTML = '';
    if (safeAvatar) {
        elements.drawerAvatar.style.background = 'transparent';
        elements.drawerAvatar.innerHTML = `<img src="${escapeHtml(safeAvatar)}" alt="${escapeHtml(contact.name)}" decoding="async">`;
    } else {
        elements.drawerAvatar.textContent = getInitials(contact.name);
        elements.drawerAvatar.style.background = getAvatarGradientStyle(contact.name);
    }
}

function syncDetailFavoriteButton(isFavorite) {
    if (!elements.drawerFavBtn) return;
    elements.drawerFavBtn.classList.toggle('active', Boolean(isFavorite));
    elements.drawerFavBtn.setAttribute('aria-pressed', String(Boolean(isFavorite)));
    elements.drawerFavBtn.setAttribute('aria-label', isFavorite ? 'Remove from favorites' : 'Add to favorites');
    const icon = elements.drawerFavBtn.querySelector('i');
    if (icon) icon.className = isFavorite ? 'fa-solid fa-star' : 'fa-regular fa-star';
}

function resetDetailWorkspace() {
    activeDetailContact = null;
    elements.drawerName.textContent = '';
    elements.drawerCompany.innerHTML = '';
    elements.drawerDate.textContent = '';
    elements.drawerPhone.textContent = '';
    elements.drawerPhone.href = '#';
    elements.drawerEmail.textContent = '';
    elements.drawerEmail.href = '#';
    elements.drawerTagsWrap.innerHTML = '';
    elements.drawerNotesInput.value = '';
    elements.drawerAvatar.innerHTML = '';
    elements.drawerAvatar.style.background = '';
    elements.notesStatus.textContent = 'All changes saved';
    elements.notesStatus.className = 'notes-status';
    syncDetailFavoriteButton(false);
}

function closeDetailDrawer() {
    flushPendingNotes();
    resetDetailWorkspace();
    if (elements.contentBody) elements.contentBody.classList.remove('mobile-detail-open');
    render();
}

function queueNotesSave() {
    if (!activeDetailContact) return;
    elements.notesStatus.textContent = 'Saving...';
    elements.notesStatus.className = 'notes-status saving';
    pendingNotesContact = { ...activeDetailContact, notes: elements.drawerNotesInput.value };

    if (notesSaveTimeout) clearTimeout(notesSaveTimeout);
    notesSaveTimeout = setTimeout(() => {
        flushPendingNotes();
    }, 1000);
}

async function flushPendingNotes() {
    if (notesSaveTimeout) {
        clearTimeout(notesSaveTimeout);
        notesSaveTimeout = null;
    }
    if (!pendingNotesContact) return;

    const snapshot = pendingNotesContact;
    pendingNotesContact = null;

    const payload = {
        name: snapshot.name,
        phoneNumber: snapshot.phoneNumber,
        email: snapshot.email,
        company: snapshot.company,
        tags: snapshot.tags,
        isFavorite: snapshot.isFavorite,
        avatar: snapshot.avatar,
        notes: snapshot.notes,
        dateAdded: snapshot.dateAdded
    };

    try {
        const response = await fetch(`/api/contacts/${encodeURIComponent(snapshot.id)}?force=true`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Auto-save failed.');
        const saved = normalizeContact(await response.json());

        state.contacts = state.contacts.map(c => c.id === saved.id ? saved : c);
        if (activeDetailContact && activeDetailContact.id === saved.id) {
            activeDetailContact = saved;
            elements.notesStatus.textContent = 'All changes saved';
            elements.notesStatus.className = 'notes-status';
        }
    } catch {
        if (activeDetailContact && activeDetailContact.id === snapshot.id) {
            elements.notesStatus.textContent = 'Failed to save changes';
            elements.notesStatus.className = 'notes-status error';
        }
    }
}

/* ==========================================================================
   Avatar Presets & Upload
   ========================================================================== */
function renderAvatarPresets() {
    elements.avatarPresetsGrid.innerHTML = '';
    AVATAR_PRESETS.forEach((url, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-avatar-btn';
        btn.setAttribute('aria-label', `Select preset avatar ${index + 1}`);
        btn.innerHTML = `<img src="${url}" alt="" loading="lazy" decoding="async">`;
        btn.addEventListener('click', () => selectPresetAvatar(url));
        elements.avatarPresetsGrid.appendChild(btn);
    });
}

function clearPresetSelection() {
    document.querySelectorAll('.preset-avatar-btn').forEach(btn => btn.classList.remove('selected'));
}

function selectPresetAvatar(url) {
    document.querySelectorAll('.preset-avatar-btn').forEach(btn => {
        const img = btn.querySelector('img');
        btn.classList.toggle('selected', Boolean(img && img.getAttribute('src') === url));
    });
    elements.formAvatarValue.value = url;
    elements.avatarFilename.textContent = 'Preset selected';
    elements.clearAvatarBtn.style.display = 'inline-flex';
}

function handleAvatarFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
        showToast('File Too Large', 'Please upload an image smaller than 1.5 MB.', 'error');
        return;
    }
    const reader = new FileReader();
    reader.onload = (evt) => {
        clearPresetSelection();
        elements.formAvatarValue.value = String(evt.target.result || '');
        elements.avatarFilename.textContent = file.name;
        elements.clearAvatarBtn.style.display = 'inline-flex';
    };
    reader.readAsDataURL(file);
}

function clearFormAvatar() {
    clearPresetSelection();
    elements.formAvatarValue.value = '';
    elements.formAvatarUpload.value = '';
    elements.avatarFilename.textContent = '';
    elements.clearAvatarBtn.style.display = 'none';
}

/* ==========================================================================
   Global Tag Manager Modal
   ========================================================================== */
function openTagManagerModal() {
    renderTagManagerList();
    elements.tagManagerModal.style.display = 'flex';
}

function closeTagManagerModal() {
    elements.tagManagerModal.style.display = 'none';
    render();
}

function renderTagManagerList() {
    const uniqueTags = new Set();
    state.contacts.forEach(c => c.tags.forEach(t => uniqueTags.add(t)));

    elements.tagManagerList.innerHTML = '';
    const tags = Array.from(uniqueTags).sort();

    if (tags.length === 0) {
        elements.tagManagerList.innerHTML = '<p class="label-helper">No tags defined yet.</p>';
        return;
    }

    tags.forEach(tag => {
        const row = document.createElement('div');
        row.className = 'tag-manager-row';
        row.innerHTML = `
            <span class="tag-manager-dot" style="background-color: ${getTagColor(tag)}" aria-hidden="true"></span>
            <input type="text" class="tag-manager-input" value="${escapeHtml(tag)}" aria-label="Rename tag ${escapeHtml(tag)}">
            <button type="button" class="btn btn-secondary btn-xs rename-btn" title="Rename Tag" aria-label="Save rename for tag ${escapeHtml(tag)}"><i class="fa-solid fa-pen-nib" aria-hidden="true"></i></button>
            <button type="button" class="btn btn-danger btn-xs delete-btn" title="Delete Tag Globally" aria-label="Delete tag ${escapeHtml(tag)} from all contacts"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button>
        `;

        const inputEl = row.querySelector('.tag-manager-input');

        row.querySelector('.rename-btn').addEventListener('click', async () => {
            const newName = inputEl.value.trim();
            if (!newName || newName === tag) return;

            let count = 0;
            for (const contact of state.contacts) {
                if (contact.tags.includes(tag)) {
                    const updatedTags = Array.from(new Set(contact.tags.map(t => t === tag ? newName : t)));
                    const res = await fetch(`/api/contacts/${encodeURIComponent(contact.id)}?force=true`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...contact, tags: updatedTags })
                    });
                    if (res.ok) count++;
                }
            }
            if (state.selectedTag === tag) state.selectedTag = newName;
            showToast('Tag Renamed', `Updated tag across ${count} contact${count === 1 ? '' : 's'}.`, 'success');
            await loadContacts();
            renderTagManagerList();
        });

        row.querySelector('.delete-btn').addEventListener('click', async () => {
            if (!confirm(`Remove tag "${tag}" from all contacts?`)) return;

            let count = 0;
            for (const contact of state.contacts) {
                if (contact.tags.includes(tag)) {
                    const updatedTags = contact.tags.filter(t => t !== tag);
                    const res = await fetch(`/api/contacts/${encodeURIComponent(contact.id)}?force=true`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...contact, tags: updatedTags })
                    });
                    if (res.ok) count++;
                }
            }
            if (state.selectedTag === tag) state.selectedTag = null;
            showToast('Tag Deleted', `Removed tag from ${count} contact${count === 1 ? '' : 's'}.`, 'success');
            await loadContacts();
            renderTagManagerList();
        });

        elements.tagManagerList.appendChild(row);
    });
}

/* ==========================================================================
   Analytics Modal
   ========================================================================== */
function openAnalyticsModal() {
    renderAnalyticsData();
    elements.analyticsModal.style.display = 'flex';
}

function closeAnalyticsModal() {
    elements.analyticsModal.style.display = 'none';
}

function renderAnalyticsData() {
    const total = state.contacts.length;
    const favorites = state.contacts.filter(c => c.isFavorite).length;

    if (total === 0) {
        elements.analyticsRingBar.style.strokeDashoffset = '251.2';
        elements.analyticsFavPercent.textContent = '0%';
        elements.analyticsFavText.textContent = '0 contacts in workspace';
    } else {
        const percent = Math.round((favorites / total) * 100);
        elements.analyticsRingBar.style.strokeDashoffset = String(251.2 - (251.2 * percent) / 100);
        elements.analyticsFavPercent.textContent = `${percent}%`;
        elements.analyticsFavText.textContent = `${favorites}/${total} contacts pinned as favorites`;
    }

    const companyCounts = {};
    state.contacts.forEach(c => {
        if (c.company) companyCounts[c.company] = (companyCounts[c.company] || 0) + 1;
    });
    renderBarList(
        elements.analyticsCompanyList,
        Object.entries(companyCounts).sort((a, b) => b[1] - a[1]).slice(0, 5),
        'No company data available.',
        (label, count) => [label, `${count} contact${count > 1 ? 's' : ''}`]
    );

    const tagCounts = {};
    state.contacts.forEach(c => {
        c.tags.forEach(t => {
            tagCounts[t] = (tagCounts[t] || 0) + 1;
        });
    });
    renderBarList(
        elements.analyticsTagList,
        Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 5),
        'No tags defined yet.',
        (label, count) => [`#${label}`, `Used ${count} time${count > 1 ? 's' : ''}`]
    );
}

function renderBarList(container, entries, emptyMessage, formatLabel) {
    container.innerHTML = '';
    if (entries.length === 0) {
        container.innerHTML = `<p class="label-helper">${escapeHtml(emptyMessage)}</p>`;
        return;
    }
    const maxCount = Math.max(...entries.map(e => e[1]));
    entries.forEach(([key, count]) => {
        const [title, caption] = formatLabel(key, count);
        const widthPercent = (count / maxCount) * 100;
        const row = document.createElement('div');
        row.className = 'chart-bar-row';
        row.innerHTML = `
            <div class="chart-bar-header">
                <span>${escapeHtml(title)}</span>
                <span>${escapeHtml(caption)}</span>
            </div>
            <div class="chart-bar-bg">
                <div class="chart-bar-fill" style="width: 0%;"></div>
            </div>
        `;
        container.appendChild(row);
        requestAnimationFrame(() => {
            const fill = row.querySelector('.chart-bar-fill');
            if (fill) fill.style.width = `${widthPercent}%`;
        });
    });
}
