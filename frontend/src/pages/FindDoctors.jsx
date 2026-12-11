import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SearchX } from 'lucide-react';
import api, { errMsg } from '../api';
import DoctorCard from '../components/DoctorCard';
import Alert from '../components/Alert';

export default function FindDoctors() {
  const [params, setParams] = useSearchParams();
  const [meta, setMeta] = useState({ specializations: [], hospitals: [] });
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchText, setSearchText] = useState(params.get('search') || '');
  const spec = params.get('specialization') || '';
  const hospital = params.get('hospital') || '';
  const search = params.get('search') || '';

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next, { replace: true });
  };

  useEffect(() => { api.get('/meta').then((r) => setMeta(r.data)).catch(() => {}); }, []);

  // debounce typing in the search box
  useEffect(() => {
    const t = setTimeout(() => { if (searchText !== search) update('search', searchText.trim()); }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  useEffect(() => {
    setLoading(true);
    api.get('/doctors', { params: { search, specialization: spec, hospital } })
      .then((r) => { setDoctors(r.data.doctors); setError(''); })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [search, spec, hospital]);

  const clear = () => { setSearchText(''); setParams({}, { replace: true }); };

  return (
    <div className="container section">
      <div className="page-head">
        <h1>Find Doctors</h1>
        <p className="muted">Search by name or filter by specialization and hospital.</p>
      </div>
      <div className="filter-bar card">
        <div className="search-field">
          <Search size={18} />
          <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search by doctor name" aria-label="Search doctors" />
        </div>
        <select value={spec} onChange={(e) => update('specialization', e.target.value)} aria-label="Specialization">
          <option value="">All specializations</option>
          {meta.specializations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={hospital} onChange={(e) => update('hospital', e.target.value)} aria-label="Hospital">
          <option value="">All hospitals</option>
          {meta.hospitals.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        {(search || spec || hospital) && <button className="btn btn-ghost" onClick={clear}>Clear</button>}
      </div>
      <Alert>{error}</Alert>
      {loading ? (
        <p className="muted section-pad">Loading doctors...</p>
      ) : doctors.length === 0 ? (
        <div className="empty card">
          <SearchX size={32} />
          <h3>No doctors match your search</h3>
          <p className="muted">Try a different name or clear the filters.</p>
          <button className="btn btn-outline" onClick={clear}>Clear filters</button>
        </div>
      ) : (
        <>
          <p className="muted result-count">{doctors.length} doctor{doctors.length > 1 ? 's' : ''} found</p>
          <div className="grid grid-3 grid-doctors">{doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}</div>
        </>
      )}
    </div>
  );
}
