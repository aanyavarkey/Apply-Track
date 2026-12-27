
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8080/api/internships';

// Convert backend data into frontend format
const fromApi = (item) => ({
  id: item.id,
  company: item.companyName || '',
  role: item.role || '',
  location: item.location || '',
  stipend: item.stipend || '',
  followUpDate: item.followUpDate || '',
  status: item.status || 'Wishlist',
  appliedDate: item.appliedDate || '',
  notes: item.notes || ''
});

// Convert frontend data into backend format
const toApi = (app) => ({
  companyName: app.company,
  role: app.role,
  location: app.location,
  stipend: app.stipend,
  status: app.status,
  appliedDate: app.appliedDate || getTodayString(),
  followUpDate: app.followUpDate || null,
  notes: app.notes || ''
});

// Today's date in local format
function getTodayString() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');
}

function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const [showForm, setShowForm] = useState(false);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    company: '',
    role: '',
    location: '',
    stipend: '',
    followUpDate: ''
  });

  // Load applications from Spring Boot API
  useEffect(() => {
    const loadApplications = async () => {
      try {
        const response = await fetch(API_URL, { headers: authHeaders });

        if (!response.ok) {
          throw new Error('Could not load applications.');
        }

        const data = await response.json();
        setApplications(data.map(fromApi));
      } catch (error) {
        setApiError(
          'Unable to connect to the backend. Make sure Spring Boot is running on port 8080.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, []);

  const statuses = [
    'Wishlist',
    'Applied',
    'Assessment',
    'Interview',
    'Selected',
    'Rejected'
  ];

  const chartColors = [
    '#A68A8F',
    '#B85C70',
    '#9672B0',
    '#D99A45',
    '#5B9B76',
    '#C76B75'
  ];

  const statusData = statuses.map((status, index) => ({
    name: status,
    count: applications.filter(app => app.status === status).length,
    color: chartColors[index]
  }));

  const submittedApplications = applications.filter(
    app => app.status !== 'Wishlist'
  ).length;

  const selectedApplications = applications.filter(
    app => app.status === 'Selected'
  ).length;

  const selectionRate = submittedApplications === 0
    ? 0
    : Math.round(
        (selectedApplications / submittedApplications) * 100
      );

  const todayString = getTodayString();

  // Follow-up reminders
  const reminderApplications = applications
    .filter(app =>
      app.followUpDate &&
      app.status !== 'Selected' &&
      app.status !== 'Rejected'
    )
    .sort((a, b) =>
      a.followUpDate.localeCompare(b.followUpDate)
    );

  const overdueReminders = reminderApplications.filter(
    app => app.followUpDate < todayString
  );

  const todayReminders = reminderApplications.filter(
    app => app.followUpDate === todayString
  );

  const upcomingReminders = reminderApplications.filter(
    app => app.followUpDate > todayString
  );

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    setErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      company: '',
      role: '',
      location: '',
      stipend: '',
      followUpDate: ''
    });

    setErrors({});
    setEditingId(null);
    setShowForm(false);
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required.';
    }

    if (!formData.role.trim()) {
      newErrors.role = 'Job role is required.';
    }

    if (formData.stipend.trim() !== '') {
      const stipendValue = Number(formData.stipend);

      if (
        !Number.isFinite(stipendValue) ||
        stipendValue < 0
      ) {
        newErrors.stipend =
          'Enter a valid non-negative stipend.';
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Add or update application through API
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setApiError('');

    const cleanedFormData = {
      ...formData,
      company: formData.company.trim(),
      role: formData.role.trim(),
      location: formData.location.trim(),
      stipend: formData.stipend.trim()
    };

    try {
      let response;

      if (editingId !== null) {
        const existingApp = applications.find(
          app => app.id === editingId
        );

        const updatedApp = {
          ...existingApp,
          ...cleanedFormData
        };

        response = await fetch(`${API_URL}/${editingId}`, {
          method: 'PUT',
          headers: authHeaders,
          body: JSON.stringify(toApi(updatedApp))
        });
      } else {
        const newApp = {
          ...cleanedFormData,
          status: 'Wishlist'
        };

        response = await fetch(API_URL, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify(toApi(newApp))
        });
      }

      if (!response.ok) {
        throw new Error('Could not save the application.');
      }

      const savedData = fromApi(await response.json());

      if (editingId !== null) {
        setApplications(prev =>
          prev.map(app =>
            app.id === editingId ? savedData : app
          )
        );
      } else {
        setApplications(prev => [...prev, savedData]);
      }

      resetForm();
    } catch (error) {
      setApiError(error.message || 'Something went wrong while saving.');
    }
  };

  // Edit application
  
  const editApplication = (app) => {
  console.log("EDIT CLICKED:", app);

  setFormData({
    company: app.company || '',
    role: app.role || '',
    location: app.location || '',
    stipend: app.stipend || '',
    followUpDate: app.followUpDate || ''
  });

  setErrors({});
  setEditingId(app.id);
  setShowForm(true);
};

  // Delete application through API
  const deleteApplication = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this application?'
    );

    if (!confirmed) return;

    setApiError('');

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: authHeaders
      });

      if (!response.ok) {
        throw new Error('Could not delete the application.');
      }

      setApplications(prev =>
        prev.filter(app => app.id !== id)
      );
    } catch (error) {
      setApiError(error.message || 'Something went wrong while deleting.');
    }
  };

  // Update status through API
  const updateStatus = async (id, newStatus) => {
    setApiError('');

    const existingApp = applications.find(app => app.id === id);

    if (!existingApp) return;

    const updatedApp = {
      ...existingApp,
      status: newStatus
    };

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(toApi(updatedApp))
      });

      if (!response.ok) {
        throw new Error('Could not update application status.');
      }

      const savedData = fromApi(await response.json());

      setApplications(prev =>
        prev.map(app =>
          app.id === id ? savedData : app
        )
      );
    } catch (error) {
      setApiError(error.message || 'Something went wrong while updating.');
    }
  };

  // Search and filter
  const filteredApplications = applications.filter(app => {
    const matchesSearch =
      (app.company || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.role || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === 'All' || app.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const totalApplications = applications.length;

  // Export CSV
  const exportToCSV = () => {
    if (applications.length === 0) {
      alert('No applications to export!');
      return;
    }

    const headers = [
      'Company',
      'Role',
      'Location',
      'Stipend',
      'Status',
      'Follow-up Date'
    ];

    const rows = applications.map(app => [
      app.company,
      app.role,
      app.location,
      app.stipend,
      app.status,
      app.followUpDate || ''
    ]);

    const csvContent = [headers, ...rows]
      .map(row =>
        row
          .map(value =>
            `"${String(value ?? '').replace(/"/g, '""')}"`
          )
          .join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'Apply-Track-Applications.csv';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Reusable reminder group
  const renderReminderGroup = (title, reminderList) => (
    reminderList.length > 0 && (
      <div className="reminder-group">
        <h3>{title} ({reminderList.length})</h3>

        {reminderList.map(app => (
          <div className="application-item" key={app.id}>
            <h3>{app.company}</h3>
            <p>{app.role}</p>
            <p>Follow-up Date: {app.followUpDate}</p>
          </div>
        ))}
      </div>
    )
  );

  return (
    <section id="dashboard" className="dashboard">

      {/* DASHBOARD HEADER */}
      <div className="dashboard-header">
        <div>
          <h1>My Dashboard</h1>
          <p>Welcome back! Here's your application overview.</p>
        </div>

        <div className="dashboard-header-actions">
          <button
            type="button"
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>

          <button
            type="button"
            className="export-btn"
            onClick={exportToCSV}
          >
            Export CSV
          </button>

          <button
            type="button"
            className="add-btn"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
          >
            {showForm ? 'Cancel' : '+ Add Internship'}
          </button>
        </div>
      </div>

      {/* API ERROR */}
      {apiError && (
        <p className="field-error" role="alert">
          {apiError}
        </p>
      )}

      {/* ADD / EDIT FORM */}
      {showForm && (
        <form
          className="internship-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <h2>
            {editingId !== null
              ? 'Edit Internship'
              : 'Add New Internship'}
          </h2>

          <input
            name="company"
            value={formData.company}
            onChange={handleChange}
            placeholder="Company Name"
            aria-invalid={Boolean(errors.company)}
          />
          {errors.company && (
            <small className="field-error">{errors.company}</small>
          )}

          <input
            name="role"
            value={formData.role}
            onChange={handleChange}
            placeholder="Job Role"
            aria-invalid={Boolean(errors.role)}
          />
          {errors.role && (
            <small className="field-error">{errors.role}</small>
          )}

          <input
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Location (Optional)"
          />

          <input
            type="text"
            inputMode="decimal"
            name="stipend"
            value={formData.stipend}
            onChange={handleChange}
            placeholder="Stipend (Optional)"
            aria-invalid={Boolean(errors.stipend)}
          />
          {errors.stipend && (
            <small className="field-error">{errors.stipend}</small>
          )}

          <label htmlFor="followUpDate">
            Follow-up Date (Optional)
          </label>

          <input
            id="followUpDate"
            type="date"
            name="followUpDate"
            value={formData.followUpDate}
            onChange={handleChange}
          />

          <button type="submit">
            {editingId !== null
              ? 'Update Internship'
              : 'Save Internship'}
          </button>
        </form>
      )}

      {/* SUMMARY CARDS */}
      <div className="dashboard-cards">
        <div className="dashboard-card">
          <h3>Total Applications</h3>
          <h2>{totalApplications}</h2>
        </div>

        <div className="dashboard-card">
          <h3>Applied</h3>
          <h2>
            {applications.filter(
              app => app.status === 'Applied'
            ).length}
          </h2>
        </div>

        <div className="dashboard-card">
          <h3>Interviews</h3>
          <h2>
            {applications.filter(
              app => app.status === 'Interview'
            ).length}
          </h2>
        </div>

        <div className="dashboard-card">
          <h3>Selected</h3>
          <h2>{selectedApplications}</h2>
        </div>
      </div>

      {/* ANALYTICS */}
      <div className="analytics-section">
        <div className="analytics-heading">
          <h2>Application Analytics</h2>
          <p>Understand your internship application progress.</p>
        </div>

        {loading ? (
          <p>Loading applications...</p>
        ) : totalApplications === 0 ? (
          <div className="analytics-empty">
            <h3>Your analytics will appear here</h3>
            <p>
              Add your first internship to see your application
              statistics and charts.
            </p>
          </div>
        ) : (
          <>
            <div className="analytics-grid">

              {/* STATUS BREAKDOWN */}
              <div className="analytics-card">
                <h3>Application Status Breakdown</h3>

                <div className="status-chart">
                  {statusData.map(item => (
                    <div
                      className="status-chart-item"
                      key={item.name}
                    >
                      <div className="status-chart-label">
                        <span>
                          <span
                            className="chart-dot"
                            style={{ backgroundColor: item.color }}
                          />
                          {item.name}
                        </span>

                        <strong>{item.count}</strong>
                      </div>

                      <div className="status-chart-track">
                        <div
                          className="status-chart-fill"
                          style={{
                            width: `${
                              (item.count / totalApplications) * 100
                            }%`,
                            backgroundColor: item.color
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* APPLICATION BAR CHART */}
              <div className="analytics-card">
                <h3>Applications by Status</h3>

                <div className="simple-bar-chart">
                  {statusData.map(item => (
                    <div
                      className="simple-bar-item"
                      key={item.name}
                    >
                      <div
                        className="simple-bar"
                        style={{
                          height: `${
                            item.count === 0
                              ? 3
                              : Math.max(
                                  12,
                                  (item.count / totalApplications) * 150
                                )
                          }px`,
                          backgroundColor: item.color
                        }}
                        title={`${item.name}: ${item.count}`}
                      />

                      <strong>{item.count}</strong>
                      <span>{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* SELECTION PROGRESS */}
            <div className="selection-progress">
              <div className="progress-info">
                <div>
                  <h3>Selection Progress</h3>
                  <p>
                    Selected applications compared to submitted
                    applications.
                  </p>
                </div>

                <h2>{selectionRate}%</h2>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${selectionRate}%` }}
                />
              </div>

              <p className="progress-count">
                {selectedApplications} selected out of{' '}
                {submittedApplications} submitted applications.
              </p>
            </div>
          </>
        )}
      </div>

      {/* FOLLOW-UP REMINDERS */}
      <div className="applications-section reminders-section">
        <h2>Follow-up Reminders</h2>

        {reminderApplications.length === 0 ? (
          <p>
            No follow-up dates set yet. Add a follow-up date
            while creating or editing an internship.
          </p>
        ) : (
          <>
            {renderReminderGroup('Overdue', overdueReminders)}
            {renderReminderGroup('Due Today', todayReminders)}
            {renderReminderGroup('Upcoming', upcomingReminders)}
          </>
        )}
      </div>

      {/* APPLICATION LIST */}
      <div className="applications-section">
        <h2>Recent Applications</h2>

        <div className="application-filters">
          <input
            type="text"
            placeholder="Search company or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>

            {statuses.map(status => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setFilterStatus('All');
            }}
          >
            Clear Filters
          </button>
        </div>

        {loading ? (
          <p>Loading applications...</p>
        ) : applications.length === 0 ? (
          <p>Your internship applications will appear here.</p>
        ) : filteredApplications.length === 0 ? (
          <p>No matching applications found.</p>
        ) : (
          filteredApplications.map(app => (
            <div
              className="application-item"
              key={app.id}
            >
              <h3>{app.company}</h3>
              <p>{app.role}</p>
              <p>
                {app.location} | {app.stipend}
              </p>

              {app.followUpDate && (
                <p>Follow-up Date: {app.followUpDate}</p>
              )}

              <label>Application Status: </label>

              <select
                className={`status-select status-${app.status.toLowerCase()}`}
                value={app.status}
                onChange={(e) =>
                  updateStatus(app.id, e.target.value)
                }
              >
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <div className="application-actions">
                <button
                  type="button"
                  onClick={() => editApplication(app)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => deleteApplication(app.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </section>
  );
}

export default Dashboard;
