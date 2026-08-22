/**
 * Smart Contact Manager - Frontend Logic
 * Implements modern UI controls, state management, validation, and REST API consumption.
 */

// Application State
let state = {
    contacts: [],
    searchQuery: '',
    selectedTag: null,
    sortOption: 'fav-first',
    theme: 'dark',
    viewMode: 'split' // 'split' or 'grid'
};

// UI Elements
const elements = {
    contactsGrid: document.getElementById('contacts-grid'),
    emptyState: document.getElementById('empty-state'),
    searchInput: document.getElementById('search-input'),
    sortSelect: document.getElementById('sort-select'),
    openAddBtn: document.getElementById('open-add-btn'),
    emptyStateBtn: document.getElementById('empty-state-btn'),
    themeSwitcher: document.getElementById('theme-switcher'),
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
    
    // Mobile Drawer Elements
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    mobileAddBtn: document.getElementById('mobile-add-btn'),
    sidebar: document.querySelector('.sidebar'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),

    // Advanced UI Selectors
    exportTriggerBtn: document.getElementById('export-trigger-btn'),
    exportDropdownMenu: document.getElementById('export-dropdown-menu'),
    exportCsvBtn: document.getElementById('export-csv-btn'),
    exportJsonBtn: document.getElementById('export-json-btn'),
    importBtn: document.getElementById('import-btn'),
    importFileInput: document.getElementById('import-file-input'),
    avatarPresetsGrid: document.getElementById('avatar-presets-grid'),
    formAvatarUpload: document.getElementById('form-avatar-upload'),
    clearAvatarBtn: document.getElementById('clear-avatar-btn'),
    avatarFilename: document.getElementById('avatar-filename'),
    formAvatarValue: document.getElementById('form-avatar-value'),
    
    // Detail Drawer
    detailDrawer: document.getElementById('detail-drawer'),
    closeDrawerBtn: document.getElementById('close-drawer-btn'),
    drawerFavBtn: document.getElementById('drawer-fav-btn'),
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

// State Variables for Modal actions
let activeDeleteId = null;
let duplicatePendingData = null;
let duplicatePendingId = null;

// New State Variables
let activeDetailContact = null;
let notesSaveTimeout = null;
const MEMOJI_PRESETS = [
    "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix",
    "https://api.dicebear.com/7.x/adventurer/svg?seed=Aneka",
    "https://api.dicebear.com/7.x/adventurer/svg?seed=Jack",
    "https://api.dicebear.com/7.x/adventurer/svg?seed=Buddy",
    "https://api.dicebear.com/7.x/adventurer/svg?seed=Luna",
    "https://api.dicebear.com/7.x/adventurer/svg?seed=Buster",
    "https://api.dicebear.com/7.x/adventurer/svg?seed=Milo"
];

// Validation Regex (Matches Java Backend InputValidator.java)
const EMAIL_REGEX = /^[a-zA-Z0-9_+&*-]+(?:\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,7}$/;
const PHONE_REGEX = /^\+?[0-9\s\-\(\)]{7,20}$/;

/* ==========================================================================
   Initialization & Event Listeners
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadContacts();
    renderAvatarPresets();
    setupEventListeners();
});

function setupEventListeners() {
    // Toolbar & Controls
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
        elements.clearTagFilter.style.display = 'none';
        render();
    });
    
    // Setup theme switcher button handlers
    const switcherBtns = document.querySelectorAll('.theme-switcher-btn');
    switcherBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.getAttribute('data-theme');
            setTheme(theme);
            closeMobileSidebar();
        });
    });
    
    // Mobile Menu & Backdrop Drawer triggers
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

    // Export Dropdown Trigger
    if (elements.exportTriggerBtn) {
        elements.exportTriggerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            elements.exportDropdownMenu.classList.toggle('show');
        });
        document.addEventListener('click', () => {
            elements.exportDropdownMenu.classList.remove('show');
        });
    }

    // Export Actions
    if (elements.exportCsvBtn) elements.exportCsvBtn.addEventListener('click', exportContactsAsCSV);
    if (elements.exportJsonBtn) elements.exportJsonBtn.addEventListener('click', exportContactsAsJSON);

    // Import Actions
    if (elements.importBtn) {
        elements.importBtn.addEventListener('click', () => elements.importFileInput.click());
    }
    if (elements.importFileInput) {
        elements.importFileInput.addEventListener('change', handleImportFile);
    }

    // Detail Drawer Actions
    if (elements.closeDrawerBtn) elements.closeDrawerBtn.addEventListener('click', closeDetailDrawer);
    if (elements.drawerFavBtn) {
        elements.drawerFavBtn.addEventListener('click', () => {
            if (activeDetailContact) {
                toggleFavorite(activeDetailContact.id);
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

    // Custom Avatar upload triggers
    if (elements.formAvatarUpload) {
        elements.formAvatarUpload.addEventListener('change', handleAvatarFileUpload);
    }
    if (elements.clearAvatarBtn) {
        elements.clearAvatarBtn.addEventListener('click', clearFormAvatar);
    }

    // Tag Manager Modal triggers
    if (elements.openTagManagerBtn) {
        elements.openTagManagerBtn.addEventListener('click', openTagManagerModal);
    }
    if (elements.closeTagModalBtn) {
        elements.closeTagModalBtn.addEventListener('click', closeTagManagerModal);
    }
    if (elements.closeTagManagerBtn) {
        elements.closeTagManagerBtn.addEventListener('click', closeTagManagerModal);
    }

    // Analytics Modal triggers
    if (elements.openAnalyticsBtn) {
        elements.openAnalyticsBtn.addEventListener('click', openAnalyticsModal);
    }
    if (elements.closeAnalyticsModalBtn) {
        elements.closeAnalyticsModalBtn.addEventListener('click', closeAnalyticsModal);
    }
    if (elements.closeAnalyticsBtn) {
        elements.closeAnalyticsBtn.addEventListener('click', closeAnalyticsModal);
    }

    // QR Code Modal triggers
    if (elements.closeQrModalBtn) {
        elements.closeQrModalBtn.addEventListener('click', closeQrCodeModal);
    }
    if (elements.closeQrBtn) {
        elements.closeQrBtn.addEventListener('click', closeQrCodeModal);
    }
    
    // Keyboard shortcuts (Power-user friendly)
    document.addEventListener('keydown', (e) => {
        // Cmd/Ctrl + K focuses Search
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            elements.searchInput.focus();
        }
        // Escape blurs search
        if (e.key === 'Escape' && document.activeElement === elements.searchInput) {
            elements.searchInput.blur();
        }
        // Cmd/Ctrl + N opens Add Contact
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
            e.preventDefault();
            openContactModal();
        }
    });
    
    // Modal Open Triggers
    elements.openAddBtn.addEventListener('click', () => openContactModal());
    elements.emptyStateBtn.addEventListener('click', () => openContactModal());
    
    // Modal Close Triggers
    elements.closeModalBtn.addEventListener('click', closeContactModal);
    elements.cancelModalBtn.addEventListener('click', closeContactModal);
    elements.closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
    elements.cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    elements.closeDuplicateModalBtn.addEventListener('click', closeDuplicateModal);
    elements.cancelDuplicateBtn.addEventListener('click', closeDuplicateModal);
    
    // Form Submission
    elements.contactForm.addEventListener('submit', handleFormSubmit);
    
    // Delete Action Execution
    elements.confirmDeleteBtn.addEventListener('click', executeDelete);
    
    // Duplicate Override Submission
    elements.confirmDuplicateBtn.addEventListener('click', executeDuplicateSave);
    
    // Voice Search Trigger
    const micBtn = document.getElementById('mic-search-btn');
    if (micBtn) {
        micBtn.addEventListener('click', () => {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognition) {
                const recognition = new SpeechRecognition();
                recognition.onstart = () => showToast('Voice Search', 'Listening...', 'info');
                recognition.onresult = (event) => {
                    const transcript = event.results[0][0].transcript;
                    elements.searchInput.value = transcript;
                    state.searchQuery = transcript;
                    render();
                };
                recognition.start();
            } else {
                elements.searchInput.focus();
                showToast('Voice Search', 'Speech recognition activated.', 'info');
            }
        });
    }

    // Main Workspace Nav & Actions
    const backBtn = document.getElementById('back-pane-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            closeDetailDrawer();
            render();
        });
    }
    
    const wsEditBtn = document.getElementById('workspace-edit-btn');
    if (wsEditBtn) {
        wsEditBtn.addEventListener('click', () => {
            if (activeDetailContact) openContactModal(activeDetailContact);
        });
    }
    
    const wsDeleteBtn = document.getElementById('workspace-delete-btn');
    if (wsDeleteBtn) {
        wsDeleteBtn.addEventListener('click', () => {
            if (activeDetailContact) confirmDelete(activeDetailContact.id, activeDetailContact.name);
        });
    }
    
    const viewSplitBtn = document.getElementById('view-split-btn');
    const viewGridBtn = document.getElementById('view-grid-btn');
    if (viewSplitBtn && viewGridBtn) {
        viewSplitBtn.addEventListener('click', () => {
            state.viewMode = 'split';
            viewSplitBtn.classList.add('active');
            viewGridBtn.classList.remove('active');
            render();
        });
        viewGridBtn.addEventListener('click', () => {
            state.viewMode = 'grid';
            viewGridBtn.classList.add('active');
            viewSplitBtn.classList.remove('active');
            render();
        });
    }

    // Setup Real-time input validation triggers
    elements.formName.addEventListener('input', () => validateField('name'));
    elements.formPhone.addEventListener('input', () => validateField('phone'));
    elements.formEmail.addEventListener('input', () => validateField('email'));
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
        state.contacts = await response.json();
        render();
    } catch (err) {
        showToast('System Error', 'Could not load contacts from server.', 'error');
        console.error(err);
    }
}

async function saveContact(contactData, id = null, force = false) {
    const url = id ? `/api/contacts/${id}${force ? '?force=true' : ''}` : `/api/contacts${force ? '?force=true' : ''}`;
    const method = id ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(contactData)
        });
        
        if (response.status === 409) {
            // Duplicate Warning
            const errData = await response.json();
            showDuplicateWarning(errData.message, contactData, id);
            return;
        }
        
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || 'Failed to save contact.');
        }
        
        const savedContact = await response.json();
        
        if (id) {
            // Update local state
            state.contacts = state.contacts.map(c => c.id === id ? savedContact : c);
            showToast('Success', `${savedContact.name} updated successfully!`, 'success');
        } else {
            // Insert local state
            state.contacts.push(savedContact);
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
        const response = await fetch(`/api/contacts/${id}/favorite`, { method: 'POST' });
        if (!response.ok) throw new Error('Failed to update favorite status.');
        const updatedContact = await response.json();
        
        state.contacts = state.contacts.map(c => c.id === id ? updatedContact : c);
        
        // Sync open Detail Drawer favorite state
        if (activeDetailContact && activeDetailContact.id === id) {
            activeDetailContact = updatedContact;
            if (updatedContact.isFavorite) {
                elements.drawerFavBtn.classList.add('active');
                elements.drawerFavBtn.querySelector('i').className = 'fa-solid fa-star';
            } else {
                elements.drawerFavBtn.classList.remove('active');
                elements.drawerFavBtn.querySelector('i').className = 'fa-regular fa-star';
            }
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
    try {
        const response = await fetch(`/api/contacts/${activeDeleteId}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete contact.');
        
        const deletedContact = state.contacts.find(c => c.id === activeDeleteId);
        state.contacts = state.contacts.filter(c => c.id !== activeDeleteId);
        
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
    // Reset validations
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
        elements.formTags.value = contact.tags.join(', ');
        elements.formFavorite.checked = contact.isFavorite;
        
        elements.formAvatarValue.value = contact.avatar || "";
        if (contact.avatar) {
            if (MEMOJI_PRESETS.includes(contact.avatar)) {
                selectPresetAvatar(contact.avatar);
            } else {
                elements.avatarFilename.textContent = "Custom image selected";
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
}

function closeDuplicateModal() {
    elements.duplicateModal.style.display = 'none';
    duplicatePendingData = null;
    duplicatePendingId = null;
}

function executeDuplicateSave() {
    if (!duplicatePendingData) return;
    saveContact(duplicatePendingData, duplicatePendingId, true);
    closeDuplicateModal();
}

/* ==========================================================================
   Input Form Validations
   ========================================================================== */
function validateField(fieldName) {
    const errorEl = document.getElementById(`error-${fieldName}`);
    
    if (fieldName === 'name') {
        const val = elements.formName.value.trim();
        if (val.length === 0) {
            errorEl.textContent = '⚠️ Contact name cannot be empty.';
            return false;
        }
        errorEl.textContent = '';
        return true;
    }
    
    if (fieldName === 'phone') {
        const val = elements.formPhone.value.trim();
        if (val.length === 0) {
            errorEl.textContent = '⚠️ Phone number is required.';
            return false;
        }
        if (!PHONE_REGEX.test(val)) {
            errorEl.textContent = '⚠️ Invalid characters. Use numbers, dashes, spaces or parentheses.';
            return false;
        }
        const digits = val.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) {
            errorEl.textContent = `⚠️ Must contain 7 to 15 digits (currently ${digits.length}).`;
            return false;
        }
        errorEl.textContent = '';
        return true;
    }
    
    if (fieldName === 'email') {
        const val = elements.formEmail.value.trim();
        if (val.length === 0) {
            errorEl.textContent = '⚠️ Email address is required.';
            return false;
        }
        if (!EMAIL_REGEX.test(val)) {
            errorEl.textContent = '⚠️ Please enter a valid email format (e.g. name@domain.com).';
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
    
    // Run all validations
    const isNameValid = validateField('name');
    const isPhoneValid = validateField('phone');
    const isEmailValid = validateField('email');
    
    if (!isNameValid || !isPhoneValid || !isEmailValid) {
        showToast('Validation Error', 'Please check validation errors in the form.', 'error');
        return;
    }
    
    // Parse tags (comma separated, clean up whitespace)
    const rawTags = elements.formTags.value.split(',');
    const tags = rawTags
        .map(t => t.trim())
        .filter(t => t.length > 0);
        
    const id = elements.contactId.value || null;
    const existing = id ? state.contacts.find(c => c.id === id) : null;
         
    const contactData = {
        name: elements.formName.value.trim(),
        phoneNumber: elements.formPhone.value.trim(),
        email: elements.formEmail.value.trim(),
        company: elements.formCompany.value.trim(),
        tags: tags,
        isFavorite: elements.formFavorite.checked,
        avatar: elements.formAvatarValue.value || "",
        notes: existing ? existing.notes : "",
        dateAdded: existing ? existing.dateAdded : ""
    };
    
    saveContact(contactData, id);
}

/* ==========================================================================
   State Rendering (Dynamic Template Engine)
   ========================================================================== */
function render() {
    // 1. Process contacts list (Search & Tag Filters)
    let filtered = [...state.contacts];
    
    // Apply sidebar tag filter
    if (state.selectedTag) {
        filtered = filtered.filter(c => c.tags.includes(state.selectedTag));
        elements.clearTagFilter.style.display = 'block';
    } else {
        elements.clearTagFilter.style.display = 'none';
    }
    
    // Apply search search
    if (state.searchQuery.trim().length > 0) {
        const query = state.searchQuery.trim().toLowerCase();
        filtered = filtered.filter(c => {
            return c.name.toLowerCase().includes(query) ||
                   c.phoneNumber.includes(query) ||
                   c.email.toLowerCase().includes(query) ||
                   c.company.toLowerCase().includes(query) ||
                   c.tags.some(tag => tag.toLowerCase().includes(query));
        });
    }
    
    // 2. Apply Sorting
    if (state.sortOption === 'name-asc') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sortOption === 'name-desc') {
        filtered.sort((a, b) => b.name.localeCompare(a.name));
    } else if (state.sortOption === 'fav-first') {
        filtered.sort((a, b) => {
            if (a.isFavorite && !b.isFavorite) return -1;
            if (!a.isFavorite && b.isFavorite) return 1;
            return a.name.localeCompare(b.name);
        });
    }
    
    // 3. Render Dashboard Stats
    const totalCount = state.contacts.length;
    const favoriteCount = state.contacts.filter(c => c.isFavorite).length;
    
    elements.statTotal.textContent = totalCount;
    elements.statFavorites.textContent = favoriteCount;
    
    // 4. Render Tags & Contacts list in Sidebar
    renderSidebarTags();
    renderSidebarContacts(filtered);
    
    // 5. Render Contact Cards & Manage Workspace View Pane
    elements.contactsGrid.innerHTML = '';
    
    const headerTitle = document.getElementById('header-main-title');
    const headerSubtitle = document.getElementById('header-main-subtitle');

    if (activeDetailContact && state.viewMode === 'split') {
        elements.detailDrawer.style.display = 'block';
        elements.contactsGrid.style.display = 'none';
        elements.emptyState.style.display = 'none';
        
        if (headerTitle) headerTitle.textContent = activeDetailContact.name;
        if (headerSubtitle) headerSubtitle.textContent = activeDetailContact.company || activeDetailContact.email || 'Contact Detail';
    } else {
        elements.detailDrawer.style.display = 'none';
        
        if (filtered.length === 0) {
            elements.contactsGrid.style.display = 'none';
            elements.emptyState.style.display = 'flex';
        } else {
            elements.contactsGrid.style.display = 'grid';
            elements.emptyState.style.display = 'none';
            
            filtered.forEach(contact => {
                const card = createContactCardDOM(contact);
                elements.contactsGrid.appendChild(card);
            });
        }
        
        if (headerTitle) headerTitle.textContent = 'SmartContact';
        if (headerSubtitle) headerSubtitle.textContent = 'Address Book & CRM';
    }
}

function renderSidebarContacts(filtered) {
    const listEl = document.getElementById('sidebar-contacts-list');
    if (!listEl) return;
    
    listEl.innerHTML = '';
    if (filtered.length === 0) {
        listEl.innerHTML = '<p class="label-helper" style="padding: 12px 16px;">No contacts found.</p>';
        return;
    }
    
    filtered.forEach(contact => {
        const row = document.createElement('div');
        const isActive = activeDetailContact && activeDetailContact.id === contact.id;
        row.className = `sidebar-contact-row ${isActive ? 'selected-row' : ''}`;
        row.setAttribute('data-id', contact.id);
        
        let detailText = contact.company || contact.phoneNumber;
        if (!detailText && contact.tags && contact.tags.length > 0) {
            detailText = contact.tags[0];
        }
        if (!detailText) detailText = 'Detail';
        
        row.innerHTML = `
            <div class="row-left">
                <div class="row-avatar-box">
                    <i class="fa-regular fa-square-check row-icon"></i>
                </div>
                <span class="row-title">${escapeHtml(contact.name)}</span>
            </div>
            <div class="row-right">
                <span class="row-detail">${escapeHtml(detailText)}</span>
            </div>
        `;
        
        row.addEventListener('click', () => {
            state.viewMode = 'split';
            openDetailDrawer(contact);
            render();
        });
        
        listEl.appendChild(row);
    });
}

function renderSidebarTags() {
    // Collect all unique tags and counts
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
        const btn = document.createElement('button');
        btn.className = `tag-filter-btn ${state.selectedTag === tag ? 'active' : ''}`;
        
        const lowerTag = tag.toLowerCase();
        let dotColor = '#8e8e93'; // Klarna muted
        if (lowerTag === 'work') dotColor = '#ffb3c6'; // Klarna Pink
        else if (lowerTag === 'tech') dotColor = '#a3f3d1'; // Klarna Mint
        else if (lowerTag === 'friends') dotColor = '#e2c6ff'; // Klarna Lavender
        else if (lowerTag === 'family') dotColor = '#ffe3cd'; // Klarna Sand
        else if (lowerTag === 'testing' || lowerTag === 'qa') dotColor = '#ffc6b3'; // Klarna Coral
        
        btn.innerHTML = `<span class="tag-label-wrap"><span class="tag-dot" style="background-color: ${dotColor}"></span>${escapeHtml(tag)}</span><span class="tag-count">${count}</span>`;
        btn.addEventListener('click', () => {
            if (state.selectedTag === tag) {
                state.selectedTag = null; // Toggle off
            } else {
                state.selectedTag = tag;
            }
            closeMobileSidebar();
            render();
        });
        elements.tagsSidebarList.appendChild(btn);
    });
}

