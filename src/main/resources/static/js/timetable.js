// Timetable Module - Redesigned Visual Grid and List View
let allTimetableData = [];
let currentTimetableView = 'grid'; // 'grid' or 'list'

function renderTimetableModule(container) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'Administrator';

    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
            <div>
                <h2 style="font-size:20px;font-weight:600;color:#0F172A;">Class Timetable</h2>
                <p style="color:var(--text-secondary);font-size:13px;">View weekly lecture schedule and substitute coverages</p>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
                <!-- View Toggle Buttons -->
                <div style="display:inline-flex;border:1px solid var(--border-color);border-radius:var(--radius-sm);overflow:hidden;background:var(--bg-white);">
                    <button class="btn btn-secondary btn-sm" id="viewToggleGrid" style="border:none;border-radius:0;background:var(--bg-hover);" onclick="switchTimetableView('grid')">
                        <i data-lucide="grid" style="width:14px;height:14px;"></i> Grid View
                    </button>
                    <button class="btn btn-secondary btn-sm" id="viewToggleList" style="border:none;border-radius:0;background:none;" onclick="switchTimetableView('list')">
                        <i data-lucide="list" style="width:14px;height:14px;"></i> List View
                    </button>
                </div>
                ${isAdmin ? `<button class="btn btn-primary btn-sm" onclick="showAddTimetableForm()">
                    <i data-lucide="calendar-plus" style="width:14px;height:14px;"></i> + Add Class
                </button>` : ''}
            </div>
        </div>

        <div class="search-wrapper" style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap;background:transparent;border:none;padding:0;">
            <div class="input-with-icon" style="flex:1;min-width:150px;">
                <div class="input-icon"><i data-lucide="user"></i></div>
                <select id="timetableFacultyFilter" class="form-control">
                    <option value="">All Faculty</option>
                </select>
            </div>
            <div class="input-with-icon" style="flex:1;min-width:150px;">
                <div class="input-icon"><i data-lucide="building-2"></i></div>
                <select id="timetableDepartmentFilter" class="form-control">
                    <option value="">All Departments</option>
                </select>
            </div>
            <div class="input-with-icon" style="flex:1;min-width:120px;">
                <div class="input-icon"><i data-lucide="clock"></i></div>
                <select id="timetableDayFilter" class="form-control">
                    <option value="">All Days</option>
                    <option value="MONDAY">Monday</option>
                    <option value="TUESDAY">Tuesday</option>
                    <option value="WEDNESDAY">Wednesday</option>
                    <option value="THURSDAY">Thursday</option>
                    <option value="FRIDAY">Friday</option>
                    <option value="SATURDAY">Saturday</option>
                </select>
            </div>
            <button class="btn btn-secondary" onclick="loadTimetable()">
                <i data-lucide="sliders-horizontal" style="width:14px;height:14px;"></i> Filter
            </button>
        </div>

        <!-- Render Container for Grid View -->
        <div id="timetableGridContainer" class="card" style="display:block;">
            <div class="card-body" style="padding:16px; overflow-x: auto;">
                <div id="timetableGrid" style="min-width: 800px;">
                    <!-- Dynamically rendered -->
                </div>
            </div>
        </div>

        <!-- Render Container for List View -->
        <div id="timetableListContainer" class="card" style="display:none;">
            <div class="card-body" style="padding:0;">
                <div class="table-wrapper" style="border:none;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Day</th>
                                <th>Time</th>
                                <th>Subject</th>
                                <th>Faculty</th>
                                <th>Department</th>
                                <th>Room</th>
                                <th>Semester/Sec</th>
                                <th>Type</th>
                                ${isAdmin ? '<th>Actions</th>' : ''}
                            </tr>
                        </thead>
                        <tbody id="timetableTableBody">
                            <!-- Dynamically rendered -->
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    loadFacultyForDropdown('timetableFacultyFilter');
    loadDepartmentsForDropdown('timetableDepartmentFilter');
    loadTimetable();

    document.getElementById('timetableFacultyFilter').addEventListener('change', loadTimetable);
    document.getElementById('timetableDepartmentFilter').addEventListener('change', loadTimetable);
    document.getElementById('timetableDayFilter').addEventListener('change', loadTimetable);
}

