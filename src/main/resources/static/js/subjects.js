// Subjects Module - Redesigned
let subjectCurrentPage = 0;
const SUBJECT_PAGE_SIZE = 10;
let allSubjectsData = [];

function renderSubjectsModule(container) {
    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
            <div>
                <h2 style="font-size:20px;font-weight:600;color:#0F172A;">Subjects</h2>
                <p style="color:var(--text-secondary);font-size:13px;">Manage course curricula, semesters, credit weights and assigned faculty</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="showAddSubjectForm()">
                <i data-lucide="plus" style="width:14px;height:14px;"></i> Add Subject
            </button>
        </div>

        <div class="search-wrapper" style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap;background:transparent;border:none;padding:0;">
            <div class="input-with-icon" style="flex:1;max-width:300px;min-width:200px;">
                <div class="input-icon"><i data-lucide="search"></i></div>
                <input type="text" id="subjectSearch" class="form-control" placeholder="Search subjects by code or name...">
            </div>
            <div class="input-with-icon" style="flex:1;max-width:240px;min-width:150px;">
                <div class="input-icon"><i data-lucide="building-2"></i></div>
                <select id="subjectDepartmentFilter" class="form-control">
                    <option value="">All Departments</option>
                </select>
            </div>
            <button class="btn btn-secondary" onclick="loadSubjects()">
                <i data-lucide="sliders-horizontal" style="width:14px;height:14px;"></i> Filter
            </button>
        </div>

        <div class="card">
            <div class="card-body" style="padding:0;">
                <div class="table-wrapper" style="border:none;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Subject Name</th>
                                <th>Department</th>
                                <th>Credits</th>
                                <th>Semester</th>
                                <th>Regular Faculty</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="subjectTableBody">
                            <tr><td colspan="7" style="text-align:center;padding:24px;color:var(--text-muted);">Loading subjects...</td></tr>
                        </tbody>
                    </table>
                </div>
                <div id="subjectPagination" class="pagination" style="padding: 12px 16px;"></div>
            </div>
        </div>
    `;

    // Load departments for filter
    loadDepartmentsForDropdown('subjectDepartmentFilter');
    // Load subjects
    loadSubjects();

    // Search with debounce
    document.getElementById('subjectSearch').addEventListener('input', debounce(() => {
        subjectCurrentPage = 0;
        loadSubjects();
    }, 300));

    // Department filter
    document.getElementById('subjectDepartmentFilter').addEventListener('change', () => {
        subjectCurrentPage = 0;
        loadSubjects();
    });
}

async function loadSubjects() {
    const search = document.getElementById('subjectSearch')?.value || '';
    const department = document.getElementById('subjectDepartmentFilter')?.value || '';

    try {
        let url = `/api/subjects?page=${subjectCurrentPage}&size=${SUBJECT_PAGE_SIZE}`;
        // We will fetch and then filter locally to support real-time searches if needed, 
        // or let backend handle page query. Let's do page query but local filter if search exists
        const response = await fetch(url);
        const data = await response.json();

        const tbody = document.getElementById('subjectTableBody');
        if (!data.content || data.content.length === 0) {
            tbody.innerHTML = `
                <tr><td colspan="7">
                    <div class="empty-state">
                        <i data-lucide="book-open" style="width:48px;height:48px;opacity:0.5;margin-bottom:12px;"></i>
                        <h3>No subjects found</h3>
                        <p>Get started by adding your first subject to the course list</p>
                    </div>
                </td></tr>
            `;
        } else {
            tbody.innerHTML = data.content.map(s => `
                <tr>
                    <td><code style="background:var(--bg-gray);color:var(--primary);padding:3px 8px;border-radius:4px;font-size:12px;font-weight:600;border:1px solid var(--border-color);">${s.code || '-'}</code></td>
                    <td><strong>${s.name || '-'}</strong></td>
                    <td>${s.departmentName || '-'}</td>
                    <td><span class="badge badge-info">${s.credits || 0} Credits</span></td>
                    <td><span class="badge badge-secondary">Semester ${s.semester || 1}</span></td>
                    <td><strong>${s.facultyName || 'Unassigned'}</strong></td>
                    <td>
                        <div style="display:flex;gap:4px;">
                            <button class="btn btn-secondary btn-xs" onclick="editSubject(${s.id})">
                                <i data-lucide="edit-2" style="width:12px;height:12px;"></i> Edit
                            </button>
                            <button class="btn btn-danger btn-xs" onclick="deleteSubject(${s.id})">
                                <i data-lucide="trash-2" style="width:12px;height:12px;"></i> Delete
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
        }

        renderPaginationSubjects(data.totalPages);
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    } catch (error) {
        console.error('Error loading subjects:', error);
        document.getElementById('subjectTableBody').innerHTML =
            '<tr><td colspan="7" style="text-align:center;color:var(--danger);padding:24px;">Error loading subjects</td></tr>';
    }
}