function createContactCardDOM(contact) {
    const card = document.createElement('div');
    card.className = `contact-card ${contact.isFavorite ? 'favorite-card' : ''}`;
    card.setAttribute('data-id', contact.id);
    
    // Generate avatar initials
    const initials = contact.name
        .split(' ')
        .map(n => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
        
    const avatarStyle = getAvatarGradientStyle(contact.name);
    
    // Tag list HTML with premium custom color status dots
    const tagsHtml = contact.tags.map(t => {
        const lowerT = t.toLowerCase();
        let dotColor = '#9ca3af'; // default gray
        if (lowerT === 'work') dotColor = '#6366f1'; // Indigo
        else if (lowerT === 'tech') dotColor = '#06b6d4'; // Cyan
        else if (lowerT === 'friends') dotColor = '#ec4899'; // Pink
        else if (lowerT === 'family') dotColor = '#10b981'; // Green
        else if (lowerT === 'testing' || lowerT === 'qa') dotColor = '#f59e0b'; // Amber
        
        return `<span class="tag-pill"><span class="tag-dot" style="background-color: ${dotColor}"></span>${escapeHtml(t)}</span>`;
    }).join('');
    
    let avatarContent = escapeHtml(initials);
    let avatarBgStyle = `background: ${avatarStyle}`;
    if (contact.avatar) {
        avatarContent = `<img src="${contact.avatar}" alt="${escapeHtml(contact.name)}" style="width: 100%; height: 100%; object-fit: cover;">`;
        avatarBgStyle = '';
    }
    
    card.innerHTML = `
        <div class="card-header">
            <div class="avatar-wrapper">
                <div class="avatar-badge" style="${avatarBgStyle}">${avatarContent}</div>
                <div class="avatar-info">
                    <h3 class="contact-name">${escapeHtml(contact.name)}</h3>
                    <p class="contact-company">${contact.company ? '<i class="fa-solid fa-briefcase"></i> ' + escapeHtml(contact.company) : '<span class="label-helper">No Company</span>'}</p>
                </div>
            </div>
            
            <div class="header-actions">
                <button class="fav-btn ${contact.isFavorite ? 'active' : ''}" title="${contact.isFavorite ? 'Unstar Contact' : 'Star Contact'}">
                    <i class="${contact.isFavorite ? 'fa-solid' : 'fa-regular'} fa-star"></i>
                </button>
                <div class="card-actions-overlay">
                    <button class="action-icon action-edit" title="Edit Contact">
                        <i class="fa-regular fa-pen-to-square"></i>
                    </button>
                    <button class="action-icon action-delete" title="Delete Contact">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            </div>
        </div>
        
        <div class="card-details">
            <div class="detail-row">
                <i class="fa-solid fa-phone"></i>
                <a href="tel:${escapeHtml(contact.phoneNumber)}">${escapeHtml(contact.phoneNumber)}</a>
            </div>
            <div class="detail-row">
                <i class="fa-regular fa-envelope"></i>
                <a href="mailto:${escapeHtml(contact.email)}" title="${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a>
            </div>
            
            ${contact.tags.length > 0 ? `<div class="card-tags">${tagsHtml}</div>` : ''}
        </div>
    `;
    
    // Setup card actions listeners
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
    
    card.addEventListener('click', () => {
        openDetailDrawer(contact);
    });
    
    return card;
}

/* ==========================================================================
   Theme Preferences Management
   ========================================================================== */
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    state.theme = savedTheme;
    applyTheme();
}

