import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Save, Plus, Calendar, FileText, Image as ImageIcon, X, Check, FileDown, MessageSquare, Mail, Eye, Camera } from 'lucide-react';
import html2pdf from 'html2pdf.js';

export default function PatientDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { patients } = useApp();
    const [patient, setPatient] = useState(null);

    useEffect(() => {
        const found = patients.find(p => p.id === id);
        setPatient(found || null);
    }, [id, patients]);

    if (!patient) {
        return (
            <div className="container" style={{ padding: '2rem', textAlign: 'center', marginTop: '4rem' }}>
                <h2 style={{ color: '#64748b', marginBottom: '1rem' }}>Patient not found</h2>
                <button className="btn btn-primary" onClick={() => navigate('/patients')}>
                    <ArrowLeft size={18} /> Back to Patients
                </button>
            </div>
        );
    }

    return <PatientDetailContent key={patient.id} patient={patient} />;
}

function PatientDetailContent({ patient }) {
    const navigate = useNavigate();
    const { updatePatient, treatments: treatmentTemplates, diagnoses: diagnosisTemplates, gmailToken } = useApp();

    const [activeTab, setActiveTab] = useState('clinical');
    const [isEditingInfo, setIsEditingInfo] = useState(false);

    // Form states for Info
    const [formData, setFormData] = useState(patient);

    // Sync formData with patient prop
    useEffect(() => {
        setFormData(patient);
    }, [patient]);

    // Modal states
    const [showTreatmentModal, setShowTreatmentModal] = useState(false);
    const [showDiagnosisModal, setShowDiagnosisModal] = useState(false);
    const [showConsultationModal, setShowConsultationModal] = useState(false);
    const [showPdfModal, setShowPdfModal] = useState(false);

    // PDF Selection states
    const [pdfSelection, setPdfSelection] = useState({
        treatments: [],
        diagnoses: [],
        consultations: []
    });
    const [pdfIntro, setPdfIntro] = useState('Dear Sir/Madam,\n\nThank you for your visit to our clinic. In this document you can find relevant information according to your consultation.');
    const [pdfOutro, setPdfOutro] = useState('Kind regards,\n\nMediClinic Team');
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [isSending, setIsSending] = useState(false);
    const [showCamera, setShowCamera] = useState(false);
    const [cameraStream, setCameraStream] = useState(null);
    const videoRef = useRef(null);

    // New Item states
    const [selectedTemplateId, setSelectedTemplateId] = useState('');
    const [newItemText, setNewItemText] = useState('');
    const [newItemDate, setNewItemDate] = useState(new Date().toISOString().split('T')[0]);

    const handleInfoSave = () => {
        updatePatient(patient.id, formData);
        setIsEditingInfo(false);
    };

    const handleAddTreatment = () => {
        const template = treatmentTemplates.find(t => t.id === selectedTemplateId);
        const newTreatment = {
            id: crypto.randomUUID(),
            name: template ? template.name : 'Custom Treatment',
            description: newItemText,
            date: newItemDate,
            createdAt: new Date().toISOString()
        };
        const updatedTreatments = [...(patient.treatments || []), newTreatment];
        updatePatient(patient.id, { treatments: updatedTreatments });
        setShowTreatmentModal(false);
        resetModal();
    };

    const handleAddDiagnosis = () => {
        const template = diagnosisTemplates.find(t => t.id === selectedTemplateId);
        const newDiagnosis = {
            id: crypto.randomUUID(),
            name: template ? template.name : 'Custom Diagnosis',
            description: newItemText,
            date: newItemDate,
            createdAt: new Date().toISOString()
        };
        const updatedDiagnoses = [...(patient.diagnoses || []), newDiagnosis];
        updatePatient(patient.id, { diagnoses: updatedDiagnoses });
        setShowDiagnosisModal(false);
        resetModal();
    };

    const handleAddConsultation = () => {
        const newConsultation = {
            id: crypto.randomUUID(),
            description: newItemText,
            date: newItemDate,
            createdAt: new Date().toISOString()
        };
        const updatedConsultations = [...(patient.consultations || []), newConsultation];
        updatePatient(patient.id, { consultations: updatedConsultations });
        setShowConsultationModal(false);
        resetModal();
    };

    const downloadPdf = () => {
        const element = document.createElement('div');
        element.innerHTML = generatePdfHtml();
        html2pdf().set({
            margin: 10,
            filename: `${patient.name.replace(/\s+/g, '_')}_Report.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        }).from(element).save();
    };

    const sendEmail = async () => {
        if (!gmailToken) return alert('Please connect Gmail in Settings first.');
        if (!patient.email) return alert('Patient has no email address.');

        setIsSending(true);
        try {
            const element = document.createElement('div');
            element.innerHTML = generatePdfHtml();

            const pdfBlob = await html2pdf().set({
                margin: 10,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            }).from(element).output('blob');

            // Convert blob to base64
            const reader = new FileReader();
            reader.readAsDataURL(pdfBlob);
            reader.onloadend = async () => {
                const base64data = reader.result.split(',')[1];

                const boundary = "foo_bar_baz";
                const message = [
                    `Content-Type: multipart/mixed; boundary="${boundary}"`,
                    "MIME-Version: 1.0",
                    `To: ${patient.email}`,
                    "Subject: Your Medical Clinic Report",
                    "",
                    `--${boundary}`,
                    "Content-Type: text/plain; charset=UTF-8",
                    "MIME-Version: 1.0",
                    "Content-Transfer-Encoding: 7bit",
                    "",
                    "Please find attached your medical report.",
                    "",
                    `--${boundary}`,
                    "Content-Type: application/pdf",
                    "MIME-Version: 1.0",
                    "Content-Transfer-Encoding: base64",
                    "Content-Disposition: attachment; filename=\"report.pdf\"",
                    "",
                    base64data,
                    "",
                    `--${boundary}--`
                ].join("\r\n");

                const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${gmailToken}`,
                        'Content-Type': 'message/rfc822'
                    },
                    body: message
                });

                if (response.ok) {
                    alert('Email sent successfully!');
                    setShowPdfModal(false);
                } else {
                    const error = await response.json();
                    alert('Failed to send email: ' + error.error.message);
                }
                setIsSending(false);
            };
        } catch (error) {
            console.error(error);
            alert('Error generating or sending PDF');
            setIsSending(false);
        }
    };

    const generatePdfHtml = () => {
        return `
      <div style="padding: 40px; font-family: Arial, sans-serif;">
        <div style="margin-bottom: 30px;">
          <h1 style="color: #0ea5e9; margin-bottom: 10px;">MediClinic Report</h1>
          <p><strong>Patient:</strong> ${patient.name}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div style="margin-bottom: 30px; white-space: pre-wrap;">${pdfIntro}</div>
        
        ${pdfSelection.consultations.length > 0 ? `
          <h2 style="border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; color: #0f172a;">Consultations</h2>
          ${pdfSelection.consultations.map(id => {
            const item = patient.consultations.find(c => c.id === id);
            return item ? `
              <div style="margin-bottom: 15px;">
                <p><strong>Date:</strong> ${item.date}</p>
                <p style="white-space: pre-wrap;">${item.description}</p>
              </div>
            ` : '';
        }).join('')}
        ` : ''}

        ${pdfSelection.diagnoses.length > 0 ? `
          <h2 style="border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; color: #0f172a;">Diagnoses</h2>
          ${pdfSelection.diagnoses.map(id => {
            const item = patient.diagnoses.find(d => d.id === id);
            return item ? `
              <div style="margin-bottom: 15px;">
                <h3 style="margin-bottom: 5px;">${item.name}</h3>
                <p style="color: #64748b; font-size: 0.9em;">${item.date}</p>
                <p style="white-space: pre-wrap;">${item.description}</p>
              </div>
            ` : '';
        }).join('')}
        ` : ''}

        ${pdfSelection.treatments.length > 0 ? `
          <h2 style="border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; color: #0f172a;">Treatments</h2>
          ${pdfSelection.treatments.map(id => {
            const item = patient.treatments.find(t => t.id === id);
            return item ? `
              <div style="margin-bottom: 15px;">
                <h3 style="margin-bottom: 5px;">${item.name}</h3>
                <p style="color: #64748b; font-size: 0.9em;">${item.date}</p>
                <p style="white-space: pre-wrap;">${item.description}</p>
              </div>
            ` : '';
        }).join('')}
        ` : ''}
        
        <div style="margin-top: 40px; white-space: pre-wrap;">${pdfOutro}</div>
      </div>
    `;
    };

    // Update preview when selection changes
    useEffect(() => {
        if (showPdfModal) {
            updatePreview();
        }
    }, [pdfSelection, pdfIntro, pdfOutro, showPdfModal]);

    const updatePreview = () => {
        const element = document.createElement('div');
        element.innerHTML = generatePdfHtml();
        const opt = {
            margin: 10,
            filename: 'preview.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(element).toPdf().get('pdf').then((pdf) => {
            const blob = pdf.output('blob');
            const url = URL.createObjectURL(blob);
            setPdfPreviewUrl(url);
        });
    };

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            setCameraStream(stream);
            setShowCamera(true);
        } catch (err) {
            console.error("Error accessing camera:", err);
            alert("Could not access camera. Please ensure you have granted permission.");
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
        setShowCamera(false);
    };

    const capturePhoto = () => {
        if (videoRef.current) {
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(videoRef.current, 0, 0);
            const dataUrl = canvas.toDataURL('image/jpeg');

            const newPhoto = {
                id: crypto.randomUUID(),
                url: dataUrl,
                date: new Date().toISOString(), // Use ISO string for consistency
                name: `Captured Photo ${new Date().toLocaleDateString()}` // Give a default name
            };

            updatePatient(patient.id, { photos: [...(patient.photos || []), newPhoto] });
            stopCamera();
        }
    };

    // Effect to attach stream to video element
    useEffect(() => {
        if (showCamera && videoRef.current && cameraStream) {
            videoRef.current.srcObject = cameraStream;
        }
    }, [showCamera, cameraStream]);

    const togglePdfSelection = (type, id) => {
        setPdfSelection(prev => {
            const list = prev[type];
            if (list.includes(id)) {
                return { ...prev, [type]: list.filter(item => item !== id) };
            } else {
                return { ...prev, [type]: [...list, id] };
            }
        });
    };

    const onTemplateSelect = (e, type) => {
        const templateId = e.target.value;
        setSelectedTemplateId(templateId);
        const templates = type === 'treatment' ? treatmentTemplates : diagnosisTemplates;
        const template = templates.find(t => t.id === templateId);
        if (template) {
            setNewItemText(template.defaultText || '');
        } else {
            setNewItemText('');
        }
    };

    const handlePhotoUpload = (e) => {
        const files = Array.from(e.target.files); // Handle multiple files
        if (files.length > 0) {
            files.forEach(file => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const newPhoto = {
                        id: crypto.randomUUID(),
                        url: reader.result,
                        date: new Date().toISOString(),
                        name: file.name
                    };
                    updatePatient(patient.id, { photos: [...(patient.photos || []), newPhoto] });
                };
                reader.readAsDataURL(file);
            });
        }
    };

    const resetModal = () => {
        setSelectedTemplateId('');
        setNewItemText('');
        setNewItemDate(new Date().toISOString().split('T')[0]);
    };

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <button onClick={() => navigate('/patients')} className="btn" style={{ color: '#64748b', paddingLeft: 0, marginBottom: '1rem' }}>
                <ArrowLeft size={18} /> Back to Patients
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
                {/* Left Column: Patient Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#e0f2fe', color: '#0369a1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                                {patient.name.charAt(0).toUpperCase()}
                            </div>
                            <button className="btn btn-secondary" style={{ padding: '0.25rem' }} onClick={() => setIsEditingInfo(!isEditingInfo)}>
                                {isEditingInfo ? <X size={16} /> : <FileText size={16} />}
                            </button>
                        </div>

                        {isEditingInfo ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label className="label">Name</label>
                                    <input className="input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="label">Status</label>
                                    <select className="input" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                        <option value="New">New</option>
                                        <option value="Planned">Planned</option>
                                        <option value="To be planned">To be planned</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="label">Age</label>
                                    <input className="input" type="number" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} />
                                </div>
                                <div>
                                    <label className="label">Gender</label>
                                    <select className="input" value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })}>
                                        <option value="">Select...</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="label">Email</label>
                                    <input className="input" type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                                <button className="btn btn-primary" onClick={handleInfoSave}>Save Changes</button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>{patient.name}</h2>
                                <span className="badge" style={{ alignSelf: 'flex-start', backgroundColor: '#f1f5f9', color: '#475569' }}>{patient.status}</span>
                                <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <div><strong>Age:</strong> {patient.age || '-'}</div>
                                    <div><strong>Gender:</strong> {patient.gender || '-'}</div>
                                    <div><strong>Email:</strong> {patient.email || '-'}</div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Tabs */}
                <div>
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid #e2e8f0' }}>
                        <button
                            onClick={() => setActiveTab('clinical')}
                            style={{
                                padding: '0.75rem 1.5rem',
                                borderBottom: activeTab === 'clinical' ? '2px solid #0ea5e9' : '2px solid transparent',
                                color: activeTab === 'clinical' ? '#0ea5e9' : '#64748b',
                                fontWeight: '500',
                                background: 'none',
                                border: 'none'
                            }}
                        >
                            Clinical Records
                        </button>
                        <button
                            onClick={() => setActiveTab('photos')}
                            style={{
                                padding: '0.75rem 1.5rem',
                                borderBottom: activeTab === 'photos' ? '2px solid #0ea5e9' : '2px solid transparent',
                                color: activeTab === 'photos' ? '#0ea5e9' : '#64748b',
                                fontWeight: '500',
                                background: 'none',
                                border: 'none'
                            }}
                        >
                            Photos
                        </button>
                        <button
                            onClick={() => setShowPdfModal(true)}
                            className="btn btn-secondary"
                            style={{ marginLeft: 'auto' }}
                        >
                            <FileDown size={18} /> Generate Report
                        </button>
                    </div>

                    {activeTab === 'clinical' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {/* Consultations Section */}
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Consultations</h3>
                                    <button className="btn btn-secondary" onClick={() => setShowConsultationModal(true)}><Plus size={16} /> Add Consultation</button>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {(patient.consultations || []).length === 0 && <div style={{ color: '#94a3b8', fontStyle: 'italic' }}>No consultations recorded.</div>}
                                    {(patient.consultations || []).map(c => (
                                        <div key={c.id} className="card" style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <MessageSquare size={16} /> Consultation
                                                </span>
                                                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{c.date}</span>
                                            </div>
                                            <p style={{ margin: 0, color: '#475569', whiteSpace: 'pre-wrap' }}>{c.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Diagnoses Section */}
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Diagnoses</h3>
                                    <button className="btn btn-secondary" onClick={() => setShowDiagnosisModal(true)}><Plus size={16} /> Add Diagnosis</button>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {(patient.diagnoses || []).length === 0 && <div style={{ color: '#94a3b8', fontStyle: 'italic' }}>No diagnoses recorded.</div>}
                                    {(patient.diagnoses || []).map(d => (
                                        <div key={d.id} className="card" style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span style={{ fontWeight: '600' }}>{d.name}</span>
                                                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{d.date}</span>
                                            </div>
                                            <p style={{ margin: 0, color: '#475569', whiteSpace: 'pre-wrap' }}>{d.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Treatments Section */}
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Treatments</h3>
                                    <button className="btn btn-primary" onClick={() => setShowTreatmentModal(true)}><Plus size={16} /> Add Treatment</button>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {(patient.treatments || []).length === 0 && <div style={{ color: '#94a3b8', fontStyle: 'italic' }}>No treatments recorded.</div>}
                                    {(patient.treatments || []).map(t => (
                                        <div key={t.id} className="card" style={{ padding: '1rem', borderLeft: '4px solid #0ea5e9' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span style={{ fontWeight: '600', color: '#0ea5e9' }}>{t.name}</span>
                                                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{t.date}</span>
                                            </div>
                                            <p style={{ margin: 0, color: '#475569', whiteSpace: 'pre-wrap' }}>{t.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'photos' && (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: '600', margin: 0 }}>Patient Photos</h2>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button className="btn btn-secondary" onClick={startCamera}>
                                        <Camera size={18} /> Take Photo
                                    </button>
                                    <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                                        <Plus size={18} /> Upload Photo
                                        <input type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handlePhotoUpload} />
                                    </label>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
                                {(patient.photos || []).map(photo => (
                                    <div key={photo.id} className="card" style={{ padding: '0.5rem' }}>
                                        <img src={photo.url} alt="Patient" style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '0.25rem' }} />
                                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>{new Date(photo.date).toLocaleDateString()}</div>
                                    </div>
                                ))}
                            </div>

                            {(patient.photos || []).length >= 2 && (
                                <div style={{ marginTop: '2rem', borderTop: '1px solid #e2e8f0', paddingTop: '2rem' }}>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Comparison</h3>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <div style={{ flex: 1 }}>
                                            <label className="label">Before</label>
                                            <select className="input" style={{ marginBottom: '0.5rem' }}>
                                                {(patient.photos || []).map(p => <option key={p.id}>{new Date(p.date).toLocaleDateString()}</option>)}
                                            </select>
                                            <div style={{ height: '300px', backgroundColor: '#f1f5f9', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <img src={(patient.photos || [])[0]?.url} style={{ maxWidth: '100%', maxHeight: '100%' }} />
                                            </div>
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <label className="label">After</label>
                                            <select className="input" style={{ marginBottom: '0.5rem' }}>
                                                {(patient.photos || []).map(p => <option key={p.id}>{new Date(p.date).toLocaleDateString()}</option>)}
                                            </select>
                                            <div style={{ height: '300px', backgroundColor: '#f1f5f9', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <img src={(patient.photos || [])[(patient.photos || []).length - 1]?.url} style={{ maxWidth: '100%', maxHeight: '100%' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Modals */}
            {(showTreatmentModal || showDiagnosisModal || showConsultationModal) && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '500px', maxWidth: '90%' }}>
                        <h3 style={{ marginTop: 0 }}>Add {showTreatmentModal ? 'Treatment' : showDiagnosisModal ? 'Diagnosis' : 'Consultation'}</h3>

                        {(showTreatmentModal || showDiagnosisModal) && (
                            <div style={{ marginBottom: '1rem' }}>
                                <label className="label">Template</label>
                                <select className="input" value={selectedTemplateId} onChange={(e) => onTemplateSelect(e, showTreatmentModal ? 'treatment' : 'diagnosis')}>
                                    <option value="">Select a template...</option>
                                    {(showTreatmentModal ? treatmentTemplates : diagnosisTemplates).map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div style={{ marginBottom: '1rem' }}>
                            <label className="label">Date</label>
                            <input type="date" className="input" value={newItemDate} onChange={e => setNewItemDate(e.target.value)} />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label className="label">Description / Notes</label>
                            <textarea className="input" rows={5} value={newItemText} onChange={e => setNewItemText(e.target.value)} />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button className="btn btn-secondary" onClick={() => { setShowTreatmentModal(false); setShowDiagnosisModal(false); setShowConsultationModal(false); resetModal(); }}>Cancel</button>
                            <button className="btn btn-primary" onClick={showTreatmentModal ? handleAddTreatment : showDiagnosisModal ? handleAddDiagnosis : handleAddConsultation}>Save</button>
                        </div>
                    </div>
                </div>
            )}

            {/* PDF Modal */}
            {showPdfModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '900px', maxWidth: '95%', height: '90vh', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0 }}>Generate PDF Report</h3>
                            <button className="btn btn-secondary" onClick={() => setShowPdfModal(false)}><X size={20} /></button>
                        </div>

                        <div style={{ display: 'flex', gap: '2rem', flex: 1, overflow: 'hidden' }}>
                            {/* Left: Settings */}
                            <div style={{ width: '350px', overflowY: 'auto', paddingRight: '1rem' }}>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label className="label">Intro Text</label>
                                    <textarea className="input" rows={3} value={pdfIntro} onChange={e => setPdfIntro(e.target.value)} />
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Include Content</h4>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {(patient.consultations || []).length > 0 && (
                                            <div>
                                                <div className="label" style={{ marginBottom: '0.5rem' }}>Consultations</div>
                                                {patient.consultations.map(c => (
                                                    <label key={c.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem', cursor: 'pointer' }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={pdfSelection.consultations.includes(c.id)}
                                                            onChange={() => togglePdfSelection('consultations', c.id)}
                                                        />
                                                        <span style={{ fontSize: '0.875rem' }}>{c.date} - {c.description.substring(0, 50)}...</span>
                                                    </label>
                                                ))}
                                            </div>
                                        )}

                                        {(patient.diagnoses || []).length > 0 && (
                                            <div>
                                                <div className="label" style={{ marginBottom: '0.5rem' }}>Diagnoses</div>
                                                {patient.diagnoses.map(d => (
                                                    <label key={d.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem', cursor: 'pointer' }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={pdfSelection.diagnoses.includes(d.id)}
                                                            onChange={() => togglePdfSelection('diagnoses', d.id)}
                                                        />
                                                        <span style={{ fontSize: '0.875rem' }}>{d.name} ({d.date})</span>
                                                    </label>
                                                ))}
                                            </div>
                                        )}

                                        {(patient.treatments || []).length > 0 && (
                                            <div>
                                                <div className="label" style={{ marginBottom: '0.5rem' }}>Treatments</div>
                                                {patient.treatments.map(t => (
                                                    <label key={t.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem', cursor: 'pointer' }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={pdfSelection.treatments.includes(t.id)}
                                                            onChange={() => togglePdfSelection('treatments', t.id)}
                                                        />
                                                        <span style={{ fontSize: '0.875rem' }}>{t.name} ({t.date})</span>
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label className="label">Outro Text</label>
                                    <textarea className="input" rows={3} value={pdfOutro} onChange={e => setPdfOutro(e.target.value)} />
                                </div>
                            </div>

                            {/* Right: Preview */}
                            <div style={{ flex: 1, backgroundColor: '#525659', borderRadius: '0.5rem', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ padding: '0.5rem', backgroundColor: '#323639', color: 'white', fontSize: '0.875rem', fontWeight: '500' }}>
                                    Preview
                                </div>
                                <div style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', padding: '1rem' }}>
                                    {pdfPreviewUrl ? (
                                        <iframe src={pdfPreviewUrl} style={{ width: '100%', height: '100%', border: 'none', backgroundColor: 'white' }} />
                                    ) : (
                                        <div style={{ color: 'white', alignSelf: 'center' }}>Generating preview...</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                            <button className="btn btn-secondary" onClick={() => setShowPdfModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={downloadPdf}><FileDown size={18} /> Download PDF</button>
                            <button className="btn btn-primary" style={{ backgroundColor: '#ea4335' }} onClick={sendEmail} disabled={isSending}>
                                <Mail size={18} /> {isSending ? 'Sending...' : 'Send via Gmail'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Camera Modal */}
            {showCamera && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
                    <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                        <video ref={videoRef} autoPlay playsInline style={{ borderRadius: '0.5rem', maxWidth: '100%', maxHeight: '70vh' }} />
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button className="btn btn-secondary" onClick={stopCamera}>Cancel</button>
                            <button className="btn btn-primary" onClick={capturePhoto}><Camera size={18} /> Capture</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
