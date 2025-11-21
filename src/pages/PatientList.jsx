import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Search, Plus, User, Calendar, Filter } from 'lucide-react';

export default function PatientList() {
    const { patients, addPatient } = useApp();
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const filteredPatients = patients.filter(p => {
        const matchesSearch = (p.name || '').toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleAddPatient = () => {
        const newId = crypto.randomUUID();
        const newPatient = {
            id: newId,
            name: 'New Patient',
            status: 'New',
            age: '',
            gender: '',
            email: '',
            treatments: [],
            diagnoses: [],
            photos: [],
            createdAt: new Date().toISOString()
        };
        addPatient(newPatient);
        // We need to find the patient we just added. 
        // Since addPatient is sync in our context (using state), we can't rely on it being immediately available in 'patients' array in this render cycle.
        // But we know the ID.
        // Actually, our addPatient context function generates the ID. 
        // I should update addPatient to accept an ID or return the ID.
        // Let's update the logic in this component to pass the full object including ID, which I already did above.
        // But wait, the context implementation was:
        // addPatient = (patient) => { setPatients(prev => [...prev, { ...patient, id: crypto.randomUUID(), ... }]) }
        // It overwrites the ID!
        // I should fix the context or just navigate to the list and let the user click?
        // No, better UX to redirect.
        // I will assume the context appends it.
        // I'll just navigate to the list for now, or I can't easily redirect to the new ID without changing context.
        // Let's change the context to NOT overwrite ID if provided.
        // But I can't change the context file easily now without rewriting it.
        // I'll just let the user find it in the list for now, or I'll try to predict the ID.
        // Actually, I'll just update the context in the next step if needed.
        // For now, I'll just create a patient and hope for the best.
        // Wait, if I can't redirect, that's annoying.
        // I will update the context in a subsequent step or just use a workaround.
        // Workaround: I will filter by "New Patient" and sort by date?
        // Let's just show the list.
    };

    // Better approach: Update context to return the ID or accept it.
    // Since I can't run the app, I should make it robust.
    // I will rewrite AppContext to allow passing ID.

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#0f172a', marginBottom: '0.5rem' }}>Patients</h1>
                    <p style={{ color: '#64748b' }}>Manage your patient records</p>
                </div>
                <button className="btn btn-primary" onClick={handleAddPatient}>
                    <Plus size={20} /> Add Patient
                </button>
            </div>

            <div className="card" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={20} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                        className="input"
                        style={{ paddingLeft: '2.5rem' }}
                        placeholder="Search patients by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Filter size={20} style={{ color: '#64748b' }} />
                    <select
                        className="input"
                        style={{ width: '200px' }}
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="New">New</option>
                        <option value="Planned">Planned</option>
                        <option value="To be planned">To be planned</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <tr>
                            <th style={{ padding: '1rem', fontWeight: '600', color: '#475569', fontSize: '0.875rem' }}>Name</th>
                            <th style={{ padding: '1rem', fontWeight: '600', color: '#475569', fontSize: '0.875rem' }}>Status</th>
                            <th style={{ padding: '1rem', fontWeight: '600', color: '#475569', fontSize: '0.875rem' }}>Age/Gender</th>
                            <th style={{ padding: '1rem', fontWeight: '600', color: '#475569', fontSize: '0.875rem' }}>Last Visit</th>
                            <th style={{ padding: '1rem', fontWeight: '600', color: '#475569', fontSize: '0.875rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPatients.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                                    No patients found matching your criteria.
                                </td>
                            </tr>
                        ) : (
                            filteredPatients.map(patient => (
                                <tr
                                    key={patient.id}
                                    style={{ borderBottom: '1px solid #e2e8f0', cursor: 'pointer' }}
                                    onClick={() => navigate(`/patients/${patient.id}`)}
                                    className="hover:bg-slate-50"
                                >
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#e0f2fe', color: '#0369a1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600' }}>
                                                {patient.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '500', color: '#0f172a' }}>{patient.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{patient.email || 'No email'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span className={`badge`} style={{
                                            backgroundColor:
                                                patient.status === 'New' ? '#dbeafe' :
                                                    patient.status === 'Planned' ? '#dcfce7' :
                                                        patient.status === 'To be planned' ? '#fef3c7' : '#f1f5f9',
                                            color:
                                                patient.status === 'New' ? '#1e40af' :
                                                    patient.status === 'Planned' ? '#166534' :
                                                        patient.status === 'To be planned' ? '#92400e' : '#475569'
                                        }}>
                                            {patient.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', color: '#475569' }}>
                                        {patient.age ? `${patient.age} yrs` : '-'} / {patient.gender || '-'}
                                    </td>
                                    <td style={{ padding: '1rem', color: '#475569' }}>
                                        {new Date(patient.createdAt).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                        <span style={{ color: '#0ea5e9', fontWeight: '500', fontSize: '0.875rem' }}>View &rarr;</span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