function setTheme(theme) {
    state.theme = theme;
    localStorage.setItem('theme', theme);
    applyTheme();
}

function applyTheme() {
    const switcherBtns = document.querySelectorAll('.theme-switcher-btn');
    switcherBtns.forEach(btn => {
        if (btn.getAttribute('data-theme') === state.theme) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    if (state.theme === 'dark') {
        document.body.classList.remove('light-theme');
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
    }
}

/* ==========================================================================
   Toast Notification Drawer System
   ========================================================================== */
function showToast(title, message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Icon selection
    let iconClass = 'fa-solid fa-circle-check';
    if (type === 'error') iconClass = 'fa-solid fa-circle-xmark';
    else if (type === 'info') iconClass = 'fa-solid fa-circle-info';
    
    toast.innerHTML = `
        <i class="${iconClass}"></i>
        <div class="toast-content">
            <div class="toast-title">${escapeHtml(title)}</div>
            <div class="toast-message">${escapeHtml(message)}</div>
        </div>
        <button class="toast-close">&times;</button>
        <div class="toast-progress"></div>
    `;
    
    elements.toastContainer.appendChild(toast);
    
    // Animate in
    setTimeout(() => toast.classList.add('show'), 50);
    
    // Auto-remove setup
    const duration = 4000; // 4s
    const progressEl = toast.querySelector('.toast-progress');
    progressEl.style.transition = `transform ${duration}ms linear`;
    progressEl.style.transform = 'scaleX(0)';
    
    const dismissTimer = setTimeout(() => {
        dismissToast(toast);
    }, duration);
    
    // Close button click listener
    toast.querySelector('.toast-close').addEventListener('click', () => {
        clearTimeout(dismissTimer);
        dismissToast(toast);
    });
}

function dismissToast(toast) {
    toast.classList.remove('show');
    toast.style.transform = 'translateX(120%)';
    toast.style.opacity = '0';
    setTimeout(() => {
        toast.remove();
    }, 350);
}

/* ==========================================================================
   Helper / Math Utilities
   ========================================================================== */
// Generates beautiful gradients based on name characters
function getAvatarGradientStyle(name) {
    const gradients = [
        'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', // Amber
        'linear-gradient(135deg, #10b981 0%, #059669 100%)', // Emerald
        'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', // Blue
        'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', // Purple
        'linear-gradient(135deg, #ec4899 0%, #db2777 100%)', // Pink
        'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', // Cyan
        'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)'  // Rose
    ];
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % gradients.length;
    return gradients[index];
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/* ==========================================================================
   Advanced Feature Upgrades Logic
   ========================================================================== */

// 1. vCard & QR Codes
function generateVCard(contact) {
    const parts = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${contact.name}`,
        `TEL;TYPE=CELL:${contact.phoneNumber}`,
        `EMAIL;TYPE=INTERNET:${contact.email}`,
        contact.company ? `ORG:${contact.company}` : "",
        "END:VCARD"
    ];
    return parts.filter(p => p.length > 0).join("\n");
}

function openQrCodeModal(contact) {
    const vcard = generateVCard(contact);
    const encodedData = encodeURIComponent(vcard);
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedData}`;
    elements.qrCodeImg.src = qrUrl;
    elements.qrContactName.textContent = contact.name;
    elements.qrModal.style.display = 'flex';
}

function closeQrCodeModal() {
    elements.qrModal.style.display = 'none';
    elements.qrCodeImg.src = '';
}

// 2. CSV/JSON Import/Export
function exportContactsAsJSON() {
    const dataStr = JSON.stringify(state.contacts, null, 4);
    triggerFileDownload(dataStr, "contacts.json", "application/json");
    showToast("Export Success", "Downloaded contacts as JSON file", "success");
}

function exportContactsAsCSV() {
    const headers = ["ID", "Name", "Phone", "Email", "Company", "Tags", "Favorite", "Notes", "Avatar", "DateAdded"];
    const rows = state.contacts.map(c => [
        c.id,
        c.name,
        c.phoneNumber,
        c.email,
        c.company,
        c.tags.join(";"),
        c.isFavorite ? "true" : "false",
        c.notes,
        c.avatar,
        c.dateAdded
    ]);
    
    const csvContent = [headers, ...rows]
        .map(r => r.map(val => `"${(val || "").replace(/"/g, '""')}"`).join(","))
        .join("\n");
        
    triggerFileDownload(csvContent, "contacts.csv", "text/csv;charset=utf-8;");
    showToast("Export Success", "Downloaded contacts as CSV file", "success");
}

function triggerFileDownload(content, filename, contentType) {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function handleImportFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async function(evt) {
        const text = evt.target.result;
        let importedList = [];
        
        try {
            if (file.name.endsWith('.json')) {
                importedList = JSON.parse(text);
                if (!Array.isArray(importedList)) {
                    throw new Error("JSON file must contain an array of contacts.");
                }
            } else if (file.name.endsWith('.csv')) {
                importedList = parseCSV(text);
            } else {
                throw new Error("Unsupported file format. Please upload .csv or .json");
            }
            
            if (importedList.length === 0) {
                showToast("Import Empty", "No contacts found in file.", "info");
                return;
            }
            
            showToast("Import Started", `Importing ${importedList.length} contacts...`, "info");
            
            let successCount = 0;
            let failCount = 0;
            
            for (const contact of importedList) {
                try {
                    const payload = {
                        name: contact.name || "Unnamed",
                        phoneNumber: contact.phoneNumber || "",
                        email: contact.email || "",
                        company: contact.company || "",
                        tags: Array.isArray(contact.tags) ? contact.tags : (contact.tags ? contact.tags.split(";").map(t => t.trim()) : []),
                        isFavorite: contact.isFavorite === true || contact.isFavorite === "true",
                        notes: contact.notes || "",
                        avatar: contact.avatar || "",
                        dateAdded: contact.dateAdded || ""
                    };
                    
                    const url = `/api/contacts?force=true`;
                    const res = await fetch(url, {
                         method: 'POST',
                         headers: { 'Content-Type': 'application/json' },
                         body: JSON.stringify(payload)
                    });
                    
                    if (res.ok) {
                        successCount++;
                    } else {
                        failCount++;
                    }
                } catch (err) {
                    failCount++;
                }
            }
            
            showToast("Import Complete", `Imported: ${successCount}. Failures: ${failCount}`, successCount > 0 ? "success" : "error");
            loadContacts();
        } catch (err) {
            showToast("Import Failed", err.message, "error");
        } finally {
            elements.importFileInput.value = "";
        }
    };
    reader.readAsText(file);
}

function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length <= 1) return [];
    
    const headers = splitCSVLine(lines[0]).map(h => h.toLowerCase().trim());
    const nameIdx = headers.indexOf("name");
    const phoneIdx = headers.indexOf("phone") !== -1 ? headers.indexOf("phone") : headers.indexOf("phonenumber");
    const emailIdx = headers.indexOf("email");
    const companyIdx = headers.indexOf("company");
    const tagsIdx = headers.indexOf("tags");
    const favIdx = headers.indexOf("favorite") !== -1 ? headers.indexOf("favorite") : headers.indexOf("isfavorite");
    const notesIdx = headers.indexOf("notes");
    const avatarIdx = headers.indexOf("avatar");
    const dateIdx = headers.indexOf("dateadded");
    
    const result = [];
    for (let i = 1; i < lines.length; i++) {
        const cells = splitCSVLine(lines[i]);
        if (cells.length === 0) continue;
        
        result.push({
            name: nameIdx !== -1 ? cells[nameIdx] : "",
            phoneNumber: phoneIdx !== -1 ? cells[phoneIdx] : "",
            email: emailIdx !== -1 ? cells[emailIdx] : "",
            company: companyIdx !== -1 ? cells[companyIdx] : "",
            tags: tagsIdx !== -1 && cells[tagsIdx] ? cells[tagsIdx].split(";").map(t => t.trim()) : [],
            isFavorite: favIdx !== -1 ? cells[favIdx].toLowerCase() === "true" : false,
            notes: notesIdx !== -1 ? cells[notesIdx] : "",
            avatar: avatarIdx !== -1 ? cells[avatarIdx] : "",
            dateAdded: dateIdx !== -1 ? cells[dateIdx] : ""
        });
    }
    return result;
}

function splitCSVLine(line) {
    const result = [];
    let current = "";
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
            current = "";
        } else {
            current += char;
        }
    }
    result.push(current);
    return result;
}

