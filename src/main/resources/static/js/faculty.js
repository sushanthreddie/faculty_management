function renderFaculty(container) {
    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
            <div>
                <h2 style="font-size:20px;font-weight:600;color:#0F172A;">Faculty Members</h2>
                <p style="color:var(--text-secondary);font-size:13px;">Manage academic instructors profiles, qualifications, and department allocations</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="showAddFacultyForm()">
                <i data-lucide="user-plus" style="width:14px;height:14px;"></i> Add Faculty
            </button>
        </div>

        <!-- Search Bar -->
        <div style="margin-bottom:20px;">
            <div class="search-wrapper" style="max-width:400px; padding: 8px 14px;">
                <i data-lucide="search" id="facultySearchIcon"></i>
                <input type="text" id="facultySearch" class="search-input" placeholder="Search faculty by name...">
            </div>
        </div>

        <!-- Faculty Directory Table -->
        <div class="card">
            <div class="card-body" style="padding:0;">
                <div class="table-wrapper" style="border:none;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Department</th>
                                <th>Designation</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="facultyTableBody">
                            <tr><td colspan="7" style="text-align:center;padding:24px;color:var(--text-muted);">Loading faculty members...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    loadFaculty();

    // Search functionality
    document.getElementById('facultySearch').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const rows = document.querySelectorAll('#facultyTableBody tr');
        rows.forEach(row => {
            const name = row.dataset.name || '';
            row.style.display = name.toLowerCase().includes(searchTerm) ? '' : 'none';
        });
    });
}

let facultyData = [];

function loadFaculty() {
    fetch('/api/faculty')
        .then(res => res.json())
        .then(data => {
            facultyData = data;
            const tbody = document.getElementById('facultyTableBody');
            if (data.length === 0) {
                tbody.innerHTML = `
                    <tr><td colspan="7">
                        <div class="empty-state">
                            <i data-lucide="users" style="width:48px;height:48px;opacity:0.5;margin-bottom:12px;"></i>
                            <h3>No faculty members registered</h3>
                            <p>Register your first faculty member using the Add Faculty button</p>
                        </div>
                    </td></tr>
                `;
            } else {
                tbody.innerHTML = data.map(f => {
                    let badgeClass = 'badge-success';
                    let label = 'Active';

                    if (f.status === 'ABSENT') {
                        badgeClass = 'badge-danger';
                        label = 'Absent';
                    } else if (f.status === 'ON_LEAVE' || f.status === 'LEAVE') {
                        badgeClass = 'badge-warning';
                        label = 'On Leave';
                    } else if (f.status === 'INACTIVE') {
                        badgeClass = 'badge-secondary';
                        label = 'Inactive';
                    }

                    return `
                        <tr data-id="${f.id}" data-name="${f.name}">
                            <td>
                                <div style="display:flex; align-items:center; gap:10px;">
                                    <div class="user-avatar" style="width:28px; height:28px; font-size:11px;">
                                        ${f.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase()}
                                    </div>
                                    <strong>${f.name}</strong>
                                </div>
                            </td>
                            <td>${f.email}</td>
                            <td>${f.phone}</td>
                            <td>${f.departmentName || '-'}</td>
                            <td>${f.designation || '-'}</td>
                            <td><span class="badge ${badgeClass}">${label}</span></td>
                            <td>
                                <div style="display:flex;gap:4px;">
                                    <button class="btn btn-secondary btn-xs" onclick="editFaculty(${f.id})">
                                        <i data-lucide="edit-2" style="width:12px;height:12px;"></i> Edit
                                    </button>
                                    <button class="btn btn-danger btn-xs" onclick="deleteFaculty(${f.id})">
                                        <i data-lucide="trash-2" style="width:12px;height:12px;"></i> Delete
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `;
                }).join('');
            }
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        })
        .catch(error => {
            console.error(error);
            document.getElementById('facultyTableBody').innerHTML =
                '<tr><td colspan="7" style="text-align:center;color:var(--danger);padding:24px;">Error loading faculty</td></tr>';
        });
}

