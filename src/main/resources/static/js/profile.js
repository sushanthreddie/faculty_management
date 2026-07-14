// Profile Module - Personal and Academic Profile Page
function renderProfileModule(container) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'ADMIN';

    container.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:24px;">
            <div>
                <h2 style="font-size:20px;font-weight:600;color:#0F172A;">My Profile</h2>
                <p style="color:var(--text-secondary);font-size:13px;">Manage your account details, profile picture, and view academic statistics</p>
            </div>

            <div class="profile-layout" style="display:grid; grid-template-columns:300px 1fr; gap:24px;">
                <!-- Left Sidebar: Avatar & Quick Actions -->
                <div style="display:flex; flex-direction:column; gap:20px;">
                    <div class="card" style="text-align:center; padding:24px;">
                        <div class="card-body">
                            <div class="profile-avatar-container" style="position:relative; width:120px; height:120px; margin:0 auto 16px; border-radius:50%; overflow:hidden; border:3px solid var(--primary); background:#F1F5F9; display:flex; align-items:center; justify-content:center;">
                                <img id="profileImageDisplay" src="/img/avatar.png" alt="Avatar" style="width:100%; height:100%; object-fit:cover; display:none;">
                                <div id="profileAvatarPlaceholder" style="font-size:40px; font-weight:800; color:var(--primary); text-transform:uppercase;">U</div>
                            </div>
                            
                            <h3 id="profileFullName" style="font-size:18px; font-weight:600; color:#0F172A; margin-bottom:4px;">-</h3>
                            <span class="badge badge-info" id="profileBadgeRole" style="margin-bottom:16px;">-</span>
                            
                            <!-- File input for profile image -->
                            <div style="margin-top:12px;">
                                <label for="profilePhotoInput" class="btn btn-secondary btn-xs" style="cursor:pointer; display:inline-block;">
                                    📸 Change Photo
                                </label>
                                <input type="file" id="profilePhotoInput" accept="image/*" style="display:none;">
                            </div>
                        </div>
                    </div>

                    <!-- Change Password Card -->
                    <div class="card" style="padding:20px;">
                        <div class="card-header" style="margin-bottom:16px;">
                            <h4 style="font-size:14px; font-weight:600; color:#0F172A; display:flex; align-items:center; gap:8px;">
                                🔑 Change Password
                            </h4>
                        </div>
                        <div class="card-body">
                            <form id="changePasswordForm">
                                <div class="form-group" style="margin-bottom:12px;">
                                    <label style="font-size:11px; font-weight:500;">Current Password *</label>
                                    <input type="password" id="currentPassword" class="form-control form-control-sm" required>
                                </div>
                                <div class="form-group" style="margin-bottom:12px;">
                                    <label style="font-size:11px; font-weight:500;">New Password *</label>
                                    <input type="password" id="newPassword" class="form-control form-control-sm" required>
                                </div>
                                <div class="form-group" style="margin-bottom:16px;">
                                    <label style="font-size:11px; font-weight:500;">Confirm New Password *</label>
                                    <input type="password" id="confirmPassword" class="form-control form-control-sm" required>
                                </div>
                                <button type="submit" class="btn btn-primary btn-sm" style="width:100%;">Update Password</button>
                            </form>
                        </div>
                    </div>
                </div>

                <!-- Right Column: Profile details tabs -->
                <div style="display:flex; flex-direction:column; gap:20px;">
                    <!-- Academic Stats Grid (Faculty only) -->
                    <div class="stats-grid" id="facultyStatsGrid" style="display:none; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:16px;">
                        <div class="stat-card">
                            <span class="stat-label">Weekly Classes</span>
                            <div class="stat-value" id="statWeeklyClasses">0</div>
                        </div>
                        <div class="stat-card">
                            <span class="stat-label">Attendance %</span>
                            <div class="stat-value" id="statAttendance">100%</div>
                        </div>
                        <div class="stat-card">
                            <span class="stat-label">Total Leaves Taken</span>
                            <div class="stat-value" id="statTotalLeaves">0</div>
                        </div>
                        <div class="stat-card">
                            <span class="stat-label">Substitutes Covered</span>
                            <div class="stat-value" id="statSubstitutes">0</div>
                        </div>
                    </div>

                    <!-- Personal & Professional Information Card -->
                    <div class="card" style="padding:24px;">
                        <div class="card-header" style="display:flex; justify-content:between; align-items:center; margin-bottom:20px; border-bottom:1px solid var(--border-color); padding-bottom:12px;">
                            <h3 style="font-size:16px; font-weight:600;">Personal & Account Information</h3>
                            <button id="editProfileBtn" class="btn btn-secondary btn-sm">✏️ Edit Details</button>
                        </div>
                        
                        <div class="card-body">
                            <form id="profileDetailsForm">
                                <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px;">
                                    <div class="form-group">
                                        <label>Faculty ID</label>
                                        <input type="text" id="infoFacultyId" class="form-control" disabled>
                                    </div>
                                    <div class="form-group">
                                        <label>Email Address</label>
                                        <input type="email" id="infoEmail" class="form-control" disabled>
                                    </div>
                                    <div class="form-group">
                                        <label>Phone Number *</label>
                                        <input type="text" id="infoPhone" class="form-control" required disabled>
                                    </div>
                                    <div class="form-group">
                                        <label>Date of Birth</label>
                                        <input type="date" id="infoDob" class="form-control" disabled>
                                    </div>
                                    <div class="form-group">
                                        <label>Gender</label>
                                        <input type="text" id="infoGender" class="form-control" disabled>
                                    </div>
                                    <div class="form-group">
                                        <label>Joining Date</label>
                                        <input type="text" id="infoJoiningDate" class="form-control" disabled>
                                    </div>
                                </div>

                                <div style="margin-bottom:20px;">
                                    <div class="form-group">
                                        <label>Residential Address *</label>
                                        <textarea id="infoAddress" class="form-control" rows="2" required disabled></textarea>
                                    </div>
                                </div>

                                <div style="border-top:1px solid var(--border-color); padding-top:20px; margin-bottom:20px;" id="professionalSection">
                                    <h4 style="font-size:14px; font-weight:600; color:var(--text-secondary); margin-bottom:16px;">Professional Information</h4>
                                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                                        <div class="form-group">
                                            <label>Department</label>
                                            <input type="text" id="infoDepartment" class="form-control" disabled>
                                        </div>
                                        <div class="form-group">
                                            <label>Designation</label>
                                            <input type="text" id="infoDesignation" class="form-control" disabled>
                                        </div>
                                        <div class="form-group">
                                            <label>Qualification</label>
                                            <input type="text" id="infoQualification" class="form-control" disabled>
                                        </div>
                                        <div class="form-group">
                                            <label>Experience</label>
                                            <input type="text" id="infoExperience" class="form-control" disabled>
                                        </div>
                                    </div>
                                </div>

                                <div style="display:flex; justify-content:flex-end; gap:8px; display:none;" id="profileActionButtons">
                                    <button type="submit" class="btn btn-primary">Save Changes</button>
                                    <button type="button" class="btn btn-secondary" id="cancelEditProfileBtn">Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Initialize module data
    loadUserProfile(user);
    initProfileEvents(user);
}