// 3. Detail Drawer
function openDetailDrawer(contact) {
    activeDetailContact = contact;
    
    elements.drawerName.textContent = contact.name;
    elements.drawerCompany.innerHTML = contact.company ? `<i class="fa-solid fa-briefcase"></i> ${escapeHtml(contact.company)}` : `<span class="label-helper">No Company</span>`;
    elements.drawerDate.textContent = `Added on ${contact.dateAdded || 'N/A'}`;
    elements.drawerPhone.textContent = contact.phoneNumber;
    elements.drawerPhone.href = `tel:${contact.phoneNumber}`;
    elements.drawerEmail.textContent = contact.email;
    elements.drawerEmail.href = `mailto:${contact.email}`;
    
    if (contact.isFavorite) {
        elements.drawerFavBtn.classList.add('active');
        elements.drawerFavBtn.querySelector('i').className = 'fa-solid fa-star';
    } else {
        elements.drawerFavBtn.classList.remove('active');
        elements.drawerFavBtn.querySelector('i').className = 'fa-regular fa-star';
    }
    
    elements.drawerTagsWrap.innerHTML = '';
    if (contact.tags.length === 0) {
        elements.drawerTagsWrap.innerHTML = '<span class="label-helper">No tags assigned.</span>';
    } else {
        contact.tags.forEach(t => {
            const pill = document.createElement('span');
            pill.className = 'tag-pill';
            
            const lowerT = t.toLowerCase();
            let dotColor = '#9ca3af';
            if (lowerT === 'work') dotColor = '#6366f1';
            else if (lowerT === 'tech') dotColor = '#06b6d4';
            else if (lowerT === 'friends') dotColor = '#ec4899';
            else if (lowerT === 'family') dotColor = '#10b981';
            else if (lowerT === 'testing' || lowerT === 'qa') dotColor = '#f59e0b';
            
            pill.innerHTML = `<span class="tag-dot" style="background-color: ${dotColor}"></span>${escapeHtml(t)}`;
            elements.drawerTagsWrap.appendChild(pill);
        });
    }
    
    elements.drawerNotesInput.value = contact.notes || '';
    elements.notesStatus.textContent = 'All changes saved';
    elements.notesStatus.className = 'notes-status';
    
    elements.drawerAvatar.innerHTML = '';
    if (contact.avatar) {
        elements.drawerAvatar.innerHTML = `<img src="${contact.avatar}" alt="${contact.name}">`;
    } else {
        const initials = contact.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
        elements.drawerAvatar.textContent = initials;
        elements.drawerAvatar.style.background = getAvatarGradientStyle(contact.name);
    }
    
    elements.detailDrawer.classList.add('open');
}