function switchTimetableView(view) {
    currentTimetableView = view;
    const grid = document.getElementById('timetableGridContainer');
    const list = document.getElementById('timetableListContainer');
    const toggleGridBtn = document.getElementById('viewToggleGrid');
    const toggleListBtn = document.getElementById('viewToggleList');

    if (view === 'grid') {
        grid.style.display = 'block';
        list.style.display = 'none';
        toggleGridBtn.style.background = 'var(--bg-hover)';
        toggleListBtn.style.background = 'none';
    } else {
        grid.style.display = 'none';
        list.style.display = 'block';
        toggleGridBtn.style.background = 'none';
        toggleListBtn.style.background = 'var(--bg-hover)';
    }
    renderTimetables();
}

async function loadTimetable() {
    const facultyId = document.getElementById('timetableFacultyFilter')?.value;
    const departmentId = document.getElementById('timetableDepartmentFilter')?.value;
    const day = document.getElementById('timetableDayFilter')?.value;

    try {
        let url = '/api/timetable';
        if (facultyId) {
            url = `/api/timetable/faculty/${facultyId}`;
        } else if (departmentId) {
            url = `/api/timetable/department/${departmentId}`;
        } else if (day) {
            url = `/api/timetable/day/${day}`;
        }

        const response = await fetch(url);
        allTimetableData = await response.json();
        
        renderTimetables();
    } catch (error) {
        console.error('Error loading timetable:', error);
        showToast('Error', 'Could not load timetable data', 'error');
    }
}

function renderTimetables() {
    if (currentTimetableView === 'grid') {
        renderTimetableGrid();
    } else {
        renderTimetableList();
    }
}

