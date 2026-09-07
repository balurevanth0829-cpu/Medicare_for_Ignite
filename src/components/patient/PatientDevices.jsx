import React from 'react';
import { Watch, Heart, Moon, Activity, RefreshCw } from 'lucide-react';

const PatientDevices = () => {
  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24">
        <h2 className="section-title m-0">Connected Devices</h2>
        <button className="btn btn-primary">Connect New Device</button>
      </div>

      <div className="grid-2">
        <div className="glass-card border-l-4 border-primary">
          <div className="flex-between mb-20">
            <div className="flex align-center gap-12">
              <div className="p-12 rounded bg-slate-100 text-slate-800"><Watch size={24}/></div>
              <div>
                <h3 className="m-0 text-lg">Apple Watch Series 9</h3>
                <p className="text-sm text-green-600 m-0 flex align-center gap-4"><Activity size={12}/> Connected & Syncing</p>
              </div>
            </div>
            <button className="btn-icon-small"><RefreshCw size={16}/></button>
          </div>

          <div className="grid-2 gap-12">
            <div className="bg-red-50 p-16 rounded border border-red-100 text-center">
              <Heart className="text-red-500 mx-auto mb-8 animate-pulse"/>
              <h2 className="m-0 text-red-600 text-3xl">72<span className="text-sm font-normal"> bpm</span></h2>
              <p className="text-xs text-red-800 m-0">Avg Heart Rate</p>
            </div>
            <div className="bg-indigo-50 p-16 rounded border border-indigo-100 text-center">
              <Moon className="text-indigo-500 mx-auto mb-8"/>
              <h2 className="m-0 text-indigo-600 text-3xl">7<span className="text-sm font-normal">h </span>20<span className="text-sm font-normal">m</span></h2>
              <p className="text-xs text-indigo-800 m-0">Sleep Last Night</p>
            </div>
          </div>
          
          <button className="btn btn-outline w-full mt-20 text-red hover-bg-red">Disconnect Device</button>
        </div>

        <div className="glass-card opacity-60">
          <div className="flex-between mb-20">
            <div className="flex align-center gap-12">
              <div className="p-12 rounded bg-slate-100 text-slate-800"><Activity size={24}/></div>
              <div>
                <h3 className="m-0 text-lg">Omron BP Monitor</h3>
                <p className="text-sm text-secondary m-0">Last synced 5 days ago</p>
              </div>
            </div>
          </div>
          <button className="btn btn-outline w-full">Reconnect</button>
        </div>
      </div>
    </div>
  );
};

export default PatientDevices;