function closeDetailDrawer() {
    elements.detailDrawer.classList.remove('open');
    
    if (notesSaveTimeout) {
        clearTimeout(notesSaveTimeout);
        executeNotesSave();
    }
    
    activeDetailContact = null;
}

function queueNotesSave() {
    elements.notesStatus.textContent = 'Saving...';
    elements.notesStatus.className = 'notes-status saving';
    
    if (notesSaveTimeout) clearTimeout(notesSaveTimeout);
    notesSaveTimeout = setTimeout(() => {
        executeNotesSave();
    }, 1500);
}

async function executeNotesSave() {
    if (!activeDetailContact) return;
    const notesVal = elements.drawerNotesInput.value;
    
    const updatedContactData = {
        name: activeDetailContact.name,
        phoneNumber: activeDetailContact.phoneNumber,
        email: activeDetailContact.email,
        company: activeDetailContact.company,
        tags: activeDetailContact.tags,
        isFavorite: activeDetailContact.isFavorite,
        avatar: activeDetailContact.avatar,
        notes: notesVal,
        dateAdded: activeDetailContact.dateAdded
    };
    
    try {
        const response = await fetch(`/api/contacts/${activeDetailContact.id}?force=true`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedContactData)
        });
        
        if (!response.ok) throw new Error("Auto-save failed.");
        const saved = await response.json();
        
        state.contacts = state.contacts.map(c => c.id === activeDetailContact.id ? saved : c);
        activeDetailContact = saved;
        
        elements.notesStatus.textContent = 'All changes saved';
        elements.notesStatus.className = 'notes-status';
    } catch (err) {
        elements.notesStatus.textContent = 'Failed to save changes';
        elements.notesStatus.className = 'notes-status error';
    }
}

