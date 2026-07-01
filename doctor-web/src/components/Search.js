import React, { useState } from 'react';

export default function Search({ onSearch }) {
  const [filters, setFilters] = useState({ search: '', service: '', day: '', online: '' });
  const update = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  const submit = (e) => {
    e.preventDefault();
    onSearch(Object.fromEntries(Object.entries(filters).filter(([, value]) => value)));
  };
  return (
    <form onSubmit={submit} className="search-bar animate-fade-in">
      <input className="input-primary" placeholder="Search by doctor name or specialty" value={filters.search} onChange={e => update('search', e.target.value)} />
      <input className="input-primary" placeholder="Service e.g. Cardiology" value={filters.service} onChange={e => update('service', e.target.value)} />
      <select className="input-primary" value={filters.day} onChange={e => update('day', e.target.value)}>
        <option value="">Any day</option>
        {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(day => <option key={day}>{day}</option>)}
      </select>
      <button className="btn-primary" type="submit">Search</button>
    </form>
  );
}