let activeFacultyObject = null;

async function loadUserProfile(user) {
    const fullNameEl = document.getElementById('profileFullName');
    const badgeRoleEl = document.getElementById('profileBadgeRole');
    const avatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
    const imageDisplay = document.getElementById('profileImageDisplay');

    fullNameEl.textContent = user.facultyName || user.username;
    badgeRoleEl.textContent = user.role === 'ADMIN' ? 'Dean / HOD (Admin)' : 'Faculty Member';
    avatarPlaceholder.textContent = (user.facultyName || user.username || 'U')[0].toUpperCase();

    if (user.role === 'ADMIN') {
        // Simple admin display (admin has no linked Faculty member in DatabaseSeeder)
        document.getElementById('infoFacultyId').value = 'ADMIN_ACC';
        document.getElementById('infoEmail').value = user.email || 'admin@college.com';
        document.getElementById('infoPhone').value = '9999999999';
        document.getElementById('infoGender').value = 'N/A';
        document.getElementById('infoDob').value = '';
        document.getElementById('infoJoiningDate').value = 'N/A';
        document.getElementById('infoAddress').value = 'Administrative Block, Campus';
        document.getElementById('professionalSection').style.display = 'none';
        return;
    }

    try {
        // Fetch Faculty object for full details
        const faculty = await apiFetch(`/api/faculty/user/${user.id}`);
        activeFacultyObject = faculty;

        // Set info values
        document.getElementById('infoFacultyId').value = faculty.facultyId || '';
        document.getElementById('infoEmail').value = faculty.email || '';
        document.getElementById('infoPhone').value = faculty.phone || '';
        document.getElementById('infoDob').value = faculty.dateOfBirth || '';
        document.getElementById('infoGender').value = faculty.gender || 'Not Specified';
        document.getElementById('infoJoiningDate').value = formatDate(faculty.joiningDate);
        document.getElementById('infoAddress').value = faculty.address || '';
        document.getElementById('infoDepartment').value = faculty.departmentName || '';
        document.getElementById('infoDesignation').value = faculty.designation || '';
        document.getElementById('infoQualification').value = faculty.qualification || '';
        document.getElementById('infoExperience').value = faculty.experience || '';

        // Handle profile photo
        if (faculty.profilePhoto) {
            imageDisplay.src = faculty.profilePhoto;
            imageDisplay.style.display = 'block';
            avatarPlaceholder.style.display = 'none';
        }

        // Show stats grid
        document.getElementById('facultyStatsGrid').style.display = 'grid';

        // Load statistics
        // 1. Weekly Classes (Timetable)
        const timetable = await apiFetch(`/api/timetable/faculty/${faculty.id}`);
        document.getElementById('statWeeklyClasses').textContent = timetable.length;

        // 2. Attendance %
        const attendance = await apiFetch(`/api/attendance?facultyId=${faculty.id}`);
        const totalDays = attendance.length;
        if (totalDays > 0) {
            const presents = attendance.filter(a => a.status === 'PRESENT').length;
            const rate = Math.round((presents / totalDays) * 100);
            document.getElementById('statAttendance').textContent = `${rate}%`;
        } else {
            document.getElementById('statAttendance').textContent = '100%';
        }

        // 3. Leaves Approved
        const leaves = await apiFetch(`/api/leaves?facultyId=${faculty.id}`);
        const leavesApproved = leaves.filter(l => l.status === 'APPROVED').length;
        document.getElementById('statTotalLeaves').textContent = leavesApproved;

        // 4. Substitute Classes covered
        const substitutesResponse = await fetch('/api/substitutes');
        const substitutesData = await substitutesResponse.json();
        const substitutesCovered = substitutesData.filter(s => s.substituteFacultyId === faculty.id && s.status === 'ASSIGNED').length;
        document.getElementById('statSubstitutes').textContent = substitutesCovered;

    } catch (e) {
        console.error("Failed to load user profile:", e);
        showToast('Error', 'Could not load profile details', 'error');
    }
}

