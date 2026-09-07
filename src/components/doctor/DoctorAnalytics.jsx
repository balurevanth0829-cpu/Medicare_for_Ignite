import React from 'react';
import { PieChart, LineChart, BarChart, Activity, Users, FileText, Download, Filter } from 'lucide-react';

const DoctorAnalytics = () => {
  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24">
        <h2 className="section-title m-0">Practice Analytics</h2>
        <div className="flex gap-8">
          <button className="btn btn-outline"><Filter size={16} className="mr-8"/> This Month</button>
          <button className="btn btn-primary"><Download size={16} className="mr-8"/> Export Report</button>
        </div>
      </div>

      <div className="grid-4 gap-16 mb-24">
        <div className="stat-card glass-card">
          <h3 className="stat-title">Total Patients</h3>
          <div className="stat-value text-primary">1,248</div>
          <p className="text-sm text-green-600 m-0">+12% vs last month</p>
        </div>
        <div className="stat-card glass-card">
          <h3 className="stat-title">Appointments</h3>
          <div className="stat-value text-indigo-600">342</div>
          <p className="text-sm text-green-600 m-0">+5% vs last month</p>
        </div>
        <div className="stat-card glass-card">
          <h3 className="stat-title">AI Summaries Gen</h3>
          <div className="stat-value text-purple-600">890</div>
          <p className="text-sm text-secondary m-0">70% time saved</p>
        </div>
        <div className="stat-card glass-card">
          <h3 className="stat-title">Revenue</h3>
          <div className="stat-value text-green-600">₹4.2L</div>
          <p className="text-sm text-green-600 m-0">+8% vs last month</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="glass-card flex-col">
          <h3 className="m-0 mb-24 flex align-center gap-8"><Activity className="text-primary"/> Patient Volume (Monthly)</h3>
          
          {/* Mock CSS Bar Chart */}
          <div className="flex-1 flex align-end gap-12 pt-40 border-b border-l px-16 pb-8" style={{ height: '300px' }}>
             {[40, 60, 45, 80, 50, 90, 75].map((h, i) => (
                <div key={i} className="flex-1 bg-primary-100 relative group rounded-t" style={{ height: `${h}%` }}>
                   <div className="absolute top-0 left-0 right-0 bg-primary rounded-t transition-all group-hover:opacity-80" style={{ height: '100%' }}></div>
                   <span className="absolute -bottom-24 left-1/2 text-xs text-secondary" style={{ transform: 'translateX(-50%)' }}>M{i+1}</span>
                   <span className="absolute -top-24 left-1/2 text-xs font-bold opacity-0 group-hover:opacity-100 transition-all" style={{ transform: 'translateX(-50%)' }}>{h * 10}</span>
                </div>
             ))}
          </div>
        </div>

        <div className="glass-card flex-col">
          <h3 className="m-0 mb-24 flex align-center gap-8"><PieChart className="text-primary"/> Disease Distribution</h3>
          
          <div className="flex-center flex-1">
             <div className="relative w-[200px] h-[200px] rounded-full border-8 border-slate-100" style={{
               background: 'conic-gradient(var(--primary-color) 0% 45%, var(--indigo) 45% 75%, var(--green) 75% 90%, var(--orange) 90% 100%)'
             }}>
                <div className="absolute inset-0 bg-white m-24 rounded-full flex-center flex-col shadow-inner">
                   <h2 className="m-0">42%</h2>
                   <p className="text-xs text-secondary m-0">Cardiology</p>
                </div>
             </div>
          </div>
          
          <div className="grid-2 gap-12 mt-24">
             <div className="flex align-center gap-8"><div className="w-[12px] h-[12px] bg-primary rounded"></div> <span>Cardiology (45%)</span></div>
             <div className="flex align-center gap-8"><div className="w-[12px] h-[12px] bg-indigo-500 rounded"></div> <span>Neurology (30%)</span></div>
             <div className="flex align-center gap-8"><div className="w-[12px] h-[12px] bg-green-500 rounded"></div> <span>General (15%)</span></div>
             <div className="flex align-center gap-8"><div className="w-[12px] h-[12px] bg-orange-500 rounded"></div> <span>Other (10%)</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorAnalytics;
