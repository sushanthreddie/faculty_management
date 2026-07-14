// Register Faculty Module - Admin only

function renderRegisterModule(container) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (user.role !== 'ADMIN') {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🔒</div>
                <h3>Access Denied</h3>
                <p>You do not have permission to access this page</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
            <div>
                <h2 style="font-size:20px;font-weight:600;">Register Faculty</h2>
                <p style="color:var(--text-secondary);">Add new faculty members to the system</p>
            </div>
            <button class="btn btn-secondary" onclick="navigateToPage('faculty')">View All Faculty →</button>
        </div>

        <div class="card">
            <div class="card-body">
                <form id="registerForm" class="modern-form">
                    <!-- Personal Information -->
                    <h4 style="margin-bottom:16px;color:var(--text-secondary);font-weight:600;">Personal Information</h4>
                    <div class="form-row">
                        <div class="form-group-modern">
                            <label class="form-label">Faculty ID <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="text" class="input-field has-left-icon" id="facultyId" placeholder="FAC2024001" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                </span>
                            </div>
                            <div class="validation-message" id="facultyIdError"></div>
                        </div>
                        <div class="form-group-modern">
                            <label class="form-label">Username <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="text" class="input-field has-left-icon" id="username" placeholder="johndoe" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                </span>
                            </div>
                            <div class="validation-message" id="usernameError"></div>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group-modern">
                            <label class="form-label">First Name <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="text" class="input-field has-left-icon" id="firstName" placeholder="John" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                </span>
                            </div>
                        </div>
                        <div class="form-group-modern">
                            <label class="form-label">Last Name <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="text" class="input-field has-left-icon" id="lastName" placeholder="Doe" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group-modern">
                            <label class="form-label">Email <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="email" class="input-field has-left-icon" id="email" placeholder="john.doe@example.com" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                                </span>
                            </div>
                            <div class="validation-message" id="emailError"></div>
                        </div>
                        <div class="form-group-modern">
                            <label class="form-label">Phone <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="tel" class="input-field has-left-icon" id="phone" placeholder="9876543210" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                                </span>
                            </div>
                            <div class="validation-message" id="phoneError"></div>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group-modern">
                            <label class="form-label">Gender</label>
                            <div class="select-modern">
                                <select class="select-field has-icon" id="gender">
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                                <span class="select-icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                </span>
                                <span class="select-arrow">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                                </span>
                            </div>
                        </div>
                        <div class="form-group-modern">
                            <label class="form-label">Date of Birth</label>
                            <div class="input-modern">
                                <input type="date" class="input-field has-left-icon" id="dateOfBirth">
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- Professional Information -->
                    <h4 style="margin:24px 0 16px;color:var(--text-secondary);font-weight:600;">Professional Information</h4>
                    <div class="form-row">
                        <div class="form-group-modern">
                            <label class="form-label">Department <span class="required">*</span></label>
                            <div class="select-modern">
                                <select class="select-field has-icon" id="department" required>
                                    <option value="">Select Department</option>
                                </select>
                                <span class="select-icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/></svg>
                                </span>
                                <span class="select-arrow">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                                </span>
                            </div>
                        </div>
                        <div class="form-group-modern">
                            <label class="form-label">Designation <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="text" class="input-field has-left-icon" id="designation" placeholder="Professor" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group-modern">
                            <label class="form-label">Qualification</label>
                            <div class="input-modern">
                                <input type="text" class="input-field has-left-icon" id="qualification" placeholder="Ph.D. in Computer Science">
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                                </span>
                            </div>
                        </div>
                        <div class="form-group-modern">
                            <label class="form-label">Experience</label>
                            <div class="input-modern">
                                <input type="text" class="input-field has-left-icon" id="experience" placeholder="10 years">
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group-modern">
                            <label class="form-label">Joining Date <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="date" class="input-field has-left-icon" id="joiningDate" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- Security -->
                    <h4 style="margin:24px 0 16px;color:var(--text-secondary);font-weight:600;">Security</h4>
                    <div class="form-row">
                        <div class="form-group-modern">
                            <label class="form-label">Password <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="password" class="input-field has-left-icon" id="password" placeholder="Enter password" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                </span>
                            </div>
                            <div class="validation-message" id="passwordError"></div>
                            <div id="passwordStrength" style="margin-top:4px;"></div>
                        </div>
                        <div class="form-group-modern">
                            <label class="form-label">Confirm Password <span class="required">*</span></label>
                            <div class="input-modern">
                                <input type="password" class="input-field has-left-icon" id="confirmPassword" placeholder="Confirm password" required>
                                <span class="input-icon-left">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                </span>
                            </div>
                            <div class="validation-message" id="confirmPasswordError"></div>
                        </div>
                    </div>

                    <div class="form-actions form-actions-right">
                        <button type="button" class="btn btn-secondary" onclick="navigateToPage('faculty')">Cancel</button>
                        <button type="submit" class="btn btn-primary" id="registerBtn">Register Faculty</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    // Load departments
    loadDepartmentsForDropdown('department');

    // Set default date
    document.getElementById('joiningDate').value = new Date().toISOString().split('T')[0];

    // Form validation
    const form = document.getElementById('registerForm');

    // Password strength
    document.getElementById('password').addEventListener('input', function() {
        const password = this.value;
        const strengthIndicator = document.getElementById('passwordStrength');
        const strength = getPasswordStrength(password);

        let html = `<div style="display:flex;gap:4px;margin-top:4px;">`;
        const bars = [
            { label: 'Weak', color: '#DC2626', min: 0 },
            { label: 'Fair', color: '#F59E0B', min: 25 },
            { label: 'Good', color: '#60A5FA', min: 50 },
            { label: 'Strong', color: '#16A34A', min: 75 }
        ];

        bars.forEach(bar => {
            const active = strength >= bar.min ? 'opacity:1;' : 'opacity:0.2;';
            html += `<div style="flex:1;height:4px;background:${bar.color};border-radius:2px;${active}"></div>`;
        });
        html += `</div>`;
        html += `<span style="font-size:12px;color:${strength >= 75 ? '#16A34A' : strength >= 50 ? '#F59E0B' : '#DC2626'};">${strength >= 75 ? '✅ Strong' : strength >= 50 ? '⚠️ Fair' : '❌ Weak'}</span>`;

        strengthIndicator.innerHTML = html;
    });

    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Clear previous errors
        clearErrors();

        // Validate
        let isValid = true;

        // Faculty ID
        const facultyId = document.getElementById('facultyId').value.trim();
        if (!facultyId) {
            showFieldError('facultyIdError', 'Faculty ID is required');
            isValid = false;
        }

        // Username
        const username = document.getElementById('username').value.trim();
        if (!username) {
            showFieldError('usernameError', 'Username is required');
            isValid = false;
        } else if (username.length < 3) {
            showFieldError('usernameError', 'Username must be at least 3 characters');
            isValid = false;
        }

        // Email
        const email = document.getElementById('email').value.trim();
        if (!email) {
            showFieldError('emailError', 'Email is required');
            isValid = false;
        } else if (!isValidEmail(email)) {
            showFieldError('emailError', 'Please enter a valid email');
            isValid = false;
        }

        // Phone
        const phone = document.getElementById('phone').value.trim();
        if (!phone) {
            showFieldError('phoneError', 'Phone number is required');
            isValid = false;
        } else if (!/^[0-9]{10}$/.test(phone)) {
            showFieldError('phoneError', 'Please enter a valid 10-digit phone number');
            isValid = false;
        }

        // Password
        const password = document.getElementById('password').value;
        if (!password) {
            showFieldError('passwordError', 'Password is required');
            isValid = false;
        } else if (password.length < 6) {
            showFieldError('passwordError', 'Password must be at least 6 characters');
            isValid = false;
        }

        // Confirm password
        const confirmPassword = document.getElementById('confirmPassword').value;
        if (password !== confirmPassword) {
            showFieldError('confirmPasswordError', 'Passwords do not match');
            isValid = false;
        }

        // Department
        const department = document.getElementById('department').value;
        if (!department) {
            showFieldError('departmentError', 'Please select a department');
            isValid = false;
        }

        // Designation
        const designation = document.getElementById('designation').value.trim();
        if (!designation) {
            showFieldError('designationError', 'Designation is required');
            isValid = false;
        }

        if (!isValid) return;

        // Prepare data
        const data = {
            facultyId: facultyId,
            firstName: document.getElementById('firstName').value.trim(),
            lastName: document.getElementById('lastName').value.trim(),
            username: username,
            email: email,
            phone: phone,
            gender: document.getElementById('gender').value,
            dateOfBirth: document.getElementById('dateOfBirth').value || null,
            qualification: document.getElementById('qualification').value.trim(),
            experience: document.getElementById('experience').value.trim(),
            departmentId: parseInt(department),
            designation: designation,
            joiningDate: document.getElementById('joiningDate').value,
            password: password,
            confirmPassword: confirmPassword
        };

        const btn = document.getElementById('registerBtn');
        btn.disabled = true;
        btn.textContent = 'Registering...';

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                showToast('Success', 'Faculty registered successfully!', 'success');
                form.reset();
                document.getElementById('joiningDate').value = new Date().toISOString().split('T')[0];
                navigateToPage('faculty');
            } else {
                showToast('Error', result.message || 'Registration failed', 'error');
                if (result.message.includes('email')) {
                    showFieldError('emailError', result.message);
                } else if (result.message.includes('username')) {
                    showFieldError('usernameError', result.message);
                } else if (result.message.includes('Faculty ID')) {
                    showFieldError('facultyIdError', result.message);
                }
            }
        } catch (error) {
            showToast('Error', 'Failed to register faculty', 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Register Faculty';
        }
    });
}

function getPasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    return strength;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFieldError(id, message) {
    const el = document.getElementById(id);
    if (el) {
        el.className = 'validation-message error';
        el.textContent = message;
    }
}

function clearErrors() {
    document.querySelectorAll('.validation-message').forEach(el => {
        el.className = 'validation-message';
        el.textContent = '';
    });
}