import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs, limit, query as fsQuery, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { generateHealthId, sanitizeProfileForFirestore } from '../services/authHelpers';
import {
  normalizeHealthDetailsRecord,
  validateHealthDetails,
} from '../services/healthDetailsHelpers';

const MediLinkContext = createContext();

export const useMediLink = () => useContext(MediLinkContext);

const EMPTY_PATIENT_PROFILE = {
  name: '',
  healthId: '',
  email: '',
  phone: '',
  dob: '',
  gender: '',
  bloodGroup: '',
  height: '',
  weight: '',
  allergies: [],
  conditions: [],
  photo: '/patient-avatar.png',
  address: ''
};

export const MediLinkProvider = ({ children }) => {
  // Toast Notification State
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  // Firebase Auth State
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Patient Profile State (hydrated from Firebase Auth + Firestore)
  const [patientProfile, setPatientProfile] = useState(EMPTY_PATIENT_PROFILE);

  // Patient Health Details State (loaded strictly from Firestore under auth user UID; never localStorage)
  const [healthDetails, setHealthDetails] = useState(null);
  const [healthDetailsLoading, setHealthDetailsLoading] = useState(true);
  const [healthDetailsError, setHealthDetailsError] = useState('');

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

  // Records State (loaded from Firestore per authenticated patient)
  const [records, setRecords] = useState([]);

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

  // Listen to Firebase Authentication state and load the authenticated user's profile & records
  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user || null);

      if (!user) {
        setPatientProfile(EMPTY_PATIENT_PROFILE);
        setHealthDetails(null);
        setHealthDetailsError('');
        setHealthDetailsLoading(false);
        setRecords([]);
        setAuthLoading(false);
        return;
      }

      setHealthDetailsLoading(true);
      setHealthDetailsError('');

      const fallbackProfile = {
        ...EMPTY_PATIENT_PROFILE,
        uid: user.uid,
        name: user.displayName || '',
        email: user.email || '',
        healthId: generateHealthId(user.uid),
      };
      setPatientProfile(fallbackProfile);

      if (db) {
        try {
          const snap = await getDoc(doc(db, 'patients', user.uid));
          if (snap.exists()) {
            const data = snap.data();
            const safeData = sanitizeProfileForFirestore(data);
            setPatientProfile({
              ...fallbackProfile,
              ...safeData,
              uid: user.uid,
              name: safeData.name || safeData.fullName || fallbackProfile.name,
              email: safeData.email || fallbackProfile.email,
              healthId: safeData.healthId || fallbackProfile.healthId,
              allergies: Array.isArray(safeData.allergies) ? safeData.allergies : [],
              conditions: Array.isArray(safeData.conditions) ? safeData.conditions : [],
              photo: safeData.photo || '/patient-avatar.png',
            });
            setHealthDetails(normalizeHealthDetailsRecord(data));
          } else {
            // Create initial profile document without any password fields
            await setDoc(
              doc(db, 'patients', user.uid),
              {
                uid: user.uid,
                name: fallbackProfile.name,
                fullName: fallbackProfile.name,
                email: fallbackProfile.email,
                healthId: fallbackProfile.healthId,
                role: 'patient',
                photo: '/patient-avatar.png',
                allergies: [],
                conditions: [],
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
            setHealthDetails(null);
          }
        } catch (err) {
          console.warn('[Auth] Could not load patient profile from Firestore:', err?.code || err?.message);
          setHealthDetails(null);
          setHealthDetailsError('Could not load your health details from the database.');
        } finally {
          setHealthDetailsLoading(false);
        }

        try {
          const recSnap = await getDocs(fsQuery(collection(db, 'patients', user.uid, 'records'), limit(30)));
          const loadedRecords = recSnap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
          setRecords(loadedRecords);
        } catch (err) {
          console.warn('[Records] Could not load patient records from Firestore:', err?.code || err?.message);
          setRecords([]);
        }
      } else {
        setHealthDetailsLoading(false);
      }

      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logoutUser = useCallback(async () => {
    try {
      if (auth) {
        await signOut(auth);
      }
      setAuthUser(null);
      setPatientProfile(EMPTY_PATIENT_PROFILE);
      setHealthDetails(null);
      setHealthDetailsError('');
      setHealthDetailsLoading(false);
      setRecords([]);
      showToast('Logged out successfully.', 'info');
    } catch (err) {
      console.error('[Auth] Logout failed:', err?.code || err?.message);
      showToast('Could not log out cleanly. Please try again.', 'danger');
    }
  }, [showToast]);

  // Actions & Mutators
  const updatePatientProfile = async (updated) => {
    const safeUpdate = sanitizeProfileForFirestore(updated);
    setPatientProfile((prev) => ({ ...prev, ...safeUpdate }));

    if (auth?.currentUser && db) {
      try {
        await setDoc(
          doc(db, 'patients', auth.currentUser.uid),
          {
            ...safeUpdate,
            ...(safeUpdate.name ? { fullName: safeUpdate.name } : {}),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        console.warn('[Profile] Failed to update Firestore profile:', err?.code || err?.message);
        showToast('Profile saved locally, but cloud sync failed.', 'warning');
        return;
      }
    }

    showToast('Patient profile updated successfully!', 'success');
  };

  const refreshHealthDetails = useCallback(async () => {
    const user = auth?.currentUser;
    if (!user || !db) {
      setHealthDetails(null);
      setHealthDetailsLoading(false);
      return null;
    }

    setHealthDetailsLoading(true);
    setHealthDetailsError('');
    try {
      const snap = await getDoc(doc(db, 'patients', user.uid));
      if (snap.exists()) {
        const data = snap.data();
        const normalized = normalizeHealthDetailsRecord(data);
        setHealthDetails(normalized);
        setPatientProfile((prev) => ({
          ...prev,
          ...(data.weight !== undefined ? { weight: data.weight } : {}),
          ...(data.height !== undefined ? { height: data.height } : {}),
          ...(data.systolicBP !== undefined ? { systolicBP: data.systolicBP } : {}),
          ...(data.diastolicBP !== undefined ? { diastolicBP: data.diastolicBP } : {}),
          ...(data.healthDetails !== undefined ? { healthDetails: data.healthDetails } : {}),
        }));
        return normalized;
      }
      setHealthDetails(null);
      return null;
    } catch (err) {
      console.warn('[HealthDetails] Failed to load from Firestore:', err?.code || err?.message);
      setHealthDetailsError('Could not load your health details from the database.');
      return null;
    } finally {
      setHealthDetailsLoading(false);
    }
  }, []);

  const savePatientHealthDetails = useCallback(async (rawValues, badInputs = {}) => {
    const user = auth?.currentUser;
    if (!user) {
      const err = new Error('You must be signed in to save your health details.');
      err.code = 'auth/unauthenticated';
      throw err;
    }
    if (!db) {
      const err = new Error('Database connection is unavailable. Please try again later.');
      err.code = 'firestore/unavailable';
      throw err;
    }

    const validation = validateHealthDetails(rawValues, badInputs);
    if (!validation.valid) {
      const err = new Error('Please fix the validation errors before saving.');
      err.validationErrors = validation.errors;
      throw err;
    }

    const { weight, height, systolicBP, diastolicBP } = validation.values;
    const isEditing = Boolean(healthDetails);
    const patientDocRef = doc(db, 'patients', user.uid);

    // Update the authenticated patient's single Firestore document to avoid duplicate records.
    await setDoc(
      patientDocRef,
      {
        healthDetails: {
          weight,
          height,
          systolicBP,
          diastolicBP,
          updatedAt: serverTimestamp(),
        },
        weight: `${weight} kg`,
        height: `${height} cm`,
        systolicBP,
        diastolicBP,
        healthDetailsUpdatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    // Re-read the persisted document so the dashboard reflects exact server-saved values & timestamp.
    const updatedSnap = await getDoc(patientDocRef);
    const savedData = updatedSnap.exists() ? updatedSnap.data() : null;
    const normalized =
      normalizeHealthDetailsRecord(savedData) || {
        weight,
        height,
        systolicBP,
        diastolicBP,
        updatedAt: new Date().toISOString(),
      };

    setHealthDetails(normalized);
    setHealthDetailsError('');
    setPatientProfile((prev) => ({
      ...prev,
      height: `${height} cm`,
      weight: `${weight} kg`,
      systolicBP,
      diastolicBP,
      healthDetails: savedData?.healthDetails || {
        weight,
        height,
        systolicBP,
        diastolicBP,
        updatedAt: normalized.updatedAt,
      },
    }));

    showToast(
      isEditing
        ? 'Health details updated successfully!'
        : 'Health details saved successfully!',
      'success'
    );
    return normalized;
  }, [healthDetails, showToast]);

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
      authUser,
      authLoading,
      logoutUser,
      toast,
      showToast,
      patientProfile,
      updatePatientProfile,
      healthDetails,
      healthDetailsLoading,
      healthDetailsError,
      refreshHealthDetails,
      savePatientHealthDetails,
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
