// Base API configuration
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:8081/api' 
    : '/api';

const ADMIN_TOKEN = 'admin-secret-token-123';

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    const pageName = path.substring(path.lastIndexOf('/') + 1);

    // 1. Session Protection Check
    if (pageName === 'admin-login.html') {
        initLogin();
        return; // Skip dashboard logic
    }

    // Redirect to login if token flag is not set
    if (localStorage.getItem('isSymposiumAdmin') !== 'true') {
        window.location.href = 'admin-login.html';
        return;
    }

    // Highlight active sidebar item
    highlightSidebar(pageName);

    // Initialize Page Content
    if (pageName === 'admin-dashboard.html') {
        loadDashboardStats();
    } else if (pageName === 'admin-schedule.html') {
        initScheduleManager();
    } else if (pageName === 'admin-speakers.html') {
        initSpeakersManager();
    } else if (pageName === 'admin-announcements.html') {
        initAnnouncementsManager();
    } else if (pageName === 'admin-registrations.html') {
        initRegistrationsManager();
    }
});

// Helper for standard authenticated headers
function getHeaders() {
    return {
        'Content-Type': 'application/json',
        'X-Admin-Token': ADMIN_TOKEN
    };
}

// Highlight sidebar current page
function highlightSidebar(pageName) {
    const links = document.querySelectorAll('.sidebar-item');
    links.forEach(item => {
        const link = item.querySelector('a');
        if (link && link.getAttribute('href') === pageName) {
            item.classList.add('active');
        }
    });

    // Setup logout handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('isSymposiumAdmin');
            window.location.href = 'admin-login.html';
        });
    }
}

// Admin Login Form
function initLogin() {
    const form = document.getElementById('loginForm');
    const alertBox = document.getElementById('loginAlert');

    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        alertBox.style.display = 'none';

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        if (username === 'admin' && password === 'admin123') {
            localStorage.setItem('isSymposiumAdmin', 'true');
            window.location.href = 'admin-dashboard.html';
        } else {
            alertBox.innerText = 'Invalid username or password.';
            alertBox.style.display = 'block';
        }
    });
}

