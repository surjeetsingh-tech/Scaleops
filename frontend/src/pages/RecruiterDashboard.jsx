import { useState, useEffect } from "react";
import api from "../utils/api";
import Navbar from '../components/Navbar';

export default function RecruiterDashboard() {
    const [metrics, setMetrics] = useState(null);
    const [applications, setApplications] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [stageFilter, setStageFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [creatingJob, setCreatingJob] = useState(false);
    const [alert, setAlert] = useState({show: false, message: '', type: 'success' });

    const [newJob, setNewJob] = useState({
        title: '',
        description: '',
        skills_required: '',
    });

    const stages = ["applied", "offered", "interview", "rejected", "screening"];

    const badgeColors = {
        applied: 'bg-secondary',
        screening: 'bg-info text-dark',
        interview: 'bg-warning text-dark',
        offered: 'bg-success',
        rejected: 'bg-danger',
    };

    useEffect(()=> {
        loadDashboardData();
    }, []);

    const triggerAlert = (message, type = 'success') => {
        setAlert({ show: true, message, type});
        setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 4000);
    }

    const loadDashboardData = async () => {
        try {
            const [metricsRes, appsRes, jobRes] = await Promise.all([
                api.get('/applications/metrics/summary'),
                api.get('/applications/dashboard'),
                api.get('/jobs/'),
            ]);
            setMetrics(metricsRes.data);
            setApplications(appsRes.data);
            setJobs(jobRes.data);
        } catch (err) {
             triggerAlert('Failed to load dashboard data.', 'danger');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateJob = async (e) => {
       e.preventDefault();
       setCreatingJob(true);
       try {
        await api.post('/jobs/', newJob);
        setNewJob({title: '', description: '', skills_required: ''});
        triggerAlert('New job published successfully!', 'success');
        loadDashboardData();
       } catch (err) {
        triggerAlert(err.response?.data?.detail || 'Failed to create job.', 'danger');
       } finally {
        setCreatingJob(false);
    }
    };

    const handleStageUpdate = async (applicationId, newStage) => {
        try {
            await api.patch(`/applications/${applicationId}/status`, {status: newStage});
            triggerAlert(
            `Status "${newStage.toUpperCase()}" Updated! An email notification has been sent to the candidate`,
            'info'
        );
        loadDashboardData();
        } catch (err) {
        triggerAlert('Failed to update stage.', 'danger');
       }
    };

    const filteredApps = stageFilter === 'all' ? applications : applications.filter((app) => app.current_stage === stageFilter);


  return (
    <div className="min-vh-100 bg-light">
      <Navbar />

      <div className="container py-4">
        {alert.show && (
          <div className={`alert alert-${alert.type} shadow-sm`} role="alert">
            {alert.message}
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary"></div>
            <p className="text-muted mt-2">Loading Recruiter Engine...</p>
          </div>
        ) : (
          <>
            {/* 1. Analytics Summary Cards */}
            {metrics && (
              <div className="row g-3 mb-4">
                <div className="col-6 col-md-2">
                  <div className="card bg-primary text-white border-0 shadow-sm h-100">
                    <div className="card-body">
                      <div className="small text-uppercase opacity-75 fw-semibold">Active Jobs</div>
                      <h2 className="fw-bold mb-0 mt-1">{metrics.total_active_jobs_count}</h2>
                    </div>
                  </div>
                </div>

                {Object.entries(metrics.application_pipeline_metrics).map(([stage, count]) => (
                  <div key={stage} className="col-6 col-md-2">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="small text-uppercase text-muted fw-semibold">{stage}</div>
                        <h2 className="fw-bold mb-0 mt-1 text-dark">{count}</h2>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 2. Post New Job Form */}
            <div className="card border-3 shadow-sm mb-4 rounded-3">
              <div className="card-header bg-white py-3">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-plus-circle-fill text-primary me-2"></i>Create New Job Opening
                </h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleCreateJob} className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Job Title</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Python Backend Engineer"
                      required
                      value={newJob.title}
                      onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Required Skills</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Python, FastAPI, Docker"
                      required
                      value={newJob.skills_required}
                      onChange={(e) => setNewJob({ ...newJob, skills_required: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Description</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Job role aur responsibilities..."
                      required
                      value={newJob.description}
                      onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                    />
                  </div>
                  <div className="col-12 text-end">
                    <button type="submit" disabled={creatingJob} className="btn btn-primary px-4 fw-semibold">
                      {creatingJob ? 'Publishing...' : 'Publish Job'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* 3. Candidate Applications Pipeline Table */}
            <div className="card border-0 shadow-sm rounded-3 mb-4">
              <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-kanban-fill text-primary me-2"></i>
                  Applications Pipeline ({filteredApps.length})
                </h5>

                {/* Stage Filter Buttons */}
                <div className="btn-group btn-group-sm">
                  <button
                    type="button"
                    className={`btn ${stageFilter === 'all' ? 'btn-dark' : 'btn-outline-secondary'}`}
                    onClick={() => setStageFilter('all')}
                  >
                    All
                  </button>
                  {stages.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`btn text-capitalize ${
                        stageFilter === st ? 'btn-dark' : 'btn-outline-secondary'
                      }`}
                      onClick={() => setStageFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr className="small text-uppercase text-muted">
                      <th>Candidate</th>
                      <th>Job Role</th>
                      <th>Resume File</th>
                      <th>Applied Date</th>
                      <th>Current Stage</th>
                      <th>Move Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApps.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-4 text-muted">
                         There is no application at this stage.                        </td>
                      </tr>
                    ) : (
                      filteredApps.map((app) => (
                        <tr key={app.id}>
                          <td>
                            <div className="fw-bold">{app.candidate.name}</div>
                            <div className="small text-muted">{app.candidate.email}</div>
                          </td>
                          <td className="fw-semibold">{app.job.title}</td>
                          {/* <td>
                            <span className="badge bg-light text-dark border font-monospace">
                              <i className="bi bi-file-earmark-pdf-fill text-danger me-1"></i>
                              {app.resume_path.split('_').slice(1).join('_') || app.resume_path}
                            </span>
                          </td> */}
                          <td>
                          <a
                         href={`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/${app.resume_path.replace(/\\/g, '/')}`}
                         target="_blank"
                         rel="noopener noreferrer"
                         className="btn btn-sm btn-outline-dark fw-semibold d-inline-flex align-items-center gap-1"
                         title={app.resume_path.split(/[/\\]/).pop().replace(/^[^_]+_/, '')}
                          >
                        <i className="bi bi-file-earmark-pdf-fill"></i>
                        <span className="text-truncate" style={{ maxWidth: '150px' }}>
                        {app.resume_path.split(/[/\\]/).pop().replace(/^[^_]+_/, '')}
                         </span>
                        </a>
                        </td>

 
                          <td className="small text-muted">
                            {new Date(app.applied_at).toLocaleDateString()}
                          </td>
                          <td>
                            <span className={`badge text-uppercase ${badgeColors[app.current_stage]}`}>
                              {app.current_stage}
                            </span>
                          </td>
                          <td>
                            <select
                              className="form-select form-select-sm text-uppercase fw-semibold"
                              style={{ width: '150px' }}
                              value={app.current_stage}
                              onChange={(e) => handleStageUpdate(app.id, e.target.value)}
                            >
                              {stages.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. All Published Jobs Summary */}
            <div className="card border-0 shadow-sm rounded-3">
              <div className="card-header bg-white py-3">
                <h6 className="mb-0 fw-bold">Published Jobs Directory ({jobs.length})</h6>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {jobs.map((job) => (
                    <div key={job.id} className="col-md-4">
                      <div className="border rounded p-3 bg-light h-100">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <strong className="text-dark">{job.title}</strong>
                          <span className="badge bg-success-subtle text-success text-uppercase">{job.status}</span>
                        </div>
                        <small className="text-muted d-block">{job.skills_required}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}








