import React, { createContext, useState, useContext } from 'react';

const MediLinkContext = createContext();

export const useMediLink = () => useContext(MediLinkContext);

export const MediLinkProvider = ({ children }) => {
  // Toast Notification State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Patient Profile State
  const [patientProfile, setPatientProfile] = useState({
    name: 'Vinay Kumar',
    healthId: 'ML-2026-7G5K9',
    email: 'vinay.kumar@example.com',
    phone: '+91 98765 43210',
    dob: '2005-08-14',
    gender: 'Male',
    bloodGroup: 'O+',
    height: '175 cm',
    weight: '70 kg',
    allergies: ['Penicillin', 'Dust'],
    photo: '/patient-avatar.png',
    address: 'Banjara Hills, Hyderabad, Telangana'
  });

  // Doctor Profile State
  const [doctorProfile, setDoctorProfile] = useState({
    name: 'Dr. Christian Barnard',
    specialty: 'Cardiologist',
    hospital: 'Apollo Hospital',
    regNumber: 'MED-9932-IND',
    email: 'dr.barnard@apollo.org',
    phone: '+91 99887 76655',
    availability: ['Mon 9AM-2PM', 'Wed 10AM-4PM', 'Fri 9AM-1PM'],
    photo: '/dr-barnard.png'
  });

  // Records State
  const [records, setRecords] = useState([
    {
      id: 'r1',
      title: 'MRI Brain',
      type: 'MRI',
      hospital: 'Apollo Hospital',
      doctor: 'Dr. Christian Barnard',
      date: '2026-06-12',
      status: 'Verified',
      fileType: 'pdf',
      aiSummary: 'The MRI scan shows no acute intracranial pathology. Ventricles and sulci are within normal limits for age.',
      timeline: ['Uploaded by Dr. Christian Barnard', 'AI Analysis Complete', 'Reviewed by Patient'],
      clinicalNotes: []
    },
    {
      id: 'r2',
      title: 'Blood Test (CBC)',
      type: 'Blood Reports',
      hospital: 'Yashoda Hospital',
      doctor: 'Dr. Priya',
      date: '2026-06-10',
      status: 'Verified',
      fileType: 'pdf',
      aiSummary: 'All blood parameters are within normal ranges. Hemoglobin is 14.5 g/dL. WBC count is normal.',
      timeline: ['Sample Collected', 'Lab Processed', 'Report Generated', 'AI Analysis Complete'],
      clinicalNotes: []
    }
  ]);

  // Medicines State
  const [medicines, setMedicines] = useState([
    {
      id: 'm1',
      name: 'Sumatriptan 50mg',
      dosage: '1 Pill',
      timing: 'After Food',
      frequency: '1-0-0 (Morning)',
      doctor: 'Dr. Christian Barnard',
      duration: '30 days',
      status: 'Active',
      timeOfDay: 'Morning'
    },
    {
      id: 'm2',
      name: 'Vitamin D3 60000 IU',
      dosage: '1 Pill',
      timing: 'After Food',
      frequency: 'Once a week',
      doctor: 'Dr. Priya',
      duration: '8 weeks',
      status: 'Active',
      timeOfDay: 'Night'
    }
  ]);

  // Appointments State
  const [appointments, setAppointments] = useState([
    {
      id: 'a1',
      patientName: 'Vinay Kumar',
      patientId: 'ML-2026-7G5K9',
      doctor: 'Dr. Christian Barnard',
      specialty: 'Cardiologist',
      hospital: 'Apollo Hospital',
      date: '2026-09-10',
      time: '10:30 AM',
      status: 'Upcoming',
      type: 'In-person',
      reason: 'Routine Heart Checkup & ECG Review'
    },
    {
      id: 'a2',
      patientName: 'Vinay Kumar',
      patientId: 'ML-2026-7G5K9',
      doctor: 'Dr. Priya',
      specialty: 'General Physician',
      hospital: 'Yashoda Hospital',
      date: '2026-05-15',
      time: '11:00 AM',
      status: 'Completed',
      type: 'Video Call',
      reason: 'Seasonal Fever Consultation'
    }
  ]);

  // Vaccines State
  const [vaccines, setVaccines] = useState([
    { id: 'v1', name: 'COVID-19 Booster (Covaxin)', date: '2025-01-15', dose: 'Booster Dose', hospital: 'Apollo Hospital', verifiedBy: 'Dr. Christian Barnard', status: 'Completed' },
    { id: 'v2', name: 'Hepatitis B', date: '2023-11-20', dose: 'Dose 3', hospital: 'Yashoda Hospital', verifiedBy: 'Dr. Priya', status: 'Completed' },
    { id: 'v3', name: 'Influenza Annual Vaccine', date: '2025-10-05', dose: 'Annual Dose', hospital: 'City Care Clinic', verifiedBy: 'Dr. Christian Barnard', status: 'Completed' }
  ]);

  // Recommended Vaccines
  const [recommendedVaccines] = useState([
    { id: 'rv1', name: 'Tetanus, Diphtheria, Pertussis (Tdap)', due: 'Overdue / Recommended', priority: 'High', description: 'Recommended booster shot every 10 years.' },
    { id: 'rv2', name: 'Human Papillomavirus (HPV)', due: 'Recommended for Age < 26', priority: 'Medium', description: 'Standard preventive immunization.' }
  ]);

  // Insurance State
  const [insurancePolicy, setInsurancePolicy] = useState({
    provider: 'Star Health Comprehensive Gold',
    policyNumber: 'SH-2026-8994-MED',
    sumInsured: '₹10,000,000',
    validTill: '2027-03-31',
    primaryHolder: 'Vinay Kumar',
    relationship: 'Self',
    cashlessStatus: 'Active & Verified',
    documents: [
      { name: 'Health_Insurance_Policy_Card.pdf', size: '1.2 MB', date: '2026-01-10' },
      { name: 'Claim_PreAuthorization_Form.pdf', size: '850 KB', date: '2026-04-02' }
    ]
  });

  const [insuranceClaims, setInsuranceClaims] = useState([
    { id: 'c1', claimNo: 'CLM-99210', hospital: 'Apollo Hospital', amount: '₹45,000', date: '2026-06-14', status: 'Approved', description: 'Brain MRI Scan & Diagnostic Workup' },
    { id: 'c2', claimNo: 'CLM-88341', hospital: 'Yashoda Hospital', amount: '₹8,500', date: '2026-05-16', status: 'Processing', description: 'OPD Consultation & Pathology Labs' }
  ]);

  // Emergency Mode & Emergency Contacts State
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [emergencyContacts, setEmergencyContacts] = useState([
    { id: 'ec1', name: 'Rajesh Kumar', relation: 'Father', phone: '+91 99887 11223', isPrimary: true },
    { id: 'ec2', name: 'Sunita Kumar', relation: 'Mother', phone: '+91 99887 44556', isPrimary: false },
    { id: 'ec3', name: 'Dr. Christian Barnard', relation: 'Primary Cardiologist', phone: '+91 99887 76655', isPrimary: false }
  ]);

  // Family Members Medical History
  const [familyMembers, setFamilyMembers] = useState([
    { id: 'f1', name: 'Rajesh Kumar', relation: 'Father', age: 48, conditions: ['Hypertension', 'Type-2 Diabetes'], bloodGroup: 'O+' },
    { id: 'f2', name: 'Sunita Kumar', relation: 'Mother', age: 45, conditions: ['Thyroid Disorders'], bloodGroup: 'B+' },
    { id: 'f3', name: 'Rameshwar Kumar', relation: 'Grandfather', age: 74, conditions: ['Coronary Artery Disease'], bloodGroup: 'O+' }
  ]);

  // Notifications State
  const [notifications, setNotifications] = useState([
    { id: 'n1', title: 'Medicine Reminder', message: 'Take Sumatriptan 50mg', time: '10 mins ago', read: false, type: 'medicine' },
    { id: 'n2', title: 'New Report Uploaded', message: 'Blood Test (CBC) is ready', time: '2 days ago', read: true, type: 'report' },
    { id: 'n3', title: 'Upcoming Appointment', message: 'Consultation with Dr. Christian Barnard on Sep 10', time: '1 day ago', read: false, type: 'appointment' }
  ]);

  // Actions & Mutators
  const updatePatientProfile = (updated) => {
    setPatientProfile(prev => ({ ...prev, ...updated }));
    showToast('Patient profile updated successfully!', 'success');
  };

  const updateDoctorProfile = (updated) => {
    setDoctorProfile(prev => ({ ...prev, ...updated }));
    showToast('Doctor profile updated successfully!', 'success');
  };

  const addRecord = (record) => {
    setRecords(prev => [{ ...record, id: `r${Date.now()}` }, ...prev]);
    showToast(`Medical record "${record.title}" added successfully!`, 'success');
  };

  const updateRecordStatus = (id, status) => {
    setRecords(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    showToast(`Record status updated to ${status}.`, 'info');
  };

  const addClinicalNote = (recordId, noteText) => {
    const newNote = { id: `cn_${Date.now()}`, text: noteText, author: doctorProfile.name, date: new Date().toLocaleDateString() };
    setRecords(prev => prev.map(r => r.id === recordId ? { ...r, clinicalNotes: [...(r.clinicalNotes || []), newNote] } : r));
    showToast('Clinical note added to patient record.', 'success');
  };

  const addMedicine = (medicine) => {
    setMedicines(prev => [{ ...medicine, id: `m${Date.now()}` }, ...prev]);
    showToast(`Prescription for ${medicine.name} saved!`, 'success');
  };

  const bookAppointment = (appointment) => {
    const newApp = { ...appointment, id: `a${Date.now()}`, status: 'Upcoming' };
    setAppointments(prev => [newApp, ...prev]);
    showToast(`Appointment booked with ${appointment.doctor} for ${appointment.date}!`, 'success');
  };

  const rescheduleAppointment = (id, newDate, newTime) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, date: newDate, time: newTime, status: 'Upcoming' } : a));
    showToast('Appointment rescheduled successfully!', 'info');
  };

  const cancelAppointment = (id) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Cancelled' } : a));
    showToast('Appointment cancelled.', 'warning');
  };

  const updateAppointmentStatus = (id, status) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    showToast(`Appointment marked as ${status}.`, 'info');
  };

  const addVaccine = (vaccine) => {
    const newV = { ...vaccine, id: `v${Date.now()}`, status: 'Completed' };
    setVaccines(prev => [newV, ...prev]);
    showToast(`Vaccination record "${vaccine.name}" added!`, 'success');
  };

  const updateInsurancePolicy = (updated) => {
    setInsurancePolicy(prev => ({ ...prev, ...updated }));
    showToast('Insurance policy details updated successfully!', 'success');
  };

  const addInsuranceClaim = (claim) => {
    const newClaim = { ...claim, id: `c${Date.now()}`, claimNo: `CLM-${Math.floor(10000 + Math.random() * 90000)}`, status: 'Submitted' };
    setInsuranceClaims(prev => [newClaim, ...prev]);
    showToast('Insurance claim submitted successfully!', 'success');
  };

  const uploadInsuranceDoc = (fileObj) => {
    setInsurancePolicy(prev => ({
      ...prev,
      documents: [...prev.documents, { name: fileObj.name, size: `${(fileObj.size / 1024).toFixed(0)} KB`, date: new Date().toLocaleDateString() }]
    }));
    showToast(`Document "${fileObj.name}" uploaded to insurance vault!`, 'success');
  };

  const triggerEmergencySOS = () => {
    setEmergencyActive(true);
    showToast('🚨 EMERGENCY SOS ACTIVATED! Emergency contacts & nearest trauma centers notified.', 'danger');
  };

  const exitEmergencySOS = () => {
    setEmergencyActive(false);
    showToast('Emergency mode deactivated.', 'info');
  };

  const addEmergencyContact = (contact) => {
    setEmergencyContacts(prev => [{ ...contact, id: `ec${Date.now()}` }, ...prev]);
    showToast(`Emergency contact "${contact.name}" added.`, 'success');
  };

  const deleteEmergencyContact = (id) => {
    setEmergencyContacts(prev => prev.filter(c => c.id !== id));
    showToast('Emergency contact removed.', 'warning');
  };

  const addFamilyMember = (member) => {
    setFamilyMembers(prev => [{ ...member, id: `f${Date.now()}` }, ...prev]);
    showToast(`Family member "${member.name}" added to history.`, 'success');
  };

  const deleteFamilyMember = (id) => {
    setFamilyMembers(prev => prev.filter(f => f.id !== id));
    showToast('Family member record removed.', 'warning');
  };

  const markNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    showToast('Notification deleted.', 'info');
  };

  return (
    <MediLinkContext.Provider value={{
      toast,
      showToast,
      patientProfile,
      updatePatientProfile,
      doctorProfile,
      updateDoctorProfile,
      records,
      setRecords,
      addRecord,
      updateRecordStatus,
      addClinicalNote,
      medicines,
      setMedicines,
      addMedicine,
      appointments,
      setAppointments,
      bookAppointment,
      rescheduleAppointment,
      cancelAppointment,
      updateAppointmentStatus,
      vaccines,
      recommendedVaccines,
      addVaccine,
      insurancePolicy,
      insuranceClaims,
      updateInsurancePolicy,
      addInsuranceClaim,
      uploadInsuranceDoc,
      emergencyActive,
      triggerEmergencySOS,
      exitEmergencySOS,
      emergencyContacts,
      addEmergencyContact,
      deleteEmergencyContact,
      familyMembers,
      addFamilyMember,
      deleteFamilyMember,
      notifications,
      markNotificationRead,
      deleteNotification
    }}>
      {children}
    </MediLinkContext.Provider>
  );
};
