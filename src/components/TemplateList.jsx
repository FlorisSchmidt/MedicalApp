import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Save, X } from 'lucide-react';

export default function TemplateList({ title, items, onAdd, onUpdate, onDelete }) {
    const [isAdding, setIsAdding] = useState(false);
    const [newItemName, setNewItemName] = useState('');
    const [newItemText, setNewItemText] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [editText, setEditText] = useState('');

    const handleAdd = (e) => {
        e.preventDefault();
        if (!newItemName.trim()) return;
        onAdd({ name: newItemName, defaultText: newItemText });
        setNewItemName('');
        setNewItemText('');
        setIsAdding(false);
    };

    const startEdit = (item) => {
        setEditingId(item.id);
        setEditName(item.name);
        setEditText(item.defaultText || '');
    };

    const handleUpdate = () => {
        onUpdate(editingId, { name: editName, defaultText: editText });
        setEditingId(null);
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Manage {title}</h2>
                <button className="btn btn-primary" onClick={() => setIsAdding(true)}>
                    <Plus size={18} /> Add {title.slice(0, -1)}
                </button>
            </div>

            {isAdding && (
                <div className="card" style={{ marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>New {title.slice(0, -1)}</h3>
                    <form onSubmit={handleAdd}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label className="label">Name</label>
                            <input
                                className="input"
                                value={newItemName}
                                onChange={(e) => setNewItemName(e.target.value)}
                                placeholder="e.g., Botox, Acne Treatment"
                                autoFocus
                            />
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <label className="label">Default Text</label>
                            <textarea
                                className="input"
                                rows={4}
                                value={newItemText}
                                onChange={(e) => setNewItemText(e.target.value)}
                                placeholder="Enter the default description/notes..."
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>Cancel</button>
                            <button type="submit" className="btn btn-primary">Save Template</button>
                        </div>
                    </form>
                </div>
            )}

            <div style={{ display: 'grid', gap: '1rem' }}>
                {items.length === 0 && !isAdding && (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', backgroundColor: '#f1f5f9', borderRadius: '0.5rem' }}>
                        No templates found. Add one to get started.
                    </div>
                )}
                {items.map(item => (
                    <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {editingId === item.id ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label className="label">Name</label>
                                    <input className="input" value={editName} onChange={(e) => setEditName(e.target.value)} />
                                </div>
                                <div>
                                    <label className="label">Default Text</label>
                                    <textarea className="input" rows={4} value={editText} onChange={(e) => setEditText(e.target.value)} />
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                    <button className="btn btn-secondary" onClick={() => setEditingId(null)}><X size={16} /> Cancel</button>
                                    <button className="btn btn-primary" onClick={handleUpdate}><Save size={16} /> Save</button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', margin: 0 }}>{item.name}</h3>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button className="btn btn-secondary" style={{ padding: '0.25rem' }} onClick={() => startEdit(item)}>
                                            <Edit2 size={16} />
                                        </button>
                                        <button className="btn btn-secondary" style={{ padding: '0.25rem', color: '#ef4444', borderColor: '#fee2e2' }} onClick={() => onDelete(item.id)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div style={{ fontSize: '0.875rem', color: '#475569', whiteSpace: 'pre-wrap' }}>
                                    {item.defaultText || <span style={{ fontStyle: 'italic', color: '#94a3b8' }}>No default text configured.</span>}
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
