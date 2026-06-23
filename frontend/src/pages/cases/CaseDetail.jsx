import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { Card, EmptyState, StatusBadge, PriorityBadge, Avatar, Modal } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { caseApi, documentApi } from '../../services/index.js';
import { formatDate, formatDateTime, formatBytes } from '../../utils/format.js';
import { DOCUMENT_CATEGORIES } from '../../utils/constants.js';
import CaseForm from './CaseForm.jsx';
import AssignModal from './AssignModal.jsx';

const TABS = ['Overview', 'Timeline', 'Documents', 'Hearings', 'Notes'];

export default function CaseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const isClient = role === 'client';
  const canManage = role === 'admin' || role === 'staff';

  const { data: c, loading, error, refetch } = useFetch(() => caseApi.get(id), [id]);
  const [tab, setTab] = useState('Overview');
  const [showEdit, setShowEdit] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [noteText, setNoteText] = useState('');

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error || !c) return <EmptyState icon="⚠️" title="Case not found" subtitle={error} />;

  const visibleTabs = isClient ? TABS.filter((t) => t !== 'Notes') : TABS;

  const handleDelete = async () => {
    if (!window.confirm(`Delete case ${c.caseNumber}? This cannot be undone.`)) return;
    try {
      await caseApi.remove(c._id);
      toast.success('Case deleted');
      navigate('/app/cases');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const addNote = async () => {
    if (!noteText.trim()) return;
    try {
      await caseApi.addNote(c._id, noteText.trim());
      setNoteText('');
      toast.success('Note added');
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const backLink = isClient ? '/portal' : '/app/cases';

  return (
    <>
      <Link to={backLink} className="mb-4 inline-flex items-center gap-1 text-sm text-navy-700 hover:text-gold-600">← Back</Link>

      <PageHeader
        title={c.title}
        subtitle={`${c.caseNumber} · ${c.caseType}`}
        action={
          canManage && (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setShowEdit(true)} className="btn-outline btn-sm">Edit</button>
              {role === 'admin' && <button onClick={() => setShowAssign(true)} className="btn-navy btn-sm">Assign</button>}
              {role === 'admin' && <button onClick={handleDelete} className="btn-sm btn bg-red-50 text-red-600 hover:bg-red-100">Delete</button>}
            </div>
          )
        }
      />

      {/* Summary band */}
      <Card className="mb-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Info label="Status"><StatusBadge status={c.status} /></Info>
          <Info label="Priority"><PriorityBadge priority={c.priority} /></Info>
          <Info label="Stage" value={c.stage} />
          <Info label="Client" value={c.client?.name} />
          <Info label="Court" value={c.court} />
          <Info label="Court Type" value={c.courtType} />
          <Info label="Judge" value={c.judge} />
          <Info label="CNR Number" value={c.cnrNumber} />
          <Info label="Act & Section" value={c.actAndSection} />
          <Info label="Filing Date" value={formatDate(c.filingDate)} />
          <Info label="Next Hearing" value={formatDate(c.nextHearingDate)} />
          <Info label="Opposing Party" value={c.opposingParty} />
          <Info label="Opposing Advocate" value={c.opposingAdvocate} />
        </div>

        {c.leadLawyer && (
          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-navy-50 pt-5">
            <div className="flex items-center gap-3">
              <Avatar name={c.leadLawyer.name} src={c.leadLawyer.photo} />
              <div>
                <p className="text-xs text-navy-700/60">Lead Lawyer</p>
                <p className="text-sm font-medium text-navy-900">{c.leadLawyer.name}</p>
              </div>
            </div>
            {c.supportingLawyers?.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-navy-700/60">Supporting:</span>
                {c.supportingLawyers.map((s) => (
                  <span key={s._id} className="badge bg-navy-50 text-navy-700">{s.name}</span>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Tabs */}
      <div className="mb-5 flex gap-1 border-b border-navy-100">
        {visibleTabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`relative px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t ? 'text-gold-600' : 'text-navy-700/70 hover:text-navy-900'
            }`}
          >
            {t}
            {tab === t && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-gold-500" />}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <Card>
          <h3 className="font-serif text-lg font-semibold text-navy-900">Description</h3>
          <p className="mt-2 whitespace-pre-line text-sm text-navy-700/80">{c.description || 'No description provided.'}</p>
        </Card>
      )}

      {tab === 'Timeline' && (
        <Card>
          {c.timeline?.length ? (
            <ol className="relative space-y-6 border-l-2 border-navy-100 pl-6">
              {[...c.timeline].reverse().map((t) => (
                <li key={t._id} className="relative">
                  <span className="absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-gold-500 bg-white" />
                  <p className="text-sm font-medium text-navy-900">{t.title}</p>
                  {t.description && <p className="text-sm text-navy-700/70">{t.description}</p>}
                  <p className="mt-0.5 text-xs text-navy-700/50">
                    {formatDateTime(t.at)} {t.by?.name ? `· ${t.by.name}` : ''}
                  </p>
                </li>
              ))}
            </ol>
          ) : <EmptyState icon="🕒" title="No timeline entries yet" />}
        </Card>
      )}

      {tab === 'Documents' && (
        <DocumentsTab caseDoc={c} canManage={canManage} isClient={isClient} onUpload={() => setShowUpload(true)} refetch={refetch} />
      )}

      {tab === 'Hearings' && (
        <Card>
          {c.hearings?.length ? (
            <ul className="divide-y divide-navy-50">
              {c.hearings.map((h) => (
                <li key={h._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-navy-900">{formatDate(h.date)} · {h.time}</p>
                    <p className="text-xs text-navy-700/60">{h.purpose || 'Hearing'} · {h.court || c.court}</p>
                    {h.notes && !isClient && <p className="mt-1 text-xs text-navy-700/80">📝 {h.notes}</p>}
                  </div>
                  <span className="badge bg-navy-50 text-navy-700">{h.outcome}</span>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon="📅" title="No hearings scheduled" />}
        </Card>
      )}

      {tab === 'Notes' && !isClient && (
        <Card>
          {canManage && (
            <div className="mb-5 flex gap-2">
              <input className="input" placeholder="Add an internal note..." value={noteText} onChange={(e) => setNoteText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNote()} />
              <button onClick={addNote} className="btn-gold">Add</button>
            </div>
          )}
          {c.notes?.length ? (
            <ul className="space-y-3">
              {[...c.notes].reverse().map((n) => (
                <li key={n._id} className="rounded-lg bg-navy-50/60 p-4">
                  <p className="text-sm text-navy-900">{n.text}</p>
                  <p className="mt-1 text-xs text-navy-700/50">{formatDateTime(n.at)} {n.by?.name ? `· ${n.by.name}` : ''}</p>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon="📝" title="No internal notes" />}
        </Card>
      )}

      {/* Modals */}
      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit Case" maxWidth="max-w-2xl">
        <CaseForm caseData={c} onSuccess={() => { setShowEdit(false); refetch(); }} onCancel={() => setShowEdit(false)} />
      </Modal>
      <AssignModal open={showAssign} onClose={() => setShowAssign(false)} caseDoc={c} onSuccess={() => { setShowAssign(false); refetch(); }} />
      <UploadModal open={showUpload} onClose={() => setShowUpload(false)} caseId={c._id} onSuccess={() => { setShowUpload(false); refetch(); }} />
    </>
  );
}

function Info({ label, value, children }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-navy-700/50">{label}</p>
      <div className="mt-1 text-sm font-medium text-navy-900">{children || value || '—'}</div>
    </div>
  );
}

function DocumentsTab({ caseDoc, canManage, isClient, onUpload, refetch }) {
  const docs = caseDoc.documents || [];
  const remove = async (docId) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await documentApi.remove(docId);
      toast.success('Document deleted');
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };
  return (
    <Card>
      {canManage && (
        <div className="mb-4 flex justify-end">
          <button onClick={onUpload} className="btn-gold btn-sm">+ Upload Document</button>
        </div>
      )}
      {docs.length ? (
        <ul className="divide-y divide-navy-50">
          {docs
            .filter((d) => !isClient || d.visibleToClient)
            .map((d) => (
              <li key={d._id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📄</span>
                  <div>
                    <p className="text-sm font-medium text-navy-900">{d.title}</p>
                    <p className="text-xs text-navy-700/60">
                      {d.category} · {formatBytes(d.size)} · {formatDate(d.createdAt)}
                      {!isClient && (d.visibleToClient ? ' · 👁 Client-visible' : ' · 🔒 Internal')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <a href={documentApi.downloadUrl(d._id)} className="btn-outline btn-sm" target="_blank" rel="noreferrer">Download</a>
                  {canManage && <button onClick={() => remove(d._id)} className="btn-sm btn bg-red-50 text-red-600 hover:bg-red-100">✕</button>}
                </div>
              </li>
            ))}
        </ul>
      ) : <EmptyState icon="📂" title="No documents" subtitle={canManage ? 'Upload the first document for this case.' : 'Documents will appear here.'} />}
    </Card>
  );
}

function UploadModal({ open, onClose, caseId, onSuccess }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Other');
  const [visibleToClient, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('case', caseId);
    fd.append('title', title || file.name);
    fd.append('category', category);
    fd.append('visibleToClient', visibleToClient);
    setBusy(true);
    try {
      await documentApi.upload(fd);
      toast.success('Document uploaded');
      setFile(null); setTitle(''); setVisible(false);
      onSuccess?.();
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Upload Document">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">File *</label>
          <input type="file" className="input" onChange={(e) => setFile(e.target.files[0])} />
          <p className="mt-1 text-xs text-navy-700/50">PDF, Word or images up to 15 MB</p>
        </div>
        <div>
          <label className="label">Title</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Document title" />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {DOCUMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-navy-700">
          <input type="checkbox" checked={visibleToClient} onChange={(e) => setVisible(e.target.checked)} />
          Make visible to client
        </label>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={busy} className="btn-gold">{busy ? <Spinner size="sm" /> : 'Upload'}</button>
        </div>
      </form>
    </Modal>
  );
}
