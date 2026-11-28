import { useEffect, useState } from "react";
import api from "../utils/api";
import Navbar from '../components/Navbar';

export default function CandidateDashboard() {
    const [jobs, setJobs] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFiles, setSelectedFiles] = useState({});
    const [appliedJobs, setAppliedJobs] = useState({});
    const [submittingId, setSubmittingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState({show: false, message: '', type: 'success'});
    
    useEffect(() => {
        fetchJobs();
    }, []);

    const triggerAlert = (message, type= 'success') => {
        setAlert({ show: true, message, type});
        setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 4000);
    };

    const fetchJobs = async () => {
        try {
            const res = await api.get('/jobs/');
            setJobs(res.data);
        } catch (err) {
            triggerAlert('There was a problem loading jobs.', 'danger');
        } finally {
            setLoading(false);
        }
    };


    const handleFileChange = (jobId, e) => {
        const file = e.target.files[0];
        if (file && file.type !== 'application/pdf') {
            triggerAlert('Only PDF files are allowed!', 'danger');
            e.target.value = null;
            return;
        }        
        setSelectedFiles((prev) => ({...prev, [jobId]: file}))
    };

    const handleApply = async (jobId) => {
        const file = selectedFiles[jobId];
        if (!file) {
            triggerAlert('Please select your PDF resume first.', 'warning');
            return;
        }

        const formData = new FormData();
        formData.append('job_id', jobId);
        formData.append('file', file);

        setSubmittingId(jobId);
        try {
            await api.post('/applications/submit', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        setAppliedJobs((prev) => ({ ...prev, [jobId]: true }));
        triggerAlert('Your application has been submitted successfully!', 'success');
        } catch (err) {
        triggerAlert(err.response?.data?.detail || 'There was an error while applying.', 'danger');
        } finally {
        setSubmittingId(null);
    }
};

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.skills_required.toLowerCase().includes(searchQuery.toLowerCase())
);


  return (
    <div className="min-vh-100 bg-light">
      <Navbar />

      <div className="container py-4">
        {alert.show && (
          <div className={`alert alert-${alert.type} shadow-sm`} role="alert">
            {alert.message}
          </div>
        )}

        {/* Header & Search */}
        <div className="row align-items-center mb-4 g-3">
          <div className="col-md-6">
            <h4 className="fw-bold mb-1">Open Job Positions</h4>
            <p className="text-muted small mb-0">Apply to your preferred job with your PDF resume.</p>
          </div>
          <div className="col-md-6">
            <div className="input-group shadow-sm">
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search by title or skills (e.g. FastAPI, React)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Job Cards */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary"></div>
            <p className="text-muted mt-2">Fetching jobs...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="card border-0 shadow-sm p-5 text-center">
            <i className="bi bi-briefcase fs-1 text-muted mb-2"></i>
            <h5>Job not found!</h5>
            <p className="text-muted small mb-0">No matching job openings are available right now.</p>
          </div>
        ) : (
          <div className="row g-4">
            {filteredJobs.map((job) => (
              <div key={job.id} className="col-md-6">
                <div className="card h-100 border-0 shadow-sm rounded-3">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h5 className="card-title fw-bold mb-0">{job.title}</h5>
                      <span
                        className={`badge text-uppercase ${
                          job.status === 'open' ? 'bg-success-subtle text-success' : 'bg-secondary'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>

                    <p className="text-muted small mb-3">{job.description}</p>

                    <div className="mb-3">
                      <span className="small fw-semibold text-secondary d-block mb-1">Required Skills:</span>
                      <div className="d-flex flex-wrap gap-1">
                        {job.skills_required.split(',').map((skill, idx) => (
                          <span key={idx} className="badge bg-light text-dark border">
                            {skill.trim()}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-auto pt-3 border-top">
                      {appliedJobs[job.id] ? (
                        <div className="alert alert-success py-2 mb-0 text-center small fw-semibold">
                          <i className="bi bi-check-circle-fill me-1"></i> Application Submitted
                        </div>
                      ) : (
                        <>
                          <label className="form-label small fw-semibold text-muted mb-1">
                            Select Resume (PDF Only)
                          </label>
                          <input
                            type="file"
                            accept=".pdf"
                            className="form-control form-control-sm mb-2"
                            onChange={(e) => handleFileChange(job.id, e)}
                          />
                          <button
                            onClick={() => handleApply(job.id)}
                            disabled={submittingId === job.id || job.status !== 'open'}
                            className="btn btn-primary btn-sm w-100 py-2 fw-semibold"
                          >
                            {submittingId === job.id ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Submitting...
                              </>
                            ) : (
                              <>
                                <i className="bi bi-send-fill me-1"></i> Apply Now
                              </>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

