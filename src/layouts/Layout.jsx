import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { Users, Settings, Activity, Stethoscope, ClipboardList } from 'lucide-react';

export default function Layout() {
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname.startsWith(path) ? 'bg-slate-100 text-sky-600' : 'text-slate-600 hover:bg-slate-50';
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
            {/* Sidebar */}
            <aside style={{ width: '250px', backgroundColor: 'white', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '32px', height: '32px', backgroundColor: '#0ea5e9', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                        <Activity size={20} />
                    </div>
                    <span style={{ fontWeight: 'bold', fontSize: '1.125rem', color: '#0f172a' }}>MediClinic</span>
                </div>

                <nav style={{ flex: 1, padding: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <Link
                            to="/"
                            className={`btn ${location.pathname === '/' || location.pathname.startsWith('/patients') ? 'bg-slate-100 text-sky-600' : 'text-slate-600 hover:bg-slate-50'}`}
                            style={{ justifyContent: 'flex-start', width: '100%', border: 'none', textDecoration: 'none' }}
                        >
                            <Users size={20} />
                            Patients
                        </Link>
                        <Link
                            to="/treatments"
                            className={`btn ${location.pathname.startsWith('/treatments') ? 'bg-slate-100 text-sky-600' : 'text-slate-600 hover:bg-slate-50'}`}
                            style={{ justifyContent: 'flex-start', width: '100%', border: 'none', textDecoration: 'none' }}
                        >
                            <Stethoscope size={20} />
                            Treatments
                        </Link>
                        <Link
                            to="/diagnoses"
                            className={`btn ${location.pathname.startsWith('/diagnoses') ? 'bg-slate-100 text-sky-600' : 'text-slate-600 hover:bg-slate-50'}`}
                            style={{ justifyContent: 'flex-start', width: '100%', border: 'none', textDecoration: 'none' }}
                        >
                            <ClipboardList size={20} />
                            Diagnoses
                        </Link>
                        <Link
                            to="/settings"
                            className={`btn ${location.pathname.startsWith('/settings') ? 'bg-slate-100 text-sky-600' : 'text-slate-600 hover:bg-slate-50'}`}
                            style={{ justifyContent: 'flex-start', width: '100%', border: 'none', textDecoration: 'none' }}
                        >
                            <Settings size={20} />
                            Settings
                        </Link>
                    </div>
                </nav>

                <div style={{ padding: '1rem', borderTop: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#e2e8f0' }}></div>
                        <div>
                            <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>Dr. Smith</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Dermatologist</div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, overflow: 'auto' }}>
                <Outlet />
            </main>
        </div>
    );
}
