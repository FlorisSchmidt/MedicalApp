import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, CheckCircle, AlertCircle, Moon, Sun, Database, Upload, Download } from 'lucide-react';

export default function Settings() {
    const { gmailConfig, setGmailConfig, gmailToken, updateGmailToken, darkMode, toggleDarkMode, patients, treatments, diagnoses, restoreData } = useApp();
    const fileInputRef = useRef(null);

    const handleExport = () => {
        const data = {
            patients,
            treatments,
            diagnoses,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mediclinic_backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                if (data.patients && Array.isArray(data.patients)) {
                    restoreData(data);
                    alert('Database restored successfully!');
                } else {
                    alert('Invalid backup file format.');
                }
            } catch (err) {
                alert('Invalid JSON file');
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Settings</h1>

            <div style={{ display: 'grid', gap: '2rem' }}>
                {/* Appearance Section */}
                <div className="card">
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {darkMode ? <Moon size={20} /> : <Sun size={20} />} Appearance
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                            <div style={{ fontWeight: '500' }}>Dark Mode</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Switch between light and dark themes</div>
                        </div>
                        <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                            <input
                                type="checkbox"
                                checked={darkMode}
                                onChange={toggleDarkMode}
                                style={{ opacity: 0, width: 0, height: 0 }}
                            />
                            <span style={{
                                position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                                backgroundColor: darkMode ? '#0ea5e9' : '#ccc', transition: '.4s', borderRadius: '34px'
                            }}></span>
                            <span style={{
                                position: 'absolute', content: '""', height: '16px', width: '16px', left: '4px', bottom: '4px',
                                backgroundColor: 'white', transition: '.4s', borderRadius: '50%',
                                transform: darkMode ? 'translateX(26px)' : 'translateX(0)'
                            }}></span>
                        </label>
                    </div>
                </div>

                {/* Data Management Section */}
                <div className="card">
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Database size={20} /> Data Management
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                        Export your data to a JSON file for backup, or import data from a backup file.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn btn-primary" onClick={handleExport}>
                            <Download size={18} /> Export Database
                        </button>
                        <button className="btn btn-secondary" onClick={() => fileInputRef.current.click()}>
                            <Upload size={18} /> Import Database
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            accept=".json"
                            onChange={handleImport}
                        />
                    </div>
                </div>

                {/* Integrations Section */}
                <IntegrationsTab
                    config={gmailConfig}
                    setConfig={setGmailConfig}
                    token={gmailToken}
                    setToken={updateGmailToken}
                />
            </div>
        </div>
    );
}

function IntegrationsTab({ config, setConfig, token, setToken }) {
    const [clientId, setClientId] = useState(config.clientId || '');

    const handleSave = () => {
        setConfig({ ...config, clientId });
    };

    const handleConnect = () => {
        if (!clientId) return alert('Please enter a Client ID first');

        const oauth2Endpoint = 'https://accounts.google.com/o/oauth2/v2/auth';
        const form = document.createElement('form');
        form.setAttribute('method', 'GET');
        form.setAttribute('action', oauth2Endpoint);

        const params = {
            'client_id': clientId,
            'redirect_uri': window.location.origin + '/settings',
            'response_type': 'token',
            'scope': 'https://www.googleapis.com/auth/gmail.send',
            'include_granted_scopes': 'true',
            'state': 'pass-through value'
        };

        for (var p in params) {
            var input = document.createElement('input');
            input.setAttribute('type', 'hidden');
            input.setAttribute('name', p);
            input.setAttribute('value', params[p]);
            form.appendChild(input);
        }

        document.body.appendChild(form);
        form.submit();
    };

    // Handle OAuth redirect
    useEffect(() => {
        const hash = window.location.hash;
        if (hash && hash.includes('access_token')) {
            const params = new URLSearchParams(hash.substring(1));
            const accessToken = params.get('access_token');
            if (accessToken) {
                setToken(accessToken);
                // Clear hash
                window.history.replaceState(null, null, ' ');
            }
        }
    }, []);

    return (
        <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ width: '48px', height: '48px', backgroundColor: '#fca5a5', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#b91c1c' }}>
                    <Mail size={24} />
                </div>
                <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600', margin: 0 }}>Gmail Integration</h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Connect your account to send emails directly.</p>
                </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
                <label className="label">Google Client ID</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                        className="input"
                        value={clientId}
                        onChange={(e) => setClientId(e.target.value)}
                        placeholder="Enter your OAuth 2.0 Client ID"
                    />
                    <button className="btn btn-primary" onClick={handleSave}>Save</button>
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    You need to create a project in Google Cloud Console, enable Gmail API, and create an OAuth 2.0 Client ID for Web Application.
                    Add <code>{window.location.origin}</code> to "Authorized JavaScript origins" and <code>{window.location.origin}/settings</code> to "Authorized redirect URIs".
                </p>
            </div>

            <div style={{ padding: '1rem', backgroundColor: token ? 'rgba(21, 128, 61, 0.1)' : 'rgba(185, 28, 28, 0.1)', borderRadius: '0.5rem', border: token ? '1px solid #bbf7d0' : '1px solid #fecaca', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: token ? '#15803d' : '#b91c1c' }}>
                    {token ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    <span style={{ fontWeight: '500' }}>{token ? 'Connected to Gmail' : 'Not Connected'}</span>
                </div>
                {!token && (
                    <button className="btn btn-secondary" onClick={handleConnect}>
                        Connect Account
                    </button>
                )}
                {token && (
                    <button className="btn btn-secondary" onClick={() => setToken(null)} style={{ color: '#ef4444', borderColor: '#fee2e2' }}>
                        Disconnect
                    </button>
                )}
            </div>
        </div>
    );
}