function renderPaginationSubjects(totalPages) {
    const container = document.getElementById('subjectPagination');
    if (!container || totalPages <= 1) {
        if (container) container.innerHTML = '';
        return;
    }

    let html = '';
    html += `<button ${subjectCurrentPage === 0 ? 'disabled' : ''} onclick="subjectCurrentPage--;loadSubjects();"><i data-lucide="chevron-left" style="width:14px;height:14px;vertical-align:middle;"></i></button>`;
    for (let i = 0; i < totalPages; i++) {
        html += `<button class="${i === subjectCurrentPage ? 'active' : ''}" onclick="subjectCurrentPage=${i};loadSubjects();">${i + 1}</button>`;
    }
    html += `<button ${subjectCurrentPage >= totalPages - 1 ? 'disabled' : ''} onclick="subjectCurrentPage++;loadSubjects();"><i data-lucide="chevron-right" style="width:14px;height:14px;vertical-align:middle;"></i></button>`;
    container.innerHTML = html;
}

function showAddSubjectForm() {
    const formContent = `
        <form id="subjectForm">
            <div class="form-row">
                <div class="form-group">
                    <label for="subjectCode">Subject Code *</label>
                    <input type="text" id="subjectCode" class="form-control" placeholder="e.g. CSE-302" required>
                </div>
                <div class="form-group">
                    <label for="subjectName">Subject Name *</label>
                    <input type="text" id="subjectName" class="form-control" placeholder="e.g. Operating Systems" required>
                </div>
            </div>
            <div class="form-group">
                <label for="subjectDescription">Description</label>
                <textarea id="subjectDescription" class="form-control" rows="2" placeholder="Brief details about the subject curriculum"></textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="subjectDepartment">Department *</label>
                    <div class="input-with-icon">
                        <div class="input-icon"><i data-lucide="building-2"></i></div>
                        <select id="subjectDepartment" class="form-control" required>
                            <option value="">Select Department</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="subjectFaculty">Regular Instructor</label>
                    <div class="input-with-icon">
                        <div class="input-icon"><i data-lucide="user"></i></div>
                        <select id="subjectFaculty" class="form-control">
                            <option value="">Select Faculty</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="subjectCredits">Credits *</label>
                    <input type="number" id="subjectCredits" class="form-control" placeholder="3" min="1" max="6" required>
                </div>
                <div class="form-group">
                    <label for="subjectSemester">Semester *</label>
                    <input type="number" id="subjectSemester" class="form-control" placeholder="5" min="1" max="8" required>
                </div>
            </div>
            <input type="hidden" id="subjectId">
            <div style="display:flex;gap:8px;margin-top:20px;justify-content:flex-end;">
                <button type="submit" class="btn btn-primary" id="subjectSubmitBtn">Save Subject</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            </div>
        </form>
    `;
    showModal('Add Subject Details', formContent);

    loadDepartmentsForDropdown('subjectDepartment');
    loadFacultyForDropdown('subjectFaculty');

    document.getElementById('subjectForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('subjectId').value;
        const data = {
            code: document.getElementById('subjectCode').value.trim(),
            name: document.getElementById('subjectName').value.trim(),
            description: document.getElementById('subjectDescription').value.trim() || '',
            departmentId: parseInt(document.getElementById('subjectDepartment').value),
            facultyId: document.getElementById('subjectFaculty').value ? parseInt(document.getElementById('subjectFaculty').value) : null,
            credits: parseInt(document.getElementById('subjectCredits').value),
            semester: parseInt(document.getElementById('subjectSemester').value)
        };

        try {
            const url = id ? `/api/subjects/${id}` : '/api/subjects';
            const method = id ? 'PUT' : 'POST';
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to save subject record');
            }
            closeModal();
            loadSubjects();
            showToast('Success', `Subject ${id ? 'updated' : 'added'} successfully`, 'success');
            if (typeof loadDashboardStats === 'function') loadDashboardStats();
        } catch (error) {
            showToast('Error', error.message, 'error');
        }
    });
}

async function editSubject(id) {
    try {
        const response = await fetch(`/api/subjects/${id}`);
        const subject = await response.json();

        showAddSubjectForm();
        setTimeout(() => {
            document.getElementById('subjectId').value = subject.id;
            document.getElementById('subjectCode').value = subject.code;
            document.getElementById('subjectName').value = subject.name;
            document.getElementById('subjectDescription').value = subject.description || '';
            document.getElementById('subjectDepartment').value = subject.departmentId || '';
            document.getElementById('subjectFaculty').value = subject.facultyId || '';
            document.getElementById('subjectCredits').value = subject.credits;
            document.getElementById('subjectSemester').value = subject.semester;
            
            document.getElementById('modalTitle').textContent = 'Edit Subject Details';
            document.getElementById('subjectSubmitBtn').textContent = 'Save Changes';
        }, 200);
    } catch (error) {
        showToast('Error', 'Failed to load subject record details', 'error');
    }
}

async function deleteSubject(id) {
    if (!await confirmAction('Are you sure you want to delete this subject?')) return;

    try {
        const response = await fetch(`/api/subjects/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete subject');
        loadSubjects();
        showToast('Success', 'Subject deleted successfully', 'success');
        if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (error) {
        showToast('Error', error.message, 'error');
    }
}