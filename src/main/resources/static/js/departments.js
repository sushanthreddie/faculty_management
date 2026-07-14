function renderDepartments(container) {
    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
            <div>
                <h2 style="font-size:20px;font-weight:600;color:#0F172A;">Departments</h2>
                <p style="color:var(--text-secondary);font-size:13px;">Manage academic programs and faculty division distribution</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="showAddDepartmentForm()">
                <i data-lucide="plus" style="width:14px;height:14px;"></i> Add Department
            </button>
        </div>

        <div class="card">
            <div class="card-body" style="padding:0;">
                <div class="table-wrapper" style="border:none;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Department Name</th>
                                <th>Description</th>
                                <th>Faculty Members</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="departmentTableBody">
                            <tr><td colspan="5" style="text-align:center;padding:24px;color:var(--text-muted);">Loading departments...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    loadDepartments();
}

let allDepartments = [];

function loadDepartments() {
    fetch('/api/departments')
        .then(res => res.json())
        .then(data => {
            allDepartments = data;
            const tbody = document.getElementById('departmentTableBody');
            if (data.length === 0) {
                tbody.innerHTML = `
                    <tr><td colspan="5">
                        <div class="empty-state">
                            <i data-lucide="building-2" style="width:48px;height:48px;opacity:0.5;margin-bottom:12px;"></i>
                            <h3>No departments found</h3>
                            <p>Get started by adding a department</p>
                        </div>
                    </td></tr>
                `;
            } else {
                tbody.innerHTML = data.map((d, index) => `
                    <tr data-id="${d.id}">
                        <td>${index + 1}</td>
                        <td><strong>${d.name}</strong></td>
                        <td>${d.description || '-'}</td>
                        <td><span class="badge badge-info">${d.facultyCount || 0} faculty</span></td>
                        <td>
                            <div style="display:flex;gap:4px;">
                                <button class="btn btn-secondary btn-xs" onclick="editDepartment(${d.id})">
                                    <i data-lucide="edit-3" style="width:12px;height:12px;"></i> Edit
                                </button>
                                <button class="btn btn-danger btn-xs" onclick="deleteDepartment(${d.id})">
                                    <i data-lucide="trash-2" style="width:12px;height:12px;"></i> Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('');
            }
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        })
        .catch(error => {
            console.error(error);
            document.getElementById('departmentTableBody').innerHTML =
                '<tr><td colspan="5" style="text-align:center;color:var(--danger);padding:24px;">Error loading departments</td></tr>';
        });
}

function showAddDepartmentForm() {
    const formContent = `
        <form id="departmentForm">
            <div class="form-group">
                <label for="deptName">Department Name *</label>
                <div class="input-with-icon">
                    <div class="input-icon"><i data-lucide="building-2"></i></div>
                    <input type="text" id="deptName" class="form-control" placeholder="e.g. Computer Science Engineering" required>
                </div>
            </div>
            <div class="form-group">
                <label for="deptDescription">Description</label>
                <textarea id="deptDescription" class="form-control" rows="3" placeholder="Brief description of the department's program focus"></textarea>
            </div>
            <input type="hidden" id="deptId" value="">
            <div style="display:flex;gap:8px;margin-top:20px;justify-content:flex-end;">
                <button type="submit" class="btn btn-primary" id="deptSubmitBtn">Add Department</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            </div>
        </form>
    `;
    showModal('Add Department', formContent);

    document.getElementById('departmentForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('deptId').value;
        const data = {
            name: document.getElementById('deptName').value.trim(),
            description: document.getElementById('deptDescription').value.trim() || ''
        };

        try {
            const url = id ? `/api/departments/${id}` : '/api/departments';
            const method = id ? 'PUT' : 'POST';
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to save department');
            }
            closeModal();
            loadDepartments();
            showToast('Success', id ? 'Department updated successfully' : 'Department added successfully', 'success');
            if (typeof loadDashboardStats === 'function') loadDashboardStats();
        } catch (error) {
            showToast('Error', error.message, 'error');
        }
    });
}

function editDepartment(id) {
    const dept = allDepartments.find(d => d.id === id);
    if (!dept) return;

    showAddDepartmentForm();

    document.getElementById('modalTitle').textContent = 'Edit Department';
    document.getElementById('deptSubmitBtn').textContent = 'Save Changes';
    document.getElementById('deptId').value = dept.id;
    document.getElementById('deptName').value = dept.name;
    document.getElementById('deptDescription').value = dept.description || '';
}

async function deleteDepartment(id) {
    if (!await confirmAction('Are you sure you want to delete this department? This will also remove all associated faculty members.')) return;

    try {
        const response = await fetch(`/api/departments/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete department');
        loadDepartments();
        showToast('Success', 'Department deleted successfully', 'success');
        if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (error) {
        showToast('Error', error.message, 'error');
    }
}