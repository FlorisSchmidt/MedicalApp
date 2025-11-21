import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './layouts/Layout';
import { AppProvider } from './context/AppContext';
import PatientList from './pages/PatientList';
import PatientDetail from './pages/PatientDetail';
import Settings from './pages/Settings';
import Treatments from './pages/Treatments';
import Diagnoses from './pages/Diagnoses';

function App() {
    return (
        <AppProvider>
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Navigate to="/patients" replace />} />
                    <Route path="patients" element={<PatientList />} />
                    <Route path="patients/:id" element={<PatientDetail />} />
                    <Route path="treatments" element={<Treatments />} />
                    <Route path="diagnoses" element={<Diagnoses />} />
                    <Route path="settings" element={<Settings />} />
                </Route>
            </Routes>
        </AppProvider>
    );
}

export default App;
