import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import AuthContext from '../context/AuthContext';
import api from '../services/api';

const emptyRow = { medicine: '', dosage: '', frequency: '', duration: '', notes: '' };
const defaultAdvice = ['Take medicines as prescribed', 'Keep hydrated', 'Monitor temperature', 'Follow up if symptoms continue'];
const todayForInput = () => new Date().toISOString().slice(0, 10);
const formatMessageTime = (value) => value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
const printableDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB').replace(/\//g, ' / ');
};
const apiOrigin = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');
const canDeleteDocument = (document, user) => document.uploadedBy === user?.role && (!document.uploadedById || document.uploadedById === user?.id);
const documentUrl = (document) => {
  if (!document?.filepath) return '#';
  if (document.filepath.includes('/doctors/') || document.filepath.includes('/patients/') || document.filepath.includes('/general/')) return apiOrigin + document.filepath;
  const folder = document.uploadedBy ? document.uploadedBy + 's' : 'general';
  return apiOrigin + document.filepath.replace('/uploads/', '/uploads/' + folder + '/');
};

const readImage = (file) => new Promise((resolve) => {
  if (!file) return resolve('');
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.readAsDataURL(file);
});

export default function CaseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [caseData, setCaseData] = useState(null);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [chatError, setChatError] = useState('');
  const [prescriptionMessage, setPrescriptionMessage] = useState('');
  const [savedPrescriptions, setSavedPrescriptions] = useState([]);
  const [activePrescriptionId, setActivePrescriptionId] = useState(null);
  const [published, setPublished] = useState(false);
  const [showSignature, setShowSignature] = useState(true);
  const [showStamp, setShowStamp] = useState(true);
  const [rows, setRows] = useState([{ ...emptyRow }]);
  const [letterpad, setLetterpad] = useState({});
  const [patientInfo, setPatientInfo] = useState({});
  const [notesText, setNotesText] = useState('');
  const [advice, setAdvice] = useState(defaultAdvice);
  const [nextVisit, setNextVisit] = useState('');
  const chatEndRef = useRef(null);

  const load = useCallback(() => api.get(`/cases/${id}`).then(res => setCaseData(res.data)), [id]);
  const loadMessages = useCallback(() => api.get(`/cases/${id}/messages`).then(res => setMessages(res.data)), [id]);
  const loadSavedPrescriptions = useCallback(() => api.get(`/cases/${id}/prescriptions`).then(res => setSavedPrescriptions(res.data)), [id]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadMessages().catch(() => setChatError('Unable to load messages.')); }, [loadMessages]);
  useEffect(() => { loadSavedPrescriptions().catch(() => setSavedPrescriptions([])); }, [loadSavedPrescriptions]);
  useEffect(() => { chatEndRef.current?.scrollIntoView(); }, [messages]);

  useEffect(() => {
    if (!caseData) return;
    const saved = JSON.parse(localStorage.getItem(`prescription-draft-${id}`) || '{}');
    const doctor = caseData.Doctor || {};
    const patient = caseData.Patient || {};
    const appointment = caseData.Appointment || {};
    const doctorLetterpad = doctor.letterpadDefault || {};
    setLetterpad({
      clinicName: doctorLetterpad.clinicName || 'Little Care',
      clinicSubtitle: doctorLetterpad.clinicSubtitle || "Children's Clinic",
      tagline: doctorLetterpad.tagline || 'Specialized Care for Your Little Ones',
      doctorName: doctorLetterpad.doctorName || doctor.name || user?.name || 'Doctor Name',
      qualification: doctorLetterpad.qualification || doctor.specialization || 'MD (Pediatrics)',
      designation: doctorLetterpad.designation || 'Consultant Pediatrician',
      regNo: doctorLetterpad.regNo || 'DMC/12345',
      phone: doctorLetterpad.phone || doctor.mobile || '',
      email: doctorLetterpad.email || doctor.email || '',
      address: doctorLetterpad.address || '123, Health Street, City Center, New Delhi - 110001',
      footerText: doctorLetterpad.footerText || "Thank you for trusting us with your child's health.",
      logoImage: doctor.letterpadLogoImage || '',
      signatureImage: doctor.letterpadSignatureImage || '',
      stampImage: doctor.letterpadStampImage || '',
      ...saved.letterpad
    });
    setPatientInfo({
      name: patient.name || '',
      ageGender: '',
      weight: '',
      allergies: 'No Known Allergies',
      date: todayForInput(),
      visitId: `DM-${String(id).padStart(5, '0')}`,
      chiefComplaint: caseData.diagnosis || appointment.description || '',
      ...saved.patientInfo
    });
    setRows(saved.rows?.length ? saved.rows : (caseData.Prescriptions?.length ? caseData.Prescriptions.map(p => ({ medicine: p.medicine || '', dosage: p.dosage || '', frequency: p.frequency || '', duration: p.duration || '', notes: p.notes || '' })) : [{ ...emptyRow }]));
    setNotesText(saved.notesText ?? (caseData.diagnosis ? `- ${caseData.diagnosis}` : ''));
    setAdvice(saved.advice?.length ? saved.advice : defaultAdvice);
    setNextVisit(saved.nextVisit || '');
    setPublished(saved.published || false);
    setShowSignature(saved.showSignature !== false);
    setShowStamp(saved.showStamp !== false);
  }, [caseData, id, user?.name]);

  useEffect(() => {
    if (!caseData) return;
    localStorage.setItem(`prescription-draft-${id}`, JSON.stringify({ letterpad, patientInfo, rows, notesText, advice, nextVisit, published, showSignature, showStamp }));
  }, [advice, caseData, id, letterpad, nextVisit, notesText, patientInfo, published, rows, showSignature, showStamp]);

  const updateLetterpad = (key, value) => setLetterpad(current => ({ ...current, [key]: value }));
  const updatePatient = (key, value) => setPatientInfo(current => ({ ...current, [key]: value }));
  const updateRow = (index, key, value) => setRows(current => current.map((row, i) => i === index ? { ...row, [key]: value } : row));
  const updateAdvice = (index, value) => setAdvice(current => current.map((item, i) => i === index ? value : item));
  const addRow = () => setRows(current => [...current, { ...emptyRow }]);
  const removeRow = (index) => setRows(current => current.length === 1 ? current : current.filter((_, i) => i !== index));
  const addAdvice = () => setAdvice(current => [...current, '']);
  const removeAdvice = (index) => setAdvice(current => current.length === 1 ? current : current.filter((_, i) => i !== index));
  const handleImageUpload = async (key, file) => updateLetterpad(key, await readImage(file));

  const makePrescriptionPayload = () => ({
    caseId: id,
    prescriptionGroupId: activePrescriptionId,
    medicines: rows.filter(row => row.medicine.trim()),
    patientInfo,
    letterpad,
    notesText,
    advice,
    nextVisit: nextVisit || null,
    published,
    showSignature,
    showStamp,
    prescriptionDate: patientInfo.date || todayForInput(),
    title: rows.find(row => row.medicine.trim())?.medicine || 'Prescription'
  });

  const savePrescription = async () => {
    const payload = makePrescriptionPayload();
    if (!payload.medicines.length) return setPrescriptionMessage('Add at least one medicine.');
    setPrescriptionMessage('Saving prescription...');
    try {
      const res = activePrescriptionId
        ? await api.put(`/cases/${id}/prescriptions/${activePrescriptionId}`, payload)
        : await api.post('/cases/prescriptions', payload);
      setActivePrescriptionId(res.data.id);
      setPrescriptionMessage(activePrescriptionId ? 'Prescription updated.' : 'Prescription saved to this case.');
      await loadSavedPrescriptions();
      load();
    } catch (error) {
      setPrescriptionMessage(error.response?.data?.message || 'Prescription save failed. Please try again.');
    }
  };

  const openPrescription = (prescription) => {
    const pad = { ...(prescription.letterpad || {}) };
    pad.logoImage = prescription.logoImage || pad.logoImage || '';
    pad.signatureImage = prescription.signatureImage || pad.signatureImage || '';
    pad.stampImage = prescription.stampImage || pad.stampImage || '';
    setActivePrescriptionId(prescription.id);
    setRows(prescription.medicines?.length ? prescription.medicines : [{ ...emptyRow }]);
    setLetterpad(pad);
    setPatientInfo(prescription.patientInfo || {});
    setNotesText(prescription.notesText || '');
    setAdvice(prescription.advice?.length ? prescription.advice : defaultAdvice);
    setNextVisit(prescription.nextVisit || '');
    setPublished(!!prescription.published);
    setShowSignature(prescription.showSignature !== false);
    setShowStamp(prescription.showStamp !== false);
    setPrescriptionMessage(`Opened ${prescription.id} for editing.`);
  };

  const newPrescription = () => {
    setActivePrescriptionId(null);
    setRows([{ ...emptyRow }]);
    setNotesText('');
    setAdvice(defaultAdvice);
    setNextVisit('');
    setPublished(false);
    setShowSignature(true);
    setShowStamp(true);
    setPrescriptionMessage('New prescription draft started.');
  };

  const printPrescription = (prescription) => {
    openPrescription(prescription);
    setTimeout(() => window.print(), 100);
  };

  const deletePrescription = async (prescription) => {
    if (!window.confirm(`Delete prescription ${prescription.id}?`)) return;
    await api.delete(`/cases/${id}/prescriptions/${prescription.id}`);
    if (activePrescriptionId === prescription.id) setActivePrescriptionId(null);
    await loadSavedPrescriptions();
    load();
  };

  const togglePublishPrescription = async (prescription) => {
    await api.put(`/cases/${id}/prescriptions/${prescription.id}/publish`, { published: !prescription.published });
    await loadSavedPrescriptions();
  };

  const deleteCase = async () => {
    if (!window.confirm(`Delete case #${id}? This will remove prescriptions, documents, chat, and feedback.`)) return;
    await api.delete(`/cases/${id}`);
    navigate(user?.role === 'doctor' ? '/doctor-dashboard' : '/patient-dashboard');
  };

  const uploadDocument = async (e) => { const file = e.target.files[0]; if (!file) return; const data = new FormData(); data.append('caseId', id); data.append('document', file); await api.post('/cases/documents', data); load(); };
  const deleteDocument = async (document) => {
    if (!window.confirm('Delete ' + document.filename + '?')) return;
    await api.delete('/cases/documents/' + document.id);
    load();
  };
  const submitFeedback = async (e) => { e.preventDefault(); await api.post('/cases/feedback', { ...feedback, caseId: id }); setFeedback({ rating: 5, comment: '' }); load(); };
  const completeCase = async () => { await api.put(`/cases/${id}/status`, { status: 'completed' }); load(); };
  const refreshMessages = async () => { setChatError(''); try { await loadMessages(); } catch (error) { setChatError(error.response?.data?.message || 'Unable to load messages.'); } };
  const sendMessage = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    setChatError('');
    try {
      const res = await api.post(`/cases/${id}/messages`, { message: text });
      setMessages(current => [...current, res.data]);
      setMessage('');
    } catch (error) {
      setChatError(error.response?.data?.message || 'Message not sent.');
    }
  };
  const downloadPrescription = () => window.print();

  if (!caseData) return <div className="page"><Header /><main className="container"><div className="panel card-body">Loading case...</div></main></div>;

  const isDoctor = user?.role === 'doctor';
  const callPerson = isDoctor ? caseData.Patient : caseData.Doctor;
  const callNumber = callPerson?.mobile;

  return <div className="page"><Header /><main className="container case-page"><div className="section-title no-print"><div><h2>Case #{caseData.id}</h2><p className="muted">Dr. {caseData.Doctor?.name} and {caseData.Patient?.name} � {caseData.status}</p></div><div className="form-actions">{isDoctor && <button className="btn-primary" onClick={downloadPrescription}>Download prescription PDF</button>}{isDoctor && <button className="btn-danger" type="button" onClick={deleteCase}>Delete Case</button>}</div></div><div className="grid grid-2 no-print"><section className="panel card-body"><h3>Case timeline</h3><p><strong>Appointment:</strong> {caseData.Appointment?.date} � {caseData.Appointment?.timeSlot}</p><p className="muted">{caseData.diagnosis || 'No diagnosis added yet.'}</p><div className="pill-row"><span className="pill amber">{caseData.status}</span><span className="pill green">{caseData.Appointment?.paymentStatus}</span></div>{isDoctor && <button className="btn-primary" onClick={completeCase}>Mark Completed</button>}</section><section className="panel card-body"><div className="chat-header"><div><h3>Virtual clinic chat</h3><p className="muted">Chat with {callPerson?.name || 'the other person'} for this case.</p></div><div className="form-actions"><button className="btn-outline" type="button" onClick={refreshMessages}>Refresh</button>{callNumber ? <a className="btn-secondary" href={`tel:${callNumber}`}>Call {callNumber}</a> : <button className="btn-outline" type="button" disabled>No number</button>}</div></div>{chatError && <p className="error">{chatError}</p>}<div className="chat-box">{messages.length === 0 && <div className="chat-empty">No messages yet. Start the conversation here.</div>}{messages.map((m,i)=><div key={m.id || i} className={`message ${m.senderRole === user?.role ? 'mine' : ''}`}><div className="message-meta"><strong>{m.senderName || (m.senderRole === 'doctor' ? 'Doctor' : 'Patient')}</strong><span>{formatMessageTime(m.createdAt)}</span></div><div>{m.message}</div></div>)}<div ref={chatEndRef} /></div><form className="chat-form" onSubmit={sendMessage}><input className="input-primary" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write a message" /><button className="btn-primary">Send</button></form></section></div>

  <section className={`direct-prescription-section ${!isDoctor ? 'patient-print-only' : ''}`}>{isDoctor && <div className="prescription-toolbar no-print"><div><h2>Prescription designer</h2><p className="muted">Edit directly on the letterpad. Upload sign, stamp, logo, add rows, then download.</p></div><div className="form-actions"><button className="btn-outline" type="button" onClick={newPrescription}>New</button><label className="btn-outline upload-btn">Logo<input type="file" accept="image/*" onChange={e=>handleImageUpload('logoImage', e.target.files[0])} /></label><label className="btn-outline upload-btn">Sign<input type="file" accept="image/*" onChange={e=>handleImageUpload('signatureImage', e.target.files[0])} /></label><label className="btn-outline upload-btn">Stamp<input type="file" accept="image/*" onChange={e=>handleImageUpload('stampImage', e.target.files[0])} /></label><button className="btn-secondary" type="button" onClick={addRow}>Add medicine</button><button className="btn-secondary" type="button" onClick={addAdvice}>Add advice</button><label className="pill toggle-pill"><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)} /> Publish</label><label className="pill toggle-pill"><input type="checkbox" checked={showSignature} onChange={e=>setShowSignature(e.target.checked)} /> Sign</label><label className="pill toggle-pill"><input type="checkbox" checked={showStamp} onChange={e=>setShowStamp(e.target.checked)} /> Stamp</label><button className="btn-primary" type="button" onClick={savePrescription}>{activePrescriptionId ? 'Update' : 'Save'}</button><button className="btn-outline" type="button" onClick={downloadPrescription}>PDF</button></div>{prescriptionMessage && <p className="success">{prescriptionMessage}</p>}</div>}<EditablePrescription letterpad={letterpad} patientInfo={patientInfo} rows={rows} notesText={notesText} advice={advice} nextVisit={nextVisit} showSignature={showSignature} showStamp={showStamp} updateLetterpad={updateLetterpad} updatePatient={updatePatient} updateRow={updateRow} updateAdvice={updateAdvice} removeRow={removeRow} removeAdvice={removeAdvice} setNotesText={setNotesText} setNextVisit={setNextVisit} /></section>

  <div className="grid grid-2 no-print"><section className="panel card-body"><h3>Saved prescriptions</h3>{savedPrescriptions.length ? <div className="saved-prescription-list">{savedPrescriptions.map(rx=><div className="appointment-item saved-rx-card" key={rx.id}><div className="saved-rx-head"><div><strong>{rx.id}</strong><p className="muted">{printableDate(rx.prescriptionDate)} � {rx.medicines?.length || 0} medicines � {rx.published ? 'Published' : 'Draft'}</p></div><span className={`pill ${rx.published ? 'green' : 'amber'}`}>{rx.published ? 'patient can see' : 'hidden'}</span></div><p>{rx.title}</p>{rx.notesText && <p className="muted saved-rx-notes">{rx.notesText}</p>}<div className="form-actions">{isDoctor && <button className="btn-secondary" type="button" onClick={()=>openPrescription(rx)}>Open/Edit</button>}<button className="btn-outline" type="button" onClick={()=>printPrescription(rx)}>{isDoctor ? 'Print' : 'Download PDF'}</button>{isDoctor && <button className="btn-outline" type="button" onClick={()=>togglePublishPrescription(rx)}>{rx.published ? 'Unpublish' : 'Publish'}</button>}{isDoctor && <button className="btn-danger" type="button" onClick={()=>deletePrescription(rx)}>Delete</button>}</div></div>)}</div> : <p className="muted">No saved prescriptions yet.</p>}</section><section className="panel card-body"><h3>Shared documents</h3><input type="file" onChange={uploadDocument} /><div className="grid" style={{marginTop:12}}>{caseData.Documents?.map(d=><div className="appointment-item" key={d.id}><strong>{d.filename}</strong><p className="muted">Uploaded by {d.uploadedBy}</p><div className="form-actions"><a className="btn-secondary" href={documentUrl(d)} target="_blank" rel="noreferrer">View</a>{canDeleteDocument(d, user) && <button className="btn-danger" type="button" onClick={()=>deleteDocument(d)}>Delete</button>}</div></div>)}</div>{caseData.status === 'completed' && user?.role === 'patient' && <form onSubmit={submitFeedback} style={{marginTop:18}}><h3>Feedback</h3><div className="field"><label>Rating</label><input type="number" min="1" max="5" value={feedback.rating} onChange={e=>setFeedback({...feedback,rating:e.target.value})} /></div><div className="field"><label>Comment</label><textarea value={feedback.comment} onChange={e=>setFeedback({...feedback,comment:e.target.value})} /></div><button className="btn-secondary">Submit Feedback</button></form>}</section></div></main></div>;
}