function renderTimetableGrid() {
    const gridContainer = document.getElementById('timetableGrid');
    if (!gridContainer) return;

    // Time Slots Configuration
    const timeSlots = [
        { label: '09:00 AM', start: '09:00:00', end: '10:00:00' },
        { label: '10:00 AM', start: '10:00:00', end: '11:00:00' },
        { label: '11:00 AM', start: '11:00:00', end: '12:00:00' },
        { label: '12:00 PM', start: '12:00:00', end: '13:00:00', isLunch: true },
        { label: '01:00 PM', start: '13:00:00', end: '14:00:00' },
        { label: '02:00 PM', start: '14:00:00', end: '15:00:00' },
        { label: '03:00 PM', start: '15:00:00', end: '16:00:00' }
    ];

    const weekDays = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

    // Get current day & hour to highlight current active class
    const now = new Date();
    const currentDayName = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    const currentHourStr = now.toTimeString().split(' ')[0]; // HH:MM:SS

    let html = `
        <div class="timetable-grid-view">
            <!-- Hour Column Header -->
            <div class="timetable-hour-col">
                <div style="height:36px; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:600; color:var(--text-muted);">
                    TIME
                </div>
                ${timeSlots.map(slot => `
                    <div class="timetable-hour-slot">
                        ${slot.label}
                    </div>
                `).join('')}
            </div>

            <!-- Days Grid Columns -->
            <div class="timetable-days-wrapper">
                ${weekDays.map(day => {
                    const isToday = (day === currentDayName);
                    return `
                        <div class="timetable-day-column">
                            <div class="timetable-day-header" style="${isToday ? 'background:var(--primary);' : ''}">
                                ${day.charAt(0) + day.slice(1).toLowerCase()} ${isToday ? '(Today)' : ''}
                            </div>
                            
                            ${timeSlots.map((slot, sIdx) => {
                                if (slot.isLunch) {
                                    return `
                                        <div class="timetable-slot-cell lunch-break">
                                            <span>LUNCH BREAK</span>
                                        </div>
                                    `;
                                }

                                // Find class in this time slot on this day
                                const slotClass = allTimetableData.find(c => 
                                    c.dayOfWeek === day && 
                                    c.startTime.localeCompare(slot.start) <= 0 && 
                                    c.endTime.localeCompare(slot.end) >= 0
                                );

                                if (slotClass) {
                                    const subjectColorClass = `sub-color-${(slotClass.subjectId % 8) + 1}`;
                                    
                                    // Highlight if it's currently running
                                    const isCurrentClass = isToday && 
                                        currentHourStr.localeCompare(slot.start) >= 0 && 
                                        currentHourStr.localeCompare(slot.end) < 0;

                                    return `
                                        <div class="timetable-slot-cell ${subjectColorClass} ${isCurrentClass ? 'active-class' : ''}" 
                                             style="cursor: pointer;"
                                             onclick="viewClassDetails(${slotClass.id})">
                                            <div class="timetable-slot-subject">${slotClass.subjectName}</div>
                                            <div class="timetable-slot-faculty" style="font-size:10px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                                                ${slotClass.substitute ? `<i data-lucide="shuffle" style="width:10px;height:10px;display:inline-block;vertical-align:middle;color:var(--warning);"></i> ` : ''}${slotClass.substitute ? slotClass.substituteFacultyName : slotClass.facultyName}
                                            </div>
                                            <div style="display:flex; justify-content:space-between; width:100%; font-size:9.5px; color:var(--text-muted);">
                                                <span>Room ${slotClass.classroom}</span>
                                                <span>Sem ${slotClass.semester}-${slotClass.section || 'A'}</span>
                                            </div>
                                        </div>
                                    `;
                                }

                                return `
                                    <div class="timetable-slot-cell free-period">
                                        <span>Free</span>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;

    gridContainer.innerHTML = html;
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function renderTimetableList() {
    const tbody = document.getElementById('timetableTableBody');
    if (!tbody) return;

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'Administrator';

    if (allTimetableData.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="${isAdmin ? 9 : 8}">
                <div class="empty-state">
                    <i data-lucide="calendar" style="width: 48px; height: 48px; margin-bottom: 12px; opacity: 0.5;"></i>
                    <h3>No classes scheduled</h3>
                    <p>Change filters or add a class to the schedule</p>
                </div>
            </td></tr>
        `;
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
        return;
    }

    tbody.innerHTML = allTimetableData.map(t => `
        <tr>
            <td><span class="badge badge-info">${t.dayOfWeek || '-'}</span></td>
            <td><strong>${formatTime(t.startTime)} - ${formatTime(t.endTime)}</strong></td>
            <td><strong>${t.subjectName || '-'}</strong></td>
            <td>
                ${t.substitute ? `
                    <span style="text-decoration: line-through; color: var(--text-muted);">${t.facultyName}</span> 
                    <i data-lucide="arrow-right" style="width:12px; height:12px; vertical-align:middle;"></i> 
                    <span class="badge badge-warning">${t.substituteFacultyName}</span>
                ` : t.facultyName}
            </td>
            <td>${t.departmentName || '-'}</td>
            <td><span class="badge badge-secondary">${t.classroom || '-'}</span></td>
            <td>Sem ${t.semester} - Sec ${t.section || 'A'}</td>
            <td>${t.substitute ? '<span class="badge badge-danger">Substitute</span>' : '<span class="badge badge-success">Regular</span>'}</td>
            ${isAdmin ? `
                <td>
                    <div style="display:flex;gap:4px;">
                        <button class="btn btn-secondary btn-xs" onclick="editTimetable(${t.id})">✏️ Edit</button>
                        <button class="btn btn-danger btn-xs" onclick="deleteTimetable(${t.id})">🗑️ Delete</button>
                    </div>
                </td>
            ` : ''}
        </tr>
    `).join('');
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

async function viewClassDetails(id) {
    const item = allTimetableData.find(t => t.id === id);
    if (!item) return;

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'Administrator';

    let content = `
        <div style="display:flex; flex-direction:column; gap:16px;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <div>
                    <span style="font-size:11px;color:var(--text-muted);display:block;text-transform:uppercase;">Subject Code & Name</span>
                    <strong>${item.subjectName}</strong>
                </div>
                <div>
                    <span style="font-size:11px;color:var(--text-muted);display:block;text-transform:uppercase;">Department</span>
                    <strong>${item.departmentName}</strong>
                </div>
                <div>
                    <span style="font-size:11px;color:var(--text-muted);display:block;text-transform:uppercase;">Regular Faculty</span>
                    <span>${item.facultyName}</span>
                </div>
                <div>
                    <span style="font-size:11px;color:var(--text-muted);display:block;text-transform:uppercase;">Status</span>
                    <span class="badge ${item.substitute ? 'badge-warning' : 'badge-success'}">
                        ${item.substitute ? 'Substitute cover' : 'Regular Class'}
                    </span>
                </div>
            </div>
            
            ${item.substitute ? `
                <div style="background:var(--warning-bg); border: 1px solid rgba(245, 158, 11, 0.2); border-radius: var(--radius-sm); padding:12px;">
                    <strong style="color:var(--warning);font-size:13px;display:block;">Substitute Coverage Assigned</strong>
                    <span style="font-size:12.5px;color:var(--text-primary);">
                        <strong>${item.substituteFacultyName}</strong> is assigned to teach this class.
                    </span>
                </div>
            ` : ''}

            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; border-top:1px solid var(--border-color); padding-top:12px;">
                <div>
                    <span style="font-size:11px;color:var(--text-muted);display:block;text-transform:uppercase;">Day</span>
                    <strong>${item.dayOfWeek}</strong>
                </div>
                <div>
                    <span style="font-size:11px;color:var(--text-muted);display:block;text-transform:uppercase;">Time Slot</span>
                    <strong>${formatTime(item.startTime)} - ${formatTime(item.endTime)}</strong>
                </div>
                <div>
                    <span style="font-size:11px;color:var(--text-muted);display:block;text-transform:uppercase;">Classroom</span>
                    <strong>Room ${item.classroom}</strong>
                </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <div>
                    <span style="font-size:11px;color:var(--text-muted);display:block;text-transform:uppercase;">Semester</span>
                    <strong>Semester ${item.semester}</strong>
                </div>
                <div>
                    <span style="font-size:11px;color:var(--text-muted);display:block;text-transform:uppercase;">Section</span>
                    <strong>Section ${item.section || 'A'}</strong>
                </div>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:12px; border-top:1px solid var(--border-color); padding-top:12px;">
                ${isAdmin ? `
                    <button class="btn btn-primary btn-sm" onclick="closeModal(); editTimetable(${item.id});">✏️ Edit Class</button>
                    ${!item.substitute ? `
                        <button class="btn btn-warning btn-sm" onclick="closeModal(); showAssignSubstituteForm(${item.id});">🔄 Assign Substitute</button>
                    ` : ''}
                    <button class="btn btn-danger btn-sm" onclick="closeModal(); deleteTimetable(${item.id});">🗑️ Delete Class</button>
                ` : ''}
                <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;

    showModal('Class Details', content);
}

// Show form to allocate substitute
async function showAssignSubstituteForm(timetableId) {
    const item = allTimetableData.find(t => t.id === timetableId);
    if (!item) return;

    try {
        // Find available substitutes (we can fetch all faculty who are NOT the current class faculty)
        const facultyList = await apiFetch('/api/faculty');
        const availableFaculty = facultyList.filter(f => f.id !== item.facultyId && f.status === 'ACTIVE');

        const formContent = `
            <form id="assignSubstituteForm">
                <div style="margin-bottom:16px; background:var(--bg-gray); padding:12px; border-radius:var(--radius-sm); border:1px solid var(--border-color);">
                    <div style="font-size:12px;color:var(--text-muted);">CLASS DETAILS</div>
                    <strong>${item.subjectName}</strong>
                    <div style="font-size:12px;color:var(--text-secondary);margin-top:4px;">
                        ${item.dayOfWeek} | ${formatTime(item.startTime)} - ${formatTime(item.endTime)} | Room ${item.classroom}
                    </div>
                </div>

                <div class="form-group">
                    <label for="substituteFacultySelect">Select Available Substitute Faculty *</label>
                    <select id="substituteFacultySelect" class="form-control" required>
                        <option value="">Select Faculty</option>
                        ${availableFaculty.map(f => `
                            <option value="${f.id}">${f.name} (${f.departmentName || 'General'})</option>
                        `).join('')}
                    </select>
                </div>

                <div style="display:flex;gap:8px;margin-top:20px;justify-content:flex-end;">
                    <button type="submit" class="btn btn-primary">Assign Coverage</button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                </div>
            </form>
        `;

        showModal('Assign Substitute Coverage', formContent);

        document.getElementById('assignSubstituteForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const substituteId = parseInt(document.getElementById('substituteFacultySelect').value);
            const user = JSON.parse(localStorage.getItem('user') || '{}');

            try {
                // Since there is no SubstituteController endpoint, we can update the timetable record directly 
                // using the PUT /api/timetable/{id} endpoint and marking it substitute!
                const updateData = {
                    subjectId: item.subjectId,
                    facultyId: item.facultyId,
                    departmentId: item.departmentId,
                    dayOfWeek: item.dayOfWeek,
                    startTime: item.startTime,
                    endTime: item.endTime,
                    classroom: item.classroom,
                    semester: item.semester,
                    section: item.section || '',
                    isSubstitute: true,
                    substituteFacultyId: substituteId
                };

                const response = await fetch(`/api/timetable/${item.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updateData)
                });

                if (!response.ok) {
                    throw new Error('Failed to assign substitute coverage');
                }

                closeModal();
                loadTimetable();
                showToast('Success', 'Substitute assigned successfully!', 'success');
            } catch (error) {
                showToast('Error', error.message, 'error');
            }
        });
    } catch (err) {
        showToast('Error', 'Could not load available faculty list', 'error');
    }
}

