import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { Users, Plus, Trash2, ShieldCheck, Heart, AlertCircle } from 'lucide-react';

const PatientFamily = () => {
  const { familyMembers, addFamilyMember, deleteFamilyMember, showToast } = useMediLink();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [memberForm, setMemberForm] = useState({
    name: '',
    relation: 'Father',
    age: '50',
    bloodGroup: 'O+',
    conditionsStr: ''
  });

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!memberForm.name) {
      showToast('Please enter family member name.', 'warning');
      return;
    }
    const conditions = memberForm.conditionsStr ? memberForm.conditionsStr.split(',').map(c => c.trim()) : ['None Documented'];
    addFamilyMember({
      name: memberForm.name,
      relation: memberForm.relation,
      age: parseInt(memberForm.age, 10) || 45,
      bloodGroup: memberForm.bloodGroup,
      conditions
    });
    setMemberForm({ name: '', relation: 'Father', age: '50', bloodGroup: 'O+', conditionsStr: '' });
    setIsAddModalOpen(false);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Family Medical History</h2>
          <p className="text-sm text-secondary m-0">Hereditary disease mapping, genetic risk assessment & family health records</p>
        </div>

        <button className="btn btn-primary flex align-center gap-8" onClick={() => setIsAddModalOpen(true)}>
          <Plus size={18} /> Add Family Member
        </button>
      </div>

      {/* Privacy Guarantee Banner */}
      <div className="glass-card mb-24 p-16 bg-blue-50/60 border-blue-200 flex align-center gap-12" style={{ background: 'rgba(239, 246, 255, 0.6)', border: '1px solid #bfdbfe', borderRadius: '12px' }}>
        <ShieldCheck size={24} className="text-primary flex-shrink-0" />
        <div className="text-xs text-blue-950">
          <strong className="block mb-2 text-sm font-bold">Encrypted Family Health Registry</strong>
          <span>Family medical data is stored securely under your Universal Health ID and used only for AI risk prediction & clinical diagnosis.</span>
        </div>
      </div>

      {familyMembers.length === 0 ? (
        <div className="glass-card text-center p-32">
          <Users size={48} className="text-secondary mb-12" />
          <h3>No Family Records Added</h3>
          <p className="text-secondary">Add family members to enable hereditary disease tracking.</p>
          <button className="btn btn-primary mt-16" onClick={() => setIsAddModalOpen(true)}>+ Add Family Member</button>
        </div>
      ) : (
        <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {familyMembers.map(m => (
            <div key={m.id} className="glass-card p-24 flex-col justify-between" style={{ borderTop: '4px solid var(--primary-color)' }}>
              <div>
                <div className="flex-between mb-16">
                  <div className="flex align-center gap-12">
                    <div className="p-12 rounded-full bg-primary-100 text-primary flex align-center justify-center" style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#dbeafe', color: '#2563eb' }}>
                      <Users size={22} />
                    </div>
                    <div>
                      <h3 className="m-0 text-base font-bold">{m.name}</h3>
                      <p className="text-xs text-secondary m-0">{m.relation} • Age: {m.age} yrs • Blood Group: <strong className="text-red-600">{m.bloodGroup}</strong></p>
                    </div>
                  </div>
                  <button className="btn-icon-small text-red" title="Remove Record" onClick={() => deleteFamilyMember(m.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="bg-slate-50 p-16 rounded-lg border" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <h4 className="m-0 mb-8 text-xs font-bold uppercase tracking-wider text-secondary">Documented Hereditary / Chronic Conditions</h4>
                  <div className="flex flex-wrap gap-8">
                    {m.conditions.map((c, i) => (
                      <span key={i} className="badge border bg-white font-medium" style={{ background: '#ffffff' }}>
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD FAMILY MEMBER MODAL */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add Family Member Medical Record">
        <form onSubmit={handleAddSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Full Name</label>
            <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="e.g. Rajesh Kumar" value={memberForm.name} onChange={e => setMemberForm({ ...memberForm, name: e.target.value })} required />
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Relationship</label>
              <select className="w-full p-12 border rounded bg-slate-50 outline-none" value={memberForm.relation} onChange={e => setMemberForm({ ...memberForm, relation: e.target.value })}>
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Grandfather">Grandfather</option>
                <option value="Grandmother">Grandmother</option>
                <option value="Brother">Brother</option>
                <option value="Sister">Sister</option>
                <option value="Child">Child</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Age & Blood Group</label>
              <div className="flex gap-8" style={{ display: 'flex', gap: '8px' }}>
                <input type="number" className="w-1/2 p-12 border rounded bg-slate-50 outline-none" placeholder="Age" value={memberForm.age} onChange={e => setMemberForm({ ...memberForm, age: e.target.value })} required />
                <select className="w-1/2 p-12 border rounded bg-slate-50 outline-none" value={memberForm.bloodGroup} onChange={e => setMemberForm({ ...memberForm, bloodGroup: e.target.value })}>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="A+">A+</option>
                  <option value="B+">B+</option>
                  <option value="AB+">AB+</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Known Hereditary Conditions (Comma separated)</label>
            <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="e.g. Type-2 Diabetes, Hypertension, Heart Disease" value={memberForm.conditionsStr} onChange={e => setMemberForm({ ...memberForm, conditionsStr: e.target.value })} />
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsAddModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Family Record</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PatientFamily;
