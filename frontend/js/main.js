// Base API configuration
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:8081/api' 
    : '/api';

document.addEventListener('DOMContentLoaded', () => {
    // Mobil nav toggle
    initMobileNav();

    // Load page-specific functions
    const path = window.location.pathname;
    const pageName = path.substring(path.lastIndexOf('/') + 1);

    if (pageName === 'index.html' || pageName === '') {
        initCountdown();
        fetchLatestAnnouncements();
    } else if (pageName === 'schedule.html') {
        fetchSchedule();
    } else if (pageName === 'speakers.html') {
        fetchSpeakers();
    } else if (pageName === 'register.html') {
        initRegistrationForm();
    }
});

// Mobile Navigation Toggle
function initMobileNav() {
    const toggleBtn = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (toggleBtn && navLinks) {
        toggleBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            toggleBtn.innerHTML = navLinks.classList.contains('active') ? '&#10005;' : '&#9776;';
        });
    }
}

// Countdown Timer
function initCountdown() {
    // Set event date to October 24, 2026 (target in the future relative to July 2026)
    const targetDate = new Date('October 24, 2026 09:00:00').getTime();

    const daysVal = document.getElementById('days');
    const hoursVal = document.getElementById('hours');
    const minutesVal = document.getElementById('minutes');
    const secondsVal = document.getElementById('seconds');

    if (!daysVal) return; // Exit if countdown element is not on page

    const timerInterval = setInterval(() => {
        const now = new Date().getTime();
        const difference = targetDate - now;

        if (difference < 0) {
            clearInterval(timerInterval);
            document.querySelector('.countdown-container').innerHTML = '<div class="countdown-value" style="font-size:24px; text-align:center;">The Event has Started!</div>';
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        daysVal.innerText = String(days).padStart(2, '0');
        hoursVal.innerText = String(hours).padStart(2, '0');
        minutesVal.innerText = String(minutes).padStart(2, '0');
        secondsVal.innerText = String(seconds).padStart(2, '0');
    }, 1000);
}

// Fetch latest 3 announcements for Homepage
async function fetchLatestAnnouncements() {
    const grid = document.getElementById('announcements-container');
    if (!grid) return;

    try {
        const response = await fetch(`${API_BASE_URL}/announcements`);
        if (!response.ok) throw new Error('Failed to fetch announcements');
        
        const announcements = await response.json();
        grid.innerHTML = '';

        if (announcements.length === 0) {
            grid.innerHTML = '<p class="text-secondary" style="text-align:center;">No announcements published yet.</p>';
            return;
        }

        // Sort by date descending and take top 3
        const sorted = announcements.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);

        sorted.forEach(ann => {
            const dateObj = new Date(ann.date);
            const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
            const day = dateObj.getDate();
            const month = months[dateObj.getMonth()];
            const year = dateObj.getFullYear();

            const card = document.createElement('div');
            card.className = 'announcement-card';
            card.innerHTML = `
                <div class="announcement-date">
                    ${day} ${month}
                    <span>${year}</span>
                </div>
                <div class="announcement-content">
                    <h3>${escapeHTML(ann.title)}</h3>
                    <p>${escapeHTML(ann.description)}</p>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Error fetching announcements:', error);
        grid.innerHTML = '<p style="color: red; text-align:center;">Error loading announcements. Please try again later.</p>';
    }
}

// Fetch and display Schedule grouped by Track/Day
async function fetchSchedule() {
    const container = document.getElementById('schedule-container');
    const tabs = document.querySelectorAll('.tab-btn');
    if (!container) return;

    try {
        const response = await fetch(`${API_BASE_URL}/schedule`);
        if (!response.ok) throw new Error('Failed to fetch schedule');
        
        const sessions = await response.json();
        
        // Setup filters
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                renderSessions(sessions, tab.dataset.track);
            });
        });

        // Initial render (all tracks)
        renderSessions(sessions, 'all');

    } catch (error) {
        console.error('Error fetching schedule:', error);
        container.innerHTML = '<p style="color: red; text-align:center; grid-column: 1/-1;">Error loading schedule. Please check back later.</p>';
    }
}

function renderSessions(sessions, filterTrack) {
    const container = document.getElementById('schedule-container');
    container.innerHTML = '';

    const filtered = filterTrack === 'all' 
        ? sessions 
        : sessions.filter(s => s.track.toLowerCase().includes(filterTrack.toLowerCase()) || filterTrack.toLowerCase().includes(s.track.toLowerCase()));

    if (filtered.length === 0) {
        container.innerHTML = '<p class="text-secondary" style="text-align:center; grid-column: 1/-1; padding: 40px 0;">No sessions scheduled for this track yet.</p>';
        return;
    }

    filtered.forEach(session => {
        const trackClass = getTrackClass(session.track);
        
        const card = document.createElement('div');
        card.className = 'schedule-card';
        card.innerHTML = `
            <span class="schedule-track ${trackClass}">${escapeHTML(session.track)}</span>
            <div class="schedule-time">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                ${escapeHTML(session.time)}
            </div>
            <h3>${escapeHTML(session.title)}</h3>
            <div class="schedule-meta">
                <div class="schedule-venue">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    ${escapeHTML(session.venue)}
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

function getTrackClass(track) {
    const t = track.toLowerCase();
    if (t.includes('web') || t.includes('frontend') || t.includes('dev')) return 'track-web';
    if (t.includes('ai') || t.includes('machine') || t.includes('intelligence')) return 'track-ai';
    if (t.includes('cyber') || t.includes('security') || t.includes('hack')) return 'track-sec';
    return 'track-other';
}

// Fetch and display speakers
async function fetchSpeakers() {
    const grid = document.getElementById('speakers-container');
    if (!grid) return;

    try {
        const response = await fetch(`${API_BASE_URL}/speakers`);
        if (!response.ok) throw new Error('Failed to fetch speakers');

        const speakers = await response.json();
        grid.innerHTML = '';

        if (speakers.length === 0) {
            grid.innerHTML = '<p class="text-secondary" style="text-align:center; grid-column: 1/-1;">Speakers list is currently empty.</p>';
            return;
        }

        speakers.forEach(speaker => {
            const card = document.createElement('div');
            card.className = 'speaker-card';
            card.innerHTML = `
                <div class="speaker-img-container">
                    <img class="speaker-img" src="${escapeHTML(speaker.photoUrl)}" alt="${escapeHTML(speaker.name)}" onerror="this.src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200';">
                </div>
                <div class="speaker-body">
                    <h3 class="speaker-name">${escapeHTML(speaker.name)}</h3>
                    <div class="speaker-designation">${escapeHTML(speaker.designation)}</div>
                    <div class="speaker-topic">Topic: ${escapeHTML(speaker.topic)}</div>
                    <p class="speaker-bio">${escapeHTML(speaker.bio)}</p>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Error fetching speakers:', error);
        grid.innerHTML = '<p style="color: red; text-align:center; grid-column: 1/-1;">Error loading speakers. Please try again later.</p>';
    }
}

// Setup and validate Registration form
function initRegistrationForm() {
    const form = document.getElementById('registrationForm');
    const alertBox = document.getElementById('formAlert');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Clear previous validations
        document.querySelectorAll('.form-group').forEach(grp => grp.classList.remove('invalid'));
        alertBox.style.display = 'none';

        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const college = document.getElementById('college').value.trim();
        const track = document.getElementById('track').value;

        // Client-side validations
        let isValid = true;

        if (!fullName) {
            setError('fullName', 'Full Name is required');
            isValid = false;
        }
        if (!email) {
            setError('email', 'Email is required');
            isValid = false;
        } else if (!validateEmail(email)) {
            setError('email', 'Invalid email format');
            isValid = false;
        }
        if (!phone) {
            setError('phone', 'Phone number is required');
            isValid = false;
        } else if (!/^[0-9]{10}$/.test(phone)) {
            setError('phone', 'Phone must be a valid 10-digit number');
            isValid = false;
        }
        if (!college) {
            setError('college', 'College/Organization name is required');
            isValid = false;
        }
        if (!track) {
            setError('track', 'Please select a track');
            isValid = false;
        }

        if (!isValid) return;

        // Prepare request body
        const payload = { fullName, email, phone, college, track };

        try {
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.status === 201) {
                showAlert('success', 'Registration Successful! We look forward to seeing you at the symposium.');
                form.reset();
            } else if (response.status === 400) {
                // Validation error payload from Spring Boot (GlobalExceptionHandler)
                const errors = await response.json();
                for (const field in errors) {
                    setError(field, errors[field]);
                }
                showAlert('danger', 'Please correct the highlighted validation errors.');
            } else {
                throw new Error('Server returned error response');
            }
        } catch (error) {
            console.error('Registration error:', error);
            showAlert('danger', 'An error occurred during submission. Please try again later.');
        }
    });
}

function setError(fieldId, message) {
    const input = document.getElementById(fieldId);
    if (input) {
        const group = input.closest('.form-group');
        if (group) {
            group.classList.add('invalid');
            const errorDiv = group.querySelector('.form-error');
            if (errorDiv) {
                errorDiv.innerText = message;
            }
        }
    }
}

function showAlert(type, message) {
    const alertBox = document.getElementById('formAlert');
    if (alertBox) {
        alertBox.className = `alert alert-${type}`;
        alertBox.innerText = message;
        alertBox.style.display = 'block';
        alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Utility function to escape HTML tags to avoid XSS in simple forms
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