function showAddTimetableForm() {
    const formContent = `
        <form id="timetableForm">
            <div class="form-row">
                <div class="form-group">
                    <label for="timetableSubject">Subject *</label>
                    <div class="input-with-icon">
                        <div class="input-icon"><i data-lucide="graduation-cap"></i></div>
                        <select id="timetableSubject" class="form-control" required>
                            <option value="">Select Subject</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="timetableFaculty">Faculty *</label>
                    <div class="input-with-icon">
                        <div class="input-icon"><i data-lucide="user"></i></div>
                        <select id="timetableFaculty" class="form-control" required>
                            <option value="">Select Faculty</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="timetableDepartment">Department *</label>
                    <div class="input-with-icon">
                        <div class="input-icon"><i data-lucide="building-2"></i></div>
                        <select id="timetableDepartment" class="form-control" required>
                            <option value="">Select Department</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="timetableDay">Day *</label>
                    <div class="input-with-icon">
                        <div class="input-icon"><i data-lucide="calendar"></i></div>
                        <select id="timetableDay" class="form-control" required>
                            <option value="">Select Day</option>
                            <option value="MONDAY">Monday</option>
                            <option value="TUESDAY">Tuesday</option>
                            <option value="WEDNESDAY">Wednesday</option>
                            <option value="THURSDAY">Thursday</option>
                            <option value="FRIDAY">Friday</option>
                            <option value="SATURDAY">Saturday</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="timetableStartTime">Start Time *</label>
                    <input type="time" id="timetableStartTime" class="form-control" required>
                </div>
                <div class="form-group">
                    <label for="timetableEndTime">End Time *</label>
                    <input type="time" id="timetableEndTime" class="form-control" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="timetableClassroom">Classroom *</label>
                    <input type="text" id="timetableClassroom" class="form-control" placeholder="Room 101" required>
                </div>
                <div class="form-group">
                    <label for="timetableSemester">Semester *</label>
                    <input type="text" id="timetableSemester" class="form-control" placeholder="3" required>
                </div>
            </div>
            <div class="form-group">
                <label for="timetableSection">Section</label>
                <input type="text" id="timetableSection" class="form-control" placeholder="A">
            </div>
            <input type="hidden" id="timetableId">
            <div style="display:flex;gap:8px;margin-top:20px;justify-content:flex-end;">
                <button type="submit" class="btn btn-primary" id="timetableSubmitBtn">Add Class</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            </div>
        </form>
    `;
    showModal('Add Class to Timetable', formContent);

    // Load dropdowns
    fetch('/api/subjects?page=0&size=1000')
        .then(res => res.json())
        .then(data => {
            const select = document.getElementById('timetableSubject');
            select.innerHTML = '<option value="">Select Subject</option>';
            (data.content || []).forEach(s => {
                const option = document.createElement('option');
                option.value = s.id;
                option.textContent = `${s.code} - ${s.name}`;
                select.appendChild(option);
            });
        });

    loadFacultyForDropdown('timetableFaculty');
    loadDepartmentsForDropdown('timetableDepartment');

    document.getElementById('timetableForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('timetableId').value;
        const data = {
            subjectId: parseInt(document.getElementById('timetableSubject').value),
            facultyId: parseInt(document.getElementById('timetableFaculty').value),
            departmentId: parseInt(document.getElementById('timetableDepartment').value),
            dayOfWeek: document.getElementById('timetableDay').value,
            startTime: document.getElementById('timetableStartTime').value + ':00',
            endTime: document.getElementById('timetableEndTime').value + ':00',
            classroom: document.getElementById('timetableClassroom').value.trim(),
            semester: document.getElementById('timetableSemester').value.trim(),
            section: document.getElementById('timetableSection').value.trim() || ''
        };

        try {
            const url = id ? `/api/timetable/${id}` : '/api/timetable';
            const method = id ? 'PUT' : 'POST';
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to save timetable slot');
            }
            closeModal();
            loadTimetable();
            showToast('Success', id ? 'Timetable entry updated' : 'Class added to timetable', 'success');
        } catch (error) {
            showToast('Error', error.message, 'error');
        }
    });
}

