import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Search, Activity, FileText, ChevronRight, UserCheck } from 'lucide-react';

const DoctorPatients = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const patients = [
    {
      id: 'ML-2026-7G5K9',
      name: 'Vinay Kumar',
      age: 20,
      gender: 'Male',
      bloodGroup: 'O+',
      lastVisit: '2026-09-06 (Today)',
      diagnosis: 'Migraine / Routine ECG Review',
      status: 'Active Case',
      photo: '/patient-avatar.png'
    },
    {
      id: 'ML-2026-9A1B2',
      name: 'Priya Sharma',
      age: 32,
      gender: 'Female',
      bloodGroup: 'B+',
      lastVisit: '2026-05-15',
      diagnosis: 'Seasonal Fever Consultation',
      status: 'Stable',
      photo: 'https://i.pravatar.cc/150?img=32'
    },
    {
      id: 'ML-2026-4C8X9',
      name: 'Rajesh Varma',
      age: 58,
      gender: 'Male',
      bloodGroup: 'A+',
      lastVisit: '2026-04-02',
      diagnosis: 'Hypertension Follow-up',
      status: 'Stable',
      photo: 'https://i.pravatar.cc/150?img=53'
    }
  ];

  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.diagnosis.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (statusFilter === 'active') return p.status === 'Active Case';
    if (statusFilter === 'stable') return p.status === 'Stable';
    return true;
  });

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Doctor Patient Registry</h2>
          <p className="text-sm text-secondary m-0">Universal Health ID Patient Search & EHR Registry Access</p>
        </div>

        <div className="flex gap-8">
          <button className={`btn btn-sm ${statusFilter === 'all' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setStatusFilter('all')}>All Patients</button>
          <button className={`btn btn-sm ${statusFilter === 'active' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setStatusFilter('active')}>Active Cases</button>
          <button className={`btn btn-sm ${statusFilter === 'stable' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setStatusFilter('stable')}>Stable</button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="glass-card mb-24 p-16 flex align-center gap-12" style={{ background: '#ffffff' }}>
        <Search size={20} className="text-secondary" />
        <input 
          type="text" 
          className="w-full bg-transparent border-none outline-none text-base"
          placeholder="Search by Patient Name, Health ID (e.g. ML-2026-7G5K9) or Diagnosis..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%' }}
        />
      </div>

      <div className="table-responsive glass-card p-0 overflow-hidden">
        <table className="medical-table w-full text-left" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            <tr>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Patient Name</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Health ID</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Diagnosis / Reason</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Last Visit</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Status</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredPatients.map(p => (
              <tr 
                key={p.id} 
                className="cursor-pointer hover-bg-slate-50 transition-all border-b"
                style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
                onClick={() => navigate(`/dashboard/doctor/patient-profile/${p.id}`)}
              >
                <td className="p-16">
                  <div className="flex align-center gap-12">
                    <img src={p.photo} alt={p.name} className="w-[36px] h-[36px] rounded-full object-cover border" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <span className="font-bold text-sm block">{p.name}</span>
                      <span className="text-xs text-secondary">{p.age} yrs • {p.gender} • <strong className="text-red-600">{p.bloodGroup}</strong></span>
                    </div>
                  </div>
                </td>
                <td className="p-16 font-mono text-sm text-secondary font-bold">{p.id}</td>
                <td className="p-16 text-sm text-slate-700">{p.diagnosis}</td>
                <td className="p-16 text-sm text-secondary">{p.lastVisit}</td>
                <td className="p-16">
                  <span className={`badge ${p.status === 'Active Case' ? 'badge-primary' : 'badge-success'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="p-16 text-right">
                  <button className="btn btn-outline btn-sm flex align-center gap-4 ml-auto" onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/doctor/patient-profile/${p.id}`); }}>
                    View EHR <ChevronRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DoctorPatients;
