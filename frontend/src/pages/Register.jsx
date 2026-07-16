import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import { useToast } from '../context/ToastContext';
import { IconBook } from '../components/Icons';

const EMPTY_FORM = {
  facultyId: '',
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  phone: '',
  gender: '',
  dateOfBirth: '',
  qualification: '',
  experience: '',
  departmentId: '',
  designation: '',
  joiningDate: '',
  password: '',
  confirmPassword: '',
  role: 'FACULTY',
};

export default function Register({ standalone = false }) {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();

  useEffect(() => {
    api
      .get('/api/departments')
      .then(setDepartments)
      .catch(() => showToast('Error', 'Failed to load departments', 'error'));
  }, [showToast]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (!form.facultyId.trim()) e.facultyId = 'Faculty ID is required';
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.username.trim()) e.username = 'Username is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Invalid email format';
    if (!/^[0-9]{10}$/.test(form.phone)) e.phone = 'Phone number must be 10 digits';
    if (!form.departmentId) e.departmentId = 'Department is required';
    if (!form.designation.trim()) e.designation = 'Designation is required';
    if (!form.joiningDate) e.joiningDate = 'Joining date is required';
    if (!form.password) e.password = 'Password is required';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await api.post('/api/auth/register', {
        ...form,
        departmentId: Number(form.departmentId),
      });
      showToast('Success', 'Faculty registered successfully', 'success');
      setForm(EMPTY_FORM);
      setErrors({});
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Registration failed';
      showToast('Error', message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const formElement = (
    <div className="card">
      <div className="card-header">
        <h3>Register New Faculty Member</h3>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label>Faculty ID *</label>
              <input
                className="form-control"
                value={form.facultyId}
                onChange={(e) => update('facultyId', e.target.value)}
                placeholder="FAC-2026-001"
              />
              {errors.facultyId && <small style={{ color: 'var(--danger)' }}>{errors.facultyId}</small>}
            </div>
            <div className="form-group">
              <label>Username *</label>
              <input
                className="form-control"
                value={form.username}
                onChange={(e) => update('username', e.target.value)}
              />
              {errors.username && <small style={{ color: 'var(--danger)' }}>{errors.username}</small>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>First Name *</label>
              <input
                className="form-control"
                value={form.firstName}
                onChange={(e) => update('firstName', e.target.value)}
              />
              {errors.firstName && <small style={{ color: 'var(--danger)' }}>{errors.firstName}</small>}
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input
                className="form-control"
                value={form.lastName}
                onChange={(e) => update('lastName', e.target.value)}
              />
              {errors.lastName && <small style={{ color: 'var(--danger)' }}>{errors.lastName}</small>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
              />
              {errors.email && <small style={{ color: 'var(--danger)' }}>{errors.email}</small>}
            </div>
            <div className="form-group">
              <label>Phone (10 digits) *</label>
              <input
                className="form-control"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
              {errors.phone && <small style={{ color: 'var(--danger)' }}>{errors.phone}</small>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Gender</label>
              <select className="form-control" value={form.gender} onChange={(e) => update('gender', e.target.value)}>
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                className="form-control"
                value={form.dateOfBirth}
                onChange={(e) => update('dateOfBirth', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Qualification</label>
              <input
                className="form-control"
                value={form.qualification}
                onChange={(e) => update('qualification', e.target.value)}
                placeholder="e.g. Ph.D."
              />
            </div>
            <div className="form-group">
              <label>Experience</label>
              <input
                className="form-control"
                value={form.experience}
                onChange={(e) => update('experience', e.target.value)}
                placeholder="e.g. 5 Years"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Department *</label>
              <select
                className="form-control"
                value={form.departmentId}
                onChange={(e) => update('departmentId', e.target.value)}
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {errors.departmentId && <small style={{ color: 'var(--danger)' }}>{errors.departmentId}</small>}
            </div>
            <div className="form-group">
              <label>Designation *</label>
              <select
                className="form-control"
                value={form.designation}
                onChange={(e) => update('designation', e.target.value)}
              >
                <option value="">Select Designation</option>
                <option value="Professor">Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Assistant Professor">Assistant Professor</option>
              </select>
              {errors.designation && <small style={{ color: 'var(--danger)' }}>{errors.designation}</small>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Joining Date *</label>
              <input
                type="date"
                className="form-control"
                value={form.joiningDate}
                onChange={(e) => update('joiningDate', e.target.value)}
              />
              {errors.joiningDate && <small style={{ color: 'var(--danger)' }}>{errors.joiningDate}</small>}
            </div>
            <div className="form-group">
              <label>Role</label>
              <select className="form-control" value={form.role} onChange={(e) => update('role', e.target.value)}>
                <option value="FACULTY">Faculty</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                className="form-control"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
              />
              {errors.password && <small style={{ color: 'var(--danger)' }}>{errors.password}</small>}
            </div>
            <div className="form-group">
              <label>Confirm Password *</label>
              <input
                type="password"
                className="form-control"
                value={form.confirmPassword}
                onChange={(e) => update('confirmPassword', e.target.value)}
              />
              {errors.confirmPassword && (
                <small style={{ color: 'var(--danger)' }}>{errors.confirmPassword}</small>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Registering...' : 'Register Faculty'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  if (standalone) {
    return (
      <div className="login-page" style={{ overflowY: 'auto', padding: '40px 20px' }}>
        <div className="bg-gradient bg-gradient-1" />
        <div className="bg-gradient bg-gradient-2" />

        <div className="login-wrapper" style={{ maxWidth: 800, width: '100%', flexDirection: 'column' }}>
          <div className="login-right" style={{ width: '100%', padding: '40px 32px' }}>
            <div className="brand" style={{ marginBottom: 30, display: 'flex', justifyContent: 'center' }}>
              <div className="brand-mark"><IconBook size={24} /></div>
              <div>
                <h1 style={{ textAlign: 'left' }}>
                  Faculty<span>Hub</span>
                </h1>
                <p>Enterprise Faculty Management System</p>
              </div>
            </div>

            {formElement}

            <div style={{ textAlign: 'center', marginTop: 24, fontSize: '14px', color: '#6B6E8F' }}>
              Already registered? <Link to="/login" style={{ color: '#4338CA', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return formElement;
}