function showAddFacultyForm() {
    // Load departments for dropdown
    fetch('/api/departments')
        .then(res => res.json())
        .then(departments => {
            const formContent = `
                <form id="facultyForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="facultyName">Full Name *</label>
                            <div class="input-with-icon">
                                <div class="input-icon"><i data-lucide="user"></i></div>
                                <input type="text" id="facultyName" class="form-control" placeholder="Dr. Alan Turing" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="facultyEmail">Email Address *</label>
                            <div class="input-with-icon">
                                <div class="input-icon"><i data-lucide="mail"></i></div>
                                <input type="email" id="facultyEmail" class="form-control" placeholder="alan.turing@college.com" required>
                            </div>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="facultyPhone">Phone Number *</label>
                            <div class="input-with-icon">
                                <div class="input-icon"><i data-lucide="phone"></i></div>
                                <input type="text" id="facultyPhone" class="form-control" placeholder="10-digit number" pattern="^[0-9]{10}$" title="Phone number must be exactly 10 digits" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="facultyDesignation">Designation *</label>
                            <div class="input-with-icon">
                                <div class="input-icon"><i data-lucide="award"></i></div>
                                <select id="facultyDesignation" class="form-control" required>
                                    <option value="">Select Designation</option>
                                    <option value="Professor">Professor</option>
                                    <option value="Associate Professor">Associate Professor</option>
                                    <option value="Assistant Professor">Assistant Professor</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="facultyQualification">Qualification</label>
                            <div class="input-with-icon">
                                <div class="input-icon"><i data-lucide="graduation-cap"></i></div>
                                <input type="text" id="facultyQualification" class="form-control" placeholder="e.g. Ph.D., M.Tech">
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="facultyExperience">Experience</label>
                            <div class="input-with-icon">
                                <div class="input-icon"><i data-lucide="briefcase"></i></div>
                                <input type="text" id="facultyExperience" class="form-control" placeholder="e.g. 12 Years">
                            </div>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="facultySpecialization">Specialization</label>
                            <input type="text" id="facultySpecialization" class="form-control" placeholder="e.g. Machine Learning, Networks">
                        </div>
                        <div class="form-group">
                            <label for="facultyStatus">Status</label>
                            <select id="facultyStatus" class="form-control">
                                <option value="ACTIVE">Active</option>
                                <option value="ON_LEAVE">On Leave</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="facultyDepartment">Department *</label>
                            <div class="input-with-icon">
                                <div class="input-icon"><i data-lucide="building-2"></i></div>
                                <select id="facultyDepartment" class="form-control" required>
                                    <option value="">Select Department</option>
                                    ${departments.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="facultyAddress">Campus Address / Room</label>
                            <input type="text" id="facultyAddress" class="form-control" placeholder="Staff Quarters, Room 402">
                        </div>
                    </div>
                    <input type="hidden" id="facultyId" value="">
                    <div style="display:flex;gap:8px;margin-top:20px;justify-content:flex-end;">
                        <button type="submit" class="btn btn-primary" id="facultySubmitBtn">Save Faculty</button>
                        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                    </div>
                </form>
            `;
            showModal('Add Faculty Profile', formContent);

            document.getElementById('facultyForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = document.getElementById('facultyId').value;
                const data = {
                    name: document.getElementById('facultyName').value.trim(),
                    email: document.getElementById('facultyEmail').value.trim(),
                    phone: document.getElementById('facultyPhone').value.trim(),
                    designation: document.getElementById('facultyDesignation').value,
                    qualification: document.getElementById('facultyQualification').value.trim() || '',
                    experience: document.getElementById('facultyExperience').value.trim() || '',
                    specialization: document.getElementById('facultySpecialization').value.trim() || '',
                    status: document.getElementById('facultyStatus').value,
                    address: document.getElementById('facultyAddress').value.trim() || '',
                    departmentId: parseInt(document.getElementById('facultyDepartment').value)
                };

                try {
                    const url = id ? `/api/faculty/${id}` : '/api/faculty';
                    const method = id ? 'PUT' : 'POST';
                    const response = await fetch(url, {
                        method: method,
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    });
                    if (!response.ok) {
                        const error = await response.json();
                        throw new Error(error.message || 'Failed to save faculty record');
                    }
                    closeModal();
                    loadFaculty();
                    showToast('Success', id ? 'Faculty profile updated' : 'Faculty profile registered successfully', 'success');
                    if (typeof loadDashboardStats === 'function') loadDashboardStats();
                } catch (error) {
                    showToast('Error', error.message, 'error');
                }
            });
        });
}

function editFaculty(id) {
    fetch(`/api/faculty/${id}`)
        .then(res => res.json())
        .then(faculty => {
            showAddFacultyForm();
            // Populate form
            setTimeout(() => {
                document.getElementById('facultyId').value = faculty.id;
                document.getElementById('facultyName').value = faculty.name;
                document.getElementById('facultyEmail').value = faculty.email;
                document.getElementById('facultyPhone').value = faculty.phone;
                document.getElementById('facultyDesignation').value = faculty.designation || '';
                document.getElementById('facultyQualification').value = faculty.qualification || '';
                document.getElementById('facultyExperience').value = faculty.experience || '';
                document.getElementById('facultySpecialization').value = faculty.specialization || '';
                document.getElementById('facultyStatus').value = faculty.status || 'ACTIVE';
                document.getElementById('facultyAddress').value = faculty.address || '';
                document.getElementById('facultyDepartment').value = faculty.departmentId || '';
                
                document.querySelector('#modalTitle').textContent = 'Edit Faculty Profile';
                document.querySelector('#facultySubmitBtn').textContent = 'Save Changes';
            }, 200);
        })
        .catch(error => {
            showToast('Error', 'Failed to load faculty details: ' + error.message, 'error');
        });
}

async function deleteFaculty(id) {
    if (!await confirmAction('Are you sure you want to delete this faculty profile? This will also remove their scheduled timetable slots.')) return;

    try {
        const response = await fetch(`/api/faculty/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete faculty member');
        loadFaculty();
        showToast('Success', 'Faculty profile deleted successfully', 'success');
        if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (error) {
        showToast('Error', error.message, 'error');
    }
}