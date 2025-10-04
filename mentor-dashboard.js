// mentor-dashboard.js

document.addEventListener('DOMContentLoaded', () => {
    // Get references to DOM elements
    const menteeGrid = document.getElementById('mentee-grid');
    const requestsGrid = document.getElementById('requests-grid');
    const mentorNameSpan = document.getElementById('mentor-name');
    const helpedCount = document.getElementById('helped-count');
    const verifiedStatus = document.getElementById('verified-status');
    const upcomingSessionsList = document.getElementById('upcoming-sessions-list');
    const officeHoursBtn = document.getElementById('office-hours-btn');

    // Initialize Firebase references
    const auth = firebase.auth();
    const db = firebase.firestore();

    // Load our JSON data
    let appData = {};
    
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            appData = data;
            displayActiveSessions(data.activeSessions);
            displaySessionRequests(data.sessionRequests);
            updateMentorStats(data.mentorStats);
            displayUpcomingSessions(data.upcomingSessions);
        })
        .catch(error => {
            console.error('Error loading data:', error);
            menteeGrid.innerHTML = '<p class="error">Error loading data. Please try again.</p>';
        });

    function displayActiveSessions(sessions) {
        if (!sessions || sessions.length === 0) {
            menteeGrid.innerHTML = '<p class="no-content">No active sessions at the moment.</p>';
            return;
        }

        menteeGrid.innerHTML = sessions.map(session => `
            <div class="card session-card">
                <div class="session-header">
                    <img src="${session.menteeAvatar}" alt="${session.menteeName}" class="mentee-avatar">
                    <div class="session-info">
                        <h3>${session.menteeName}</h3>
                        <p class="session-topic">${session.topic}</p>
                    </div>
                    <span class="session-duration">
                        <i class="fas fa-clock"></i> ${formatDuration(session.duration)}
                    </span>
                </div>
                <div class="session-content">
                    <p class="session-description">${session.description}</p>
                    <div class="session-tags">
                        ${session.tags.map(tag => `<span class="topic-tag">${tag}</span>`).join('')}
                    </div>
                </div>
                <div class="session-actions">
                    <button class="btn btn-primary" onclick="window.open('${session.meetingLink}', '_blank')">
                        <i class="fas fa-video"></i> Join Meeting
                    </button>
                    <button class="btn btn-outline" onclick="viewSessionNotes('${session.id}')">
                        <i class="fas fa-notes-medical"></i> View Notes
                    </button>
                </div>
            </div>
        `).join('');
    }

    function displaySessionRequests(requests) {
        if (!requests || requests.length === 0) {
            requestsGrid.innerHTML = '<p class="no-content">No pending session requests.</p>';
            return;
        }

        requestsGrid.innerHTML = requests.map(request => `
            <div class="card request-card">
                <div class="request-header">
                    <img src="${request.menteeAvatar}" alt="${request.menteeName}" class="mentee-avatar">
                    <div class="request-info">
                        <h3>${request.menteeName}</h3>
                        <p class="request-topic">${request.topic}</p>
                    </div>
                    <span class="request-timing">
                        <i class="fas fa-clock"></i> ${formatTime(request.preferredTime)}
                    </span>
                </div>
                <div class="request-content">
                    <p class="request-description">${request.description}</p>
                    <div class="request-tags">
                        ${request.tags.map(tag => `<span class="topic-tag">${tag}</span>`).join('')}
                    </div>
                </div>
                <div class="request-actions">
                    <button class="btn btn-primary accept-btn" data-request-id="${request.id}">
                        <i class="fas fa-check"></i> Accept
                    </button>
                    <button class="btn btn-outline decline-btn" data-request-id="${request.id}">
                        <i class="fas fa-times"></i> Decline
                    </button>
                </div>
            </div>
        `).join('');

        setupRequestActions();
    }

    function updateMentorStats(stats) {
        if (stats) {
            helpedCount.textContent = formatNumber(stats.studentsHelped);
            verifiedStatus.innerHTML = stats.isVerified ? 
                '<span class="verified"><i class="fas fa-check-circle"></i> Verified Mentor</span>' :
                'Pending Verification';
        }
    }

    function displayUpcomingSessions(sessions) {
        if (!sessions || sessions.length === 0) {
            upcomingSessionsList.innerHTML = '<p class="no-content">No upcoming sessions</p>';
            return;
        }

        upcomingSessionsList.innerHTML = sessions.map(session => `
            <div class="upcoming-session-item">
                <div class="session-time">
                    <i class="fas fa-calendar"></i>
                    ${formatDateTime(session.startTime)}
                </div>
                <div class="session-mentee">
                    <img src="${session.menteeAvatar}" alt="${session.menteeName}" class="mentee-avatar-small">
                    ${session.menteeName}
                </div>
                <span class="session-topic">${session.topic}</span>
            </div>
        `).join('');
    }

    function setupRequestActions() {
        document.querySelectorAll('.accept-btn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const requestId = e.currentTarget.dataset.requestId;
                const request = appData.sessionRequests.find(r => r.id === requestId);
                showNotification(`Accepted session with ${request.menteeName}`);
                // TODO: Implement actual accept logic
            });
        });

        document.querySelectorAll('.decline-btn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const requestId = e.currentTarget.dataset.requestId;
                const request = appData.sessionRequests.find(r => r.id === requestId);
                if (confirm(`Are you sure you want to decline the session with ${request.menteeName}?`)) {
                    showNotification(`Declined session with ${request.menteeName}`);
                    // TODO: Implement actual decline logic
                }
            });
        });
    }

    officeHoursBtn.addEventListener('click', () => {
        showNotification('Office hours setting coming soon!');
    });

    // Helper functions
    function formatNumber(num) {
        return num >= 1000 ? (num/1000).toFixed(1) + 'k' : num;
    }

    function formatDuration(minutes) {
        return minutes >= 60 ? 
            `${Math.floor(minutes/60)}h ${minutes%60}m` : 
            `${minutes}m`;
    }

    function formatTime(dateString) {
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }

    function formatDateTime(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }

    function showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            ${message}
        `;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
});