function initProfileEvents(user) {
    const editBtn = document.getElementById('editProfileBtn');
    const cancelBtn = document.getElementById('cancelEditProfileBtn');
    const actionButtons = document.getElementById('profileActionButtons');
    const phoneInput = document.getElementById('infoPhone');
    const addressInput = document.getElementById('infoAddress');
    const photoInput = document.getElementById('profilePhotoInput');
    const detailsForm = document.getElementById('profileDetailsForm');
    const changePasswordForm = document.getElementById('changePasswordForm');

    // Photo Upload Event
    photoInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async function(evt) {
            const base64Image = evt.target.result;
            
            // Show preview immediately
            const imageDisplay = document.getElementById('profileImageDisplay');
            const avatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
            imageDisplay.src = base64Image;
            imageDisplay.style.display = 'block';
            avatarPlaceholder.style.display = 'none';

            if (user.role === 'ADMIN') {
                showToast('Success', 'Admin photo changed locally (admin profile photo database storage requires linked faculty record)', 'info');
                return;
            }

            try {
                // Update photo on database
                const updatedFaculty = { ...activeFacultyObject, profilePhoto: base64Image };
                await apiFetch(`/api/faculty/${activeFacultyObject.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(updatedFaculty)
                });
                showToast('Success', 'Profile photo updated successfully!', 'success');
            } catch (err) {
                showToast('Error', 'Failed to save profile picture', 'error');
            }
        };
        reader.readAsDataURL(file);
    });

    // Edit details toggler
    editBtn.addEventListener('click', () => {
        phoneInput.disabled = false;
        addressInput.disabled = false;
        editBtn.style.display = 'none';
        actionButtons.style.display = 'flex';
    });

    cancelBtn.addEventListener('click', () => {
        phoneInput.disabled = true;
        addressInput.disabled = true;
        editBtn.style.display = 'inline-block';
        actionButtons.style.display = 'none';
        
        // Reset values
        if (activeFacultyObject) {
            phoneInput.value = activeFacultyObject.phone || '';
            addressInput.value = activeFacultyObject.address || '';
        }
    });

    // Save profile form details
    detailsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (user.role === 'ADMIN') {
            showToast('Success', 'Admin details updated locally!', 'success');
            phoneInput.disabled = true;
            addressInput.disabled = true;
            editBtn.style.display = 'inline-block';
            actionButtons.style.display = 'none';
            return;
        }

        try {
            const updatedFaculty = { 
                ...activeFacultyObject, 
                phone: phoneInput.value.trim(), 
                address: addressInput.value.trim() 
            };
            const response = await apiFetch(`/api/faculty/${activeFacultyObject.id}`, {
                method: 'PUT',
                body: JSON.stringify(updatedFaculty)
            });
            activeFacultyObject = response;
            
            showToast('Success', 'Profile details updated!', 'success');
            phoneInput.disabled = true;
            addressInput.disabled = true;
            editBtn.style.display = 'inline-block';
            actionButtons.style.display = 'none';
        } catch (err) {
            showToast('Error', err.message, 'error');
        }
    });

    // Change password form
    changePasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (newPassword.length < 6) {
            showToast('Weak Password', 'New password must be at least 6 characters', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            showToast('Mismatch', 'Confirm password does not match new password', 'error');
            return;
        }

        try {
            const body = { currentPassword, newPassword, confirmPassword };
            await apiFetch('/api/auth/change-password', {
                method: 'POST',
                body: JSON.stringify(body)
            });
            showToast('Success', 'Password updated successfully!', 'success');
            changePasswordForm.reset();
        } catch (err) {
            showToast('Error', err.message || 'Failed to update password', 'error');
        }
    });
}
