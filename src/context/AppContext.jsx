import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const AppContext = createContext();

export function AppProvider({ children }) {
    const [patients, setPatients] = useLocalStorage('patients', []);
    const [treatments, setTreatments] = useLocalStorage('treatments', []); // Templates
    const [diagnoses, setDiagnoses] = useLocalStorage('diagnoses', []); // Templates
    const [gmailConfig, setGmailConfig] = useLocalStorage('gmailConfig', { clientId: '' });
    const [gmailToken, setGmailToken] = useState(null);
    const [storedToken, setStoredToken] = useLocalStorage('gmailToken', null);
    const [darkMode, setDarkMode] = useLocalStorage('darkMode', false);

    useEffect(() => {
        if (storedToken) {
            setGmailToken(storedToken);
        }
    }, [storedToken]);

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    const updateGmailToken = (token) => {
        setGmailToken(token);
        setStoredToken(token);
    };

    const toggleDarkMode = () => {
        setDarkMode(prev => !prev);
    };

    const restoreData = (data) => {
        if (data.patients) setPatients(data.patients);
        if (data.treatments) setTreatments(data.treatments);
        if (data.diagnoses) setDiagnoses(data.diagnoses);
    };

    const addPatient = (patient) => {
        const newPatient = {
            id: patient.id || crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            ...patient
        };
        setPatients((prev) => [...prev, newPatient]);
    };

    const updatePatient = (id, updates) => {
        setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    };

    const deletePatient = (id) => {
        setPatients((prev) => prev.filter((p) => p.id !== id));
    };

    const addTreatmentTemplate = (template) => {
        setTreatments((prev) => [...prev, { ...template, id: crypto.randomUUID() }]);
    };

    const updateTreatmentTemplate = (id, updates) => {
        setTreatments((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    };

    const deleteTreatmentTemplate = (id) => {
        setTreatments((prev) => prev.filter((t) => t.id !== id));
    };

    const addDiagnosisTemplate = (template) => {
        setDiagnoses((prev) => [...prev, { ...template, id: crypto.randomUUID() }]);
    };

    const updateDiagnosisTemplate = (id, updates) => {
        setDiagnoses((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
    };

    const deleteDiagnosisTemplate = (id) => {
        setDiagnoses((prev) => prev.filter((d) => d.id !== id));
    };

    return (
        <AppContext.Provider
            value={{
                patients,
                addPatient,
                updatePatient,
                deletePatient,
                treatments,
                addTreatmentTemplate,
                updateTreatmentTemplate,
                deleteTreatmentTemplate,
                diagnoses,
                addDiagnosisTemplate,
                updateDiagnosisTemplate,
                deleteDiagnosisTemplate,
                gmailConfig,
                setGmailConfig,
                gmailToken,
                updateGmailToken,
                darkMode,
                toggleDarkMode,
                restoreData
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    return useContext(AppContext);
}