// 4. Custom Preset Avatars / File Upload
function renderAvatarPresets() {
    elements.avatarPresetsGrid.innerHTML = '';
    MEMOJI_PRESETS.forEach((url, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-avatar-btn';
        btn.innerHTML = `<img src="${url}" alt="Preset Memoji ${index + 1}">`;
        btn.addEventListener('click', () => {
            selectPresetAvatar(url);
        });
        elements.avatarPresetsGrid.appendChild(btn);
    });
}

function selectPresetAvatar(url) {
    document.querySelectorAll('.preset-avatar-btn').forEach(btn => {
        const img = btn.querySelector('img');
        if (img && img.getAttribute('src') === url) {
            btn.classList.add('selected');
        } else {
            btn.classList.remove('selected');
        }
    });
    elements.formAvatarValue.value = url;
    elements.avatarFilename.textContent = "Preset Selected";
    elements.clearAvatarBtn.style.display = 'inline-flex';
}

function handleAvatarFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 1.5 * 1024 * 1024) {
        showToast("File Too Large", "Please upload an image smaller than 1.5 MB.", "error");
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(evt) {
        const base64 = evt.target.result;
        document.querySelectorAll('.preset-avatar-btn').forEach(btn => btn.classList.remove('selected'));
        elements.formAvatarValue.value = base64;
        elements.avatarFilename.textContent = file.name;
        elements.clearAvatarBtn.style.display = 'inline-flex';
    };
    reader.readAsDataURL(file);
}