function EditableText({ as = 'input', className = '', value = '', onChange, placeholder = '' }) {
  const common = { className: `rx-edit ${className}`, value, onChange: e => onChange(e.target.value), placeholder };
  return as === 'textarea' ? <textarea {...common} /> : <input {...common} />;
}

function EditablePrescription({ letterpad, patientInfo, rows, notesText, advice, nextVisit, showSignature, showStamp, updateLetterpad, updatePatient, updateRow, updateAdvice, removeRow, removeAdvice, setNotesText, setNextVisit }) {
  return <article className="letterpad-preview printable-prescription direct-edit-prescription"><header className="rx-header"><div className="clinic-brand-block"><div className="clinic-logo">{letterpad.logoImage ? <img src={letterpad.logoImage} alt="Clinic" /> : <span>+</span>}</div><div className="clinic-edit-group"><EditableText className="clinic-name-edit" value={letterpad.clinicName || ''} onChange={v=>updateLetterpad('clinicName', v)} /><EditableText className="clinic-subtitle-edit" value={letterpad.clinicSubtitle || ''} onChange={v=>updateLetterpad('clinicSubtitle', v)} /><EditableText className="tagline-edit" value={letterpad.tagline || ''} onChange={v=>updateLetterpad('tagline', v)} /></div></div><div className="doctor-block"><div><div className="doctor-name-line"><span>Dr.</span><EditableText className="doctor-name-edit" value={letterpad.doctorName || ''} onChange={v=>updateLetterpad('doctorName', v)} /></div><EditableText value={letterpad.qualification || ''} onChange={v=>updateLetterpad('qualification', v)} /><EditableText value={letterpad.designation || ''} onChange={v=>updateLetterpad('designation', v)} /><div className="inline-rx-edit"><span>Reg. No.</span><EditableText value={letterpad.regNo || ''} onChange={v=>updateLetterpad('regNo', v)} /></div><EditableText value={letterpad.phone || ''} onChange={v=>updateLetterpad('phone', v)} /><EditableText value={letterpad.email || ''} onChange={v=>updateLetterpad('email', v)} /><EditableText as="textarea" className="address-edit" value={letterpad.address || ''} onChange={v=>updateLetterpad('address', v)} /></div><div className="medical-mark">Rx</div></div></header><section className="patient-card"><EditablePatientRow label="Patient Name" value={patientInfo.name} onChange={v=>updatePatient('name', v)} /><EditablePatientRow label="Date" type="date" value={patientInfo.date} onChange={v=>updatePatient('date', v)} displayValue={printableDate(patientInfo.date)} /><EditablePatientRow label="Age / Gender" value={patientInfo.ageGender} onChange={v=>updatePatient('ageGender', v)} /><EditablePatientRow label="Visit ID" value={patientInfo.visitId} onChange={v=>updatePatient('visitId', v)} /><EditablePatientRow label="Weight" value={patientInfo.weight} onChange={v=>updatePatient('weight', v)} /><EditablePatientRow label="Chief Complaint" value={patientInfo.chiefComplaint} onChange={v=>updatePatient('chiefComplaint', v)} textarea /><EditablePatientRow label="Allergies" value={patientInfo.allergies} onChange={v=>updatePatient('allergies', v)} /></section><h2 className="rx-title"><span>Rx</span> Prescription</h2><table className="rx-table editable-rx-table"><thead><tr><th>S. No.</th><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th className="no-print row-action-head"></th></tr></thead><tbody>{rows.map((row,index)=><tr key={index}><td>{index + 1}.</td><td><EditableText value={row.medicine} onChange={v=>updateRow(index,'medicine',v)} placeholder="Medicine" /><EditableText className="medicine-note-edit" value={row.notes} onChange={v=>updateRow(index,'notes',v)} placeholder="e.g., Crocin Drops" /></td><td><EditableText value={row.dosage} onChange={v=>updateRow(index,'dosage',v)} /></td><td><EditableText as="textarea" value={row.frequency} onChange={v=>updateRow(index,'frequency',v)} /></td><td><EditableText value={row.duration} onChange={v=>updateRow(index,'duration',v)} /></td><td className="no-print row-action-cell"><button className="btn-outline" type="button" onClick={()=>removeRow(index)}>Remove</button></td></tr>)}</tbody></table><section className="rx-notes"><h3>Notes</h3><EditableText as="textarea" className="notes-direct-edit" value={notesText} onChange={setNotesText} placeholder="One note per line" /></section><section className="rx-advice"><h3>General Advice</h3><div>{advice.map((item,index)=><p key={index}><span>{['+', '~', '^', '*'][index % 4]}</span><EditableText value={item} onChange={v=>updateAdvice(index,v)} /> <button className="btn-outline no-print mini-remove" type="button" onClick={()=>removeAdvice(index)}>Remove</button></p>)}</div></section><footer className="rx-footer"><div className="next-visit"><strong>Next Visit</strong><input className="rx-edit next-date-edit" type="date" value={nextVisit || ''} onChange={e=>setNextVisit(e.target.value)} /><p className="print-only">{printableDate(nextVisit) || 'As advised'}</p></div><div className="sign-area">{showSignature && letterpad.signatureImage && <img className="signature-img" src={letterpad.signatureImage} alt="Signature" />}<div className="signature-line" /><strong>Dr. {letterpad.doctorName}</strong><p>{letterpad.qualification}</p><p>Reg. No. {letterpad.regNo}</p></div>{showStamp && (letterpad.stampImage ? <img className="stamp-img" src={letterpad.stampImage} alt="Stamp" /> : <div className="stamp-placeholder">Clinic Stamp</div>)}</footer><div className="rx-thanks"><EditableText value={letterpad.footerText || ''} onChange={v=>updateLetterpad('footerText', v)} /></div></article>;
}

function EditablePatientRow({ label, value = '', onChange, textarea = false, type = 'text', displayValue }) {
  return <div><strong>{label}</strong><span>:</span>{type === 'date' ? <><input className="rx-edit date-direct-edit" type="date" value={value || ''} onChange={e=>onChange(e.target.value)} /><p className="print-only">{displayValue}</p></> : <EditableText as={textarea ? 'textarea' : 'input'} value={value || ''} onChange={onChange} />}</div>;
}
















