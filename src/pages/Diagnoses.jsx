import React from 'react';
import { useApp } from '../context/AppContext';
import TemplateList from '../components/TemplateList';

export default function Diagnoses() {
    const { diagnoses, addDiagnosisTemplate, updateDiagnosisTemplate, deleteDiagnosisTemplate } = useApp();

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#0f172a' }}>Diagnoses</h1>
            <TemplateList
                title="Diagnoses"
                items={diagnoses}
                onAdd={addDiagnosisTemplate}
                onUpdate={updateDiagnosisTemplate}
                onDelete={deleteDiagnosisTemplate}
            />
        </div>
    );
}