function clearFormAvatar() {
    document.querySelectorAll('.preset-avatar-btn').forEach(btn => btn.classList.remove('selected'));
    elements.formAvatarValue.value = "";
    elements.formAvatarUpload.value = "";
    elements.avatarFilename.textContent = "";
    elements.clearAvatarBtn.style.display = 'none';
}

// 5. Global Tag Manager Modal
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
        const lowerTag = tag.toLowerCase();
        let dotColor = '#9ca3af';
        if (lowerTag === 'work') dotColor = '#6366f1';
        else if (lowerTag === 'tech') dotColor = '#06b6d4';
        else if (lowerTag === 'friends') dotColor = '#ec4899';
        else if (lowerTag === 'family') dotColor = '#10b981';
        else if (lowerTag === 'testing' || lowerTag === 'qa') dotColor = '#f59e0b';
        
        const row = document.createElement('div');
        row.className = 'tag-manager-row';
        row.innerHTML = `
            <span class="tag-manager-dot" style="background-color: ${dotColor}"></span>
            <input type="text" class="tag-manager-input" value="${escapeHtml(tag)}">
            <button class="btn btn-secondary btn-xs rename-btn" title="Rename Tag"><i class="fa-solid fa-pen-nib"></i></button>
            <button class="btn btn-danger btn-xs delete-btn" title="Delete Tag Globally"><i class="fa-solid fa-trash-can"></i></button>
        `;
        
        const inputEl = row.querySelector('.tag-manager-input');
        
        row.querySelector('.rename-btn').addEventListener('click', async () => {
            const newName = inputEl.value.trim();
            if (!newName || newName === tag) return;
            
            showToast("Updating...", "Updating tag on all contacts...", "info");
            
            let count = 0;
            for (const contact of state.contacts) {
                if (contact.tags.includes(tag)) {
                    const updatedTags = contact.tags.map(t => t === tag ? newName : t);
                    const payload = { ...contact, tags: updatedTags };
                    
                    await fetch(`/api/contacts/${contact.id}?force=true`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    count++;
                }
            }
            
            showToast("Tag Renamed", `Updated tag across ${count} contacts.`, "success");
            await loadContacts();
            renderTagManagerList();
        });
        
        row.querySelector('.delete-btn').addEventListener('click', async () => {
            if (!confirm(`Are you sure you want to remove tag #${tag} from all contacts?`)) return;
            
            showToast("Deleting...", "Deleting tag globally...", "info");
            
            let count = 0;
            for (const contact of state.contacts) {
                if (contact.tags.includes(tag)) {
                    const updatedTags = contact.tags.filter(t => t !== tag);
                    const payload = { ...contact, tags: updatedTags };
                    
                    await fetch(`/api/contacts/${contact.id}?force=true`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    count++;
                }
            }
            
            showToast("Tag Deleted", `Deleted tag from ${count} contacts.`, "success");
            await loadContacts();
            renderTagManagerList();
        });
        
        elements.tagManagerList.appendChild(row);
    });
}