function editTimetable(id) {
    const item = allTimetableData.find(t => t.id === id);
    if (!item) return;

    showAddTimetableForm();

    // Customize Modal Title and Button
    document.getElementById('modalTitle').textContent = 'Edit Timetable Entry';
    document.getElementById('timetableSubmitBtn').textContent = 'Save Changes';
    document.getElementById('timetableId').value = item.id;

    // Prefill fields
    // Since dropdowns are loaded asynchronously, we need to wait for them or pre-select them once loaded
    setTimeout(() => {
        const subjectSelect = document.getElementById('timetableSubject');
        if (subjectSelect) subjectSelect.value = item.subjectId;

        const facultySelect = document.getElementById('timetableFaculty');
        if (facultySelect) facultySelect.value = item.facultyId;

        const deptSelect = document.getElementById('timetableDepartment');
        if (deptSelect) deptSelect.value = item.departmentId;

        const daySelect = document.getElementById('timetableDay');
        if (daySelect) daySelect.value = item.dayOfWeek;

        const startTime = document.getElementById('timetableStartTime');
        if (startTime) startTime.value = item.startTime.substring(0, 5);

        const endTime = document.getElementById('timetableEndTime');
        if (endTime) endTime.value = item.endTime.substring(0, 5);

        const classroom = document.getElementById('timetableClassroom');
        if (classroom) classroom.value = item.classroom;

        const semester = document.getElementById('timetableSemester');
        if (semester) semester.value = item.semester;

        const section = document.getElementById('timetableSection');
        if (section) section.value = item.section || 'A';
    }, 200);
}

async function deleteTimetable(id) {
    if (!await confirmAction('Are you sure you want to delete this class from timetable?')) return;

    try {
        const response = await fetch(`/api/timetable/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete');
        loadTimetable();
        showToast('Success', 'Class deleted from timetable', 'success');
    } catch (error) {
        showToast('Error', error.message, 'error');
    }
}