// Load Dashboard Summary Statistics
async function loadDashboardStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/registrations/stats`, {
            headers: getHeaders()
        });

        if (!response.ok) throw new Error('Failed to fetch dashboard stats');
        const stats = await response.json();

        document.getElementById('stat-registrations').innerText = stats.totalRegistrations || 0;
        document.getElementById('stat-speakers').innerText = stats.totalSpeakers || 0;
        document.getElementById('stat-sessions').innerText = stats.totalSessions || 0;
        document.getElementById('stat-announcements').innerText = stats.totalAnnouncements || 0;

    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

/* ==========================================================================
   SCHEDULE MANAGER (CRUD)
   ========================================================================== */
let schedulesList = [];
let editingScheduleId = null;

function initScheduleManager() {
    const modal = document.getElementById('scheduleModal');
    const openBtn = document.getElementById('openAddModalBtn');
    const closeBtn = document.querySelector('.modal-close');
    const cancelBtn = document.querySelector('.btn-cancel');
    const form = document.getElementById('scheduleForm');

    // Load schedule list
    loadSchedules();

    // Modal behavior
    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            editingScheduleId = null;
            document.getElementById('modalTitle').innerText = 'Add New Session';
            form.reset();
            modal.classList.add('open');
        });
    }

    const closeModal = () => modal.classList.remove('open');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    // Save handler
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('sessionTitle').value.trim();
            const time = document.getElementById('sessionTime').value.trim();
            const venue = document.getElementById('sessionVenue').value.trim();
            const track = document.getElementById('sessionTrack').value;

            const payload = { title, time, venue, track };

            try {
                let url = `${API_BASE_URL}/schedule`;
                let method = 'POST';

                if (editingScheduleId !== null) {
                    url = `${API_BASE_URL}/schedule/${editingScheduleId}`;
                    method = 'PUT';
                }

                const response = await fetch(url, {
                    method: method,
                    headers: getHeaders(),
                    body: JSON.stringify(payload)
                });

                if (!response.ok) throw new Error('Save schedule failed');
                closeModal();
                loadSchedules();
            } catch (error) {
                console.error('Error saving session:', error);
                alert('Failed to save session. Please try again.');
            }
        });
    }
}

async function loadSchedules() {
    const tbody = document.getElementById('scheduleTableBody');
    if (!tbody) return;

    try {
        const response = await fetch(`${API_BASE_URL}/schedule`);
        if (!response.ok) throw new Error('Failed to load schedules');
        schedulesList = await response.json();

        tbody.innerHTML = '';
        if (schedulesList.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No sessions found. Add a session to get started.</td></tr>';
            return;
        }

        schedulesList.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${escapeHTML(item.title)}</strong></td>
                <td>${escapeHTML(item.time)}</td>
                <td>${escapeHTML(item.venue)}</td>
                <td><span class="schedule-track ${getTrackClass(item.track)}" style="font-size:11px; padding:3px 8px; border-radius:100px; display:inline-block; font-weight:600; text-transform:uppercase;">${escapeHTML(item.track)}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action btn-edit" onclick="editSchedule(${item.id})">Edit</button>
                        <button class="btn-action btn-delete" onclick="deleteSchedule(${item.id})">Delete</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading schedules:', error);
        tbody.innerHTML = '<tr><td colspan="5" style="color:red; text-align:center;">Error loading schedules.</td></tr>';
    }
}

window.editSchedule = function(id) {
    const item = schedulesList.find(s => s.id === id);
    if (!item) return;

    editingScheduleId = id;
    document.getElementById('modalTitle').innerText = 'Edit Session';
    document.getElementById('sessionTitle').value = item.title;
    document.getElementById('sessionTime').value = item.time;
    document.getElementById('sessionVenue').value = item.venue;
    document.getElementById('sessionTrack').value = item.track;

    document.getElementById('scheduleModal').classList.add('open');
};

window.deleteSchedule = async function(id) {
    if (!confirm('Are you sure you want to delete this session?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/schedule/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });

        if (!response.ok) throw new Error('Delete session failed');
        loadSchedules();
    } catch (error) {
        console.error('Error deleting session:', error);
        alert('Failed to delete session.');
    }
};

/* ==========================================================================
   SPEAKERS MANAGER (CRUD)
   ========================================================================== */
let speakersList = [];
let editingSpeakerId = null;

function initSpeakersManager() {
    const modal = document.getElementById('speakerModal');
    const openBtn = document.getElementById('openAddModalBtn');
    const closeBtn = document.querySelector('.modal-close');
    const cancelBtn = document.querySelector('.btn-cancel');
    const form = document.getElementById('speakerForm');

    loadSpeakers();

    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            editingSpeakerId = null;
            document.getElementById('modalTitle').innerText = 'Add New Speaker';
            form.reset();
            modal.classList.add('open');
        });
    }

    const closeModal = () => modal.classList.remove('open');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('speakerName').value.trim();
            const designation = document.getElementById('speakerDesignation').value.trim();
            const topic = document.getElementById('speakerTopic').value.trim();
            const bio = document.getElementById('speakerBio').value.trim();
            const photoUrl = document.getElementById('speakerPhoto').value.trim();

            const payload = { name, designation, topic, bio, photoUrl };

            try {
                let url = `${API_BASE_URL}/speakers`;
                let method = 'POST';

                if (editingSpeakerId !== null) {
                    url = `${API_BASE_URL}/speakers/${editingSpeakerId}`;
                    method = 'PUT';
                }

                const response = await fetch(url, {
                    method: method,
                    headers: getHeaders(),
                    body: JSON.stringify(payload)
                });

                if (!response.ok) throw new Error('Save speaker failed');
                closeModal();
                loadSpeakers();
            } catch (error) {
                console.error('Error saving speaker:', error);
                alert('Failed to save speaker.');
            }
        });
    }
}

async function loadSpeakers() {
    const tbody = document.getElementById('speakersTableBody');
    if (!tbody) return;

    try {
        const response = await fetch(`${API_BASE_URL}/speakers`);
        if (!response.ok) throw new Error('Failed to load speakers');
        speakersList = await response.json();

        tbody.innerHTML = '';
        if (speakersList.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No speakers found.</td></tr>';
            return;
        }

        speakersList.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <img src="${escapeHTML(item.photoUrl)}" style="width:36px; height:36px; border-radius:50%; object-fit:cover;" onerror="this.src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200';">
                        <strong>${escapeHTML(item.name)}</strong>
                    </div>
                </td>
                <td>${escapeHTML(item.designation)}</td>
                <td>${escapeHTML(item.topic)}</td>
                <td class="col-bio" title="${escapeHTML(item.bio)}">${escapeHTML(item.bio)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action btn-edit" onclick="editSpeaker(${item.id})">Edit</button>
                        <button class="btn-action btn-delete" onclick="deleteSpeaker(${item.id})">Delete</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading speakers:', error);
        tbody.innerHTML = '<tr><td colspan="5" style="color:red; text-align:center;">Error loading speakers.</td></tr>';
    }
}

window.editSpeaker = function(id) {
    const item = speakersList.find(s => s.id === id);
    if (!item) return;

    editingSpeakerId = id;
    document.getElementById('modalTitle').innerText = 'Edit Speaker';
    document.getElementById('speakerName').value = item.name;
    document.getElementById('speakerDesignation').value = item.designation;
    document.getElementById('speakerTopic').value = item.topic;
    document.getElementById('speakerBio').value = item.bio;
    document.getElementById('speakerPhoto').value = item.photoUrl;

    document.getElementById('speakerModal').classList.add('open');
};

window.deleteSpeaker = async function(id) {
    if (!confirm('Are you sure you want to delete this speaker?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/speakers/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });

        if (!response.ok) throw new Error('Delete speaker failed');
        loadSpeakers();
    } catch (error) {
        console.error('Error deleting speaker:', error);
        alert('Failed to delete speaker.');
    }
};

/* ==========================================================================
   ANNOUNCEMENTS MANAGER (CRUD)
   ========================================================================== */
let announcementsList = [];
let editingAnnouncementId = null;

function initAnnouncementsManager() {
    const modal = document.getElementById('announcementModal');
    const openBtn = document.getElementById('openAddModalBtn');
    const closeBtn = document.querySelector('.modal-close');
    const cancelBtn = document.querySelector('.btn-cancel');
    const form = document.getElementById('announcementForm');

    loadAnnouncements();

    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            editingAnnouncementId = null;
            document.getElementById('modalTitle').innerText = 'Add New Announcement';
            form.reset();
            modal.classList.add('open');
        });
    }

    const closeModal = () => modal.classList.remove('open');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('annTitle').value.trim();
            const description = document.getElementById('annDesc').value.trim();
            const date = document.getElementById('annDate').value; // YYYY-MM-DD

            const payload = { title, description };
            if (date) {
                payload.date = date;
            }

            try {
                let url = `${API_BASE_URL}/announcements`;
                let method = 'POST';

                if (editingAnnouncementId !== null) {
                    url = `${API_BASE_URL}/announcements/${editingAnnouncementId}`;
                    method = 'PUT';
                }

                const response = await fetch(url, {
                    method: method,
                    headers: getHeaders(),
                    body: JSON.stringify(payload)
                });

                if (!response.ok) throw new Error('Save announcement failed');
                closeModal();
                loadAnnouncements();
            } catch (error) {
                console.error('Error saving announcement:', error);
                alert('Failed to save announcement.');
            }
        });
    }
}

async function loadAnnouncements() {
    const tbody = document.getElementById('announcementsTableBody');
    if (!tbody) return;

    try {
        const response = await fetch(`${API_BASE_URL}/announcements`);
        if (!response.ok) throw new Error('Failed to load announcements');
        announcementsList = await response.json();

        tbody.innerHTML = '';
        if (announcementsList.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No announcements found.</td></tr>';
            return;
        }

        announcementsList.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${escapeHTML(item.title)}</strong></td>
                <td class="col-bio" title="${escapeHTML(item.description)}">${escapeHTML(item.description)}</td>
                <td>${escapeHTML(item.date)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action btn-edit" onclick="editAnnouncement(${item.id})">Edit</button>
                        <button class="btn-action btn-delete" onclick="deleteAnnouncement(${item.id})">Delete</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading announcements:', error);
        tbody.innerHTML = '<tr><td colspan="4" style="color:red; text-align:center;">Error loading announcements.</td></tr>';
    }
}

window.editAnnouncement = function(id) {
    const item = announcementsList.find(a => a.id === id);
    if (!item) return;

    editingAnnouncementId = id;
    document.getElementById('modalTitle').innerText = 'Edit Announcement';
    document.getElementById('annTitle').value = item.title;
    document.getElementById('annDesc').value = item.description;
    document.getElementById('annDate').value = item.date;

    document.getElementById('announcementModal').classList.add('open');
};

window.deleteAnnouncement = async function(id) {
    if (!confirm('Are you sure you want to delete this announcement?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/announcements/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });

        if (!response.ok) throw new Error('Delete announcement failed');
        loadAnnouncements();
    } catch (error) {
        console.error('Error deleting announcement:', error);
        alert('Failed to delete announcement.');
    }
};

/* ==========================================================================
   REGISTRATIONS MANAGER (VIEW & DELETE)
   ========================================================================== */
function initRegistrationsManager() {
    loadRegistrations();
}

async function loadRegistrations() {
    const tbody = document.getElementById('registrationsTableBody');
    if (!tbody) return;

    try {
        const response = await fetch(`${API_BASE_URL}/registrations`, {
            headers: getHeaders()
        });

        if (!response.ok) throw new Error('Failed to load registrations');
        const list = await response.json();

        tbody.innerHTML = '';
        if (list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No student registrations recorded yet.</td></tr>';
            return;
        }

        list.forEach(item => {
            const dateStr = item.registeredOn ? new Date(item.registeredOn).toLocaleString() : 'N/A';
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${escapeHTML(item.fullName)}</strong></td>
                <td>${escapeHTML(item.email)}</td>
                <td>${escapeHTML(item.phone)}</td>
                <td>${escapeHTML(item.college)}</td>
                <td><span class="schedule-track ${getTrackClass(item.track)}" style="font-size:11px; padding:3px 8px; border-radius:100px; display:inline-block; font-weight:600; text-transform:uppercase;">${escapeHTML(item.track)}</span></td>
                <td>${dateStr}</td>
                <td>
                    <button class="btn-action btn-delete" onclick="deleteRegistration(${item.id})">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading registrations:', error);
        tbody.innerHTML = '<tr><td colspan="7" style="color:red; text-align:center;">Error loading registrations from backend.</td></tr>';
    }
}

window.deleteRegistration = async function(id) {
    if (!confirm('Are you sure you want to delete this student registration?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/registrations/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });

        if (!response.ok) throw new Error('Delete registration failed');
        loadRegistrations();
    } catch (error) {
        console.error('Error deleting registration:', error);
        alert('Failed to delete student registration.');
    }
};

/* ==========================================================================
   UTILITIES
   ========================================================================== */
function getTrackClass(track) {
    const t = track.toLowerCase();
    if (t.includes('web') || t.includes('frontend') || t.includes('dev')) return 'track-web';
    if (t.includes('ai') || t.includes('machine') || t.includes('intelligence')) return 'track-ai';
    if (t.includes('cyber') || t.includes('security') || t.includes('hack')) return 'track-sec';
    return 'track-other';
}

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
