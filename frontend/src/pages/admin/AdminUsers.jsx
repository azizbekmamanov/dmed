import { useState } from 'react';
import { userApi } from '../../api/endpoints.js';
import { useApi, apiError } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import Modal from '../../components/Modal.jsx';
import { useToast } from '../../components/Toast.jsx';
import { Avatar, EmptyState, ROLE_LABEL, fmtDateTime } from '../../components/ui.jsx';

const EMPTY = { fullName: '', username: '', email: '', password: '', role: 'clinician', specialty: '', phone: '' };

export default function AdminUsers() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const { data, loading, error, refetch } = useApi(() => userApi.list({ q: q || undefined, role: roleFilter || undefined }), [q, roleFilter]);
  const [modal, setModal] = useState(null); // {mode, user}
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [formErr, setFormErr] = useState('');

  const openCreate = () => { setForm(EMPTY); setFormErr(''); setModal({ mode: 'create' }); };
  const openEdit = (u) => {
    setForm({ fullName: u.fullName, username: u.username, email: u.email, password: '', role: u.role, specialty: u.specialty || '', phone: u.phone || '' });
    setFormErr(''); setModal({ mode: 'edit', user: u });
  };

  const save = async () => {
    setBusy(true); setFormErr('');
    try {
      if (modal.mode === 'create') {
        await userApi.create(form);
        toast.success('Foydalanuvchi yaratildi');
      } else {
        const payload = { fullName: form.fullName, email: form.email, role: form.role, specialty: form.specialty, phone: form.phone };
        if (form.password) payload.password = form.password;
        await userApi.update(modal.user.id, payload);
        toast.success('Maʼlumotlar yangilandi');
      }
      setModal(null); refetch({ silent: true });
    } catch (e) { setFormErr(apiError(e)); }
    finally { setBusy(false); }
  };

  const toggle = async (u) => {
    try { await userApi.toggle(u.id); toast.success(u.isActive ? 'Bloklandi' : 'Faollashtirildi'); refetch({ silent: true }); }
    catch (e) { toast.error(apiError(e)); }
  };

  return (
    <div className="grid">
      <div className="card card-pad">
        <div className="between flex-wrap" style={{ gap: 12 }}>
          <div className="row" style={{ gap: 10 }}>
            <input className="input" style={{ width: 240 }} placeholder="🔍 Ism, login yoki email…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="select" style={{ width: 170 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="">Barcha rollar</option>
              <option value="admin">Administrator</option>
              <option value="clinician">Klinitsist</option>
              <option value="reception">Qabulxona</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>+ Yangi foydalanuvchi</button>
        </div>
      </div>

      <div className="card">
        {loading ? <Spinner /> : error ? <div className="card-pad" style={{ color: '#dc2626' }}>{error}</div>
          : data.data.length === 0 ? <EmptyState icon="👥" title="Foydalanuvchi topilmadi" />
          : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Foydalanuvchi</th><th>Rol</th><th>Mutaxassislik</th><th>So‘nggi kirish</th><th>Holat</th><th></th></tr></thead>
              <tbody>
                {data.data.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="row">
                        <Avatar name={u.fullName} size={36} />
                        <div><div style={{ fontWeight: 600 }}>{u.fullName}</div><div className="muted" style={{ fontSize: 12.5 }}>@{u.username} · {u.email}</div></div>
                      </div>
                    </td>
                    <td><span className={`badge ${u.role === 'admin' ? 'badge-purple' : u.role === 'clinician' ? 'badge-green' : 'badge-blue'}`}>{ROLE_LABEL[u.role]}</span></td>
                    <td className="muted">{u.specialty || '—'}</td>
                    <td className="muted">{u.lastLogin ? fmtDateTime(u.lastLogin) : 'Hech qachon'}</td>
                    <td>{u.isActive ? <span className="badge badge-green">Faol</span> : <span className="badge badge-gray">Bloklangan</span>}</td>
                    <td>
                      <div className="row" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn btn-ghost" style={{ padding: '6px 12px' }} onClick={() => openEdit(u)}>Tahrir</button>
                        <button className={`btn ${u.isActive ? 'btn-danger' : 'btn-ghost'}`} style={{ padding: '6px 12px' }} onClick={() => toggle(u)}>
                          {u.isActive ? 'Bloklash' : 'Faollashtirish'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <Modal
          title={modal.mode === 'create' ? 'Yangi foydalanuvchi' : 'Foydalanuvchini tahrirlash'}
          onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saqlanmoqda…' : 'Saqlash'}</button>
          </>}
        >
          {formErr && <div className="login-error">{formErr}</div>}
          <div className="form-grid">
            <Field label="To‘liq ism"><input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></Field>
            <Field label="Telefon"><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Login"><input className="input" value={form.username} disabled={modal.mode === 'edit'} onChange={(e) => setForm({ ...form, username: e.target.value })} /></Field>
            <Field label="Email"><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Rol">
              <select className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="admin">Administrator</option>
                <option value="clinician">Klinitsist</option>
                <option value="reception">Qabulxona</option>
              </select>
            </Field>
            <Field label="Mutaxassislik"><input className="input" value={form.specialty} placeholder="masalan: Kardiolog" onChange={(e) => setForm({ ...form, specialty: e.target.value })} /></Field>
          </div>
          <Field label={modal.mode === 'create' ? 'Parol' : 'Yangi parol (ixtiyoriy)'}>
            <input className="input" type="password" value={form.password} placeholder="kamida 8 belgi, harf va raqam" onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Field>
        </Modal>
      )}
    </div>
  );
}

const Field = ({ label, children }) => (
  <div className="field"><label>{label}</label>{children}</div>
);