// 6. Analytics Modal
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
        elements.analyticsRingBar.style.strokeDashoffset = 251.2;
        elements.analyticsFavPercent.textContent = "0%";
        elements.analyticsFavText.textContent = "0 contacts in workspace";
    } else {
        const percent = Math.round((favorites / total) * 100);
        const circleOffset = 251.2 - (251.2 * percent) / 100;
        elements.analyticsRingBar.style.strokeDashoffset = circleOffset;
        elements.analyticsFavPercent.textContent = `${percent}%`;
        elements.analyticsFavText.textContent = `${favorites}/${total} contacts pinned as favorites`;
    }
    
    const companyCounts = {};
    state.contacts.forEach(c => {
        if (c.company) {
            companyCounts[c.company] = (companyCounts[c.company] || 0) + 1;
        }
    });
    
    const sortedCompanies = Object.entries(companyCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
        
    elements.analyticsCompanyList.innerHTML = '';
    if (sortedCompanies.length === 0) {
        elements.analyticsCompanyList.innerHTML = '<p class="label-helper">No company data available.</p>';
    } else {
        const maxCompanyCount = Math.max(...sortedCompanies.map(c => c[1]));
        sortedCompanies.forEach(([company, count]) => {
            const widthPercent = (count / maxCompanyCount) * 100;
            const row = document.createElement('div');
            row.className = 'chart-bar-row';
            row.innerHTML = `
                <div class="chart-bar-header">
                    <span>${escapeHtml(company)}</span>
                    <span>${count} contact${count > 1 ? 's' : ''}</span>
                </div>
                <div class="chart-bar-bg">
                    <div class="chart-bar-fill" style="width: 0%;"></div>
                </div>
            `;
            elements.analyticsCompanyList.appendChild(row);
            setTimeout(() => {
                const fill = row.querySelector('.chart-bar-fill');
                if (fill) fill.style.width = `${widthPercent}%`;
            }, 100);
        });
    }
    
    const tagCounts = {};
    state.contacts.forEach(c => {
        c.tags.forEach(t => {
            tagCounts[t] = (tagCounts[t] || 0) + 1;
        });
    });
    
    const sortedTags = Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
        
    elements.analyticsTagList.innerHTML = '';
    if (sortedTags.length === 0) {
        elements.analyticsTagList.innerHTML = '<p class="label-helper">No tags defined yet.</p>';
    } else {
        const maxTagCount = Math.max(...sortedTags.map(t => t[1]));
        sortedTags.forEach(([tag, count]) => {
            const widthPercent = (count / maxTagCount) * 100;
            const row = document.createElement('div');
            row.className = 'chart-bar-row';
            row.innerHTML = `
                <div class="chart-bar-header">
                    <span>#${escapeHtml(tag)}</span>
                    <span>Used ${count} time${count > 1 ? 's' : ''}</span>
                </div>
                <div class="chart-bar-bg">
                    <div class="chart-bar-fill" style="width: 0%;"></div>
                </div>
            `;
            elements.analyticsTagList.appendChild(row);
            setTimeout(() => {
                const fill = row.querySelector('.chart-bar-fill');
                if (fill) fill.style.width = `${widthPercent}%`;
            }, 100);
        });
    }
}
