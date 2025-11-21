import React from 'react';
import { useApp } from '../context/AppContext';
import TemplateList from '../components/TemplateList';

export default function Treatments() {
    const { treatments, addTreatmentTemplate, updateTreatmentTemplate, deleteTreatmentTemplate } = useApp();

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#0f172a' }}>Treatments</h1>
            <TemplateList
                title="Treatments"
                items={treatments}
                onAdd={addTreatmentTemplate}
                onUpdate={updateTreatmentTemplate}
                onDelete={deleteTreatmentTemplate}
            />
        </div>
    );
}
