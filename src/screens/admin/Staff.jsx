import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Btn from '../../components/Btn';
import SectionTitle from '../../components/SectionTitle';

const ROLES = ['Groundskeeper', 'Gardener', 'Supervisor', 'Seasonal', 'Other'];

export default function Staff() {
  const { get, post } = useApi();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({});

  // Add form state
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    role: 'Groundskeeper',
    entitlement: 25,
    isCritical: false,
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = () => {
    setLoading(true);
    get('getStaffList')
      .then((data) => setStaff(data.staff || data || []))
      .catch(() => setStaff([]))
      .finally(() => setLoading(false));
  };

  const toggleExpand = (id) => {
    if (expandedId === id) {
      setExpandedId(null);
      setEditingId(null);
    } else {
      setExpandedId(id);
      setEditingId(null);
    }
  };

  const startEdit = (member) => {
    setEditForm({
      name: member.name,
      role: member.role || 'Groundskeeper',
      entitlement: member.entitlement ?? 25,
      isCritical: member.isCritical ?? false,
    });
    setEditingId(member.id);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async (staffId) => {
    setSaving(true);
    try {
      await post('updateStaff', { staffId, ...editForm });
      setEditingId(null);
      fetchStaff();
    } catch {
      // stay editing
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    if (!addForm.name.trim() || !addForm.email.trim()) return;
    setSaving(true);
    try {
      await post('addStaff', {
        name: addForm.name.trim(),
        email: addForm.email.trim(),
        role: addForm.role,
        entitlement: Number(addForm.entitlement),
        isCritical: addForm.isCritical,
      });
      setAddForm({ name: '', email: '', role: 'Groundskeeper', entitlement: 25, isCritical: false });
      setShowAdd(false);
      fetchStaff();
    } catch {
      // stay on form
    } finally {
      setSaving(false);
    }
  };

  const roleColor = (role) => {
    if (role === 'Supervisor') return 'blue';
    if (role === 'Seasonal') return 'amber';
    return 'grey';
  };

  if (loading) {
    return (
      <div className="screen fade-in" style={{ textAlign: 'center', paddingTop: 60 }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>{'\u23F3'}</div>
        <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Loading staff...</div>
      </div>
    );
  }

  return (
    <div className="screen fade-in">
      <SectionTitle
        title="Staff"
        action={
          <Btn
            variant={showAdd ? 'ghost' : 'primary'}
            onClick={() => setShowAdd(!showAdd)}
            style={{ minHeight: 48, fontSize: '0.9rem' }}
          >
            {showAdd ? 'Cancel' : '+ Add Staff'}
          </Btn>
        }
      />

      {/* Add Staff form */}
      {showAdd && (
        <Card style={{ background: 'var(--accent-light)' }}>
          <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 12 }}>Add New Staff Member</div>

          <div className="form-group" style={{ marginBottom: 12 }}>
            <label>Name</label>
            <input
              type="text"
              value={addForm.name}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              placeholder="e.g. Sarah Williams"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 12 }}>
            <label>Email</label>
            <input
              type="text"
              value={addForm.email}
              onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
              placeholder="e.g. sarah@estate.co.uk"
            />
          </div>

          <div className="form-row" style={{ marginBottom: 12 }}>
            <div className="form-group">
              <label>Role</label>
              <select
                value={addForm.role}
                onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Days Entitled</label>
              <input
                type="number"
                value={addForm.entitlement}
                onChange={(e) => setAddForm({ ...addForm, entitlement: e.target.value })}
                min={0}
              />
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontWeight: 700,
              fontSize: '0.95rem',
              marginBottom: 16,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={addForm.isCritical}
              onChange={(e) => setAddForm({ ...addForm, isCritical: e.target.checked })}
              style={{ width: 20, height: 20 }}
            />
            Critical staff member (hard to cover)
          </label>

          <Btn
            variant="primary"
            fullWidth
            onClick={handleAdd}
            disabled={saving || !addForm.name.trim() || !addForm.email.trim()}
          >
            {saving ? 'Saving...' : 'Save'}
          </Btn>
        </Card>
      )}

      {/* Staff list */}
      {staff.length === 0 ? (
        <Card>
          <div style={{ textAlign: 'center', padding: 16, color: 'var(--text-muted)', fontWeight: 600 }}>
            No staff members found.
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {staff.map((member) => {
            const isExpanded = expandedId === member.id;
            const isEditing = editingId === member.id;
            const remaining = member.remaining ?? 0;
            const lowDays = remaining <= 5;

            return (
              <Card
                key={member.id}
                onClick={() => !isEditing && toggleExpand(member.id)}
                style={{
                  padding: 16,
                  cursor: isEditing ? 'default' : 'pointer',
                }}
              >
                {/* Summary row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>{member.name}</span>
                      {member.isCritical && (
                        <span style={{ fontSize: '1rem' }} title="Critical staff">{'\u2B50'}</span>
                      )}
                    </div>
                    <Badge color={roleColor(member.role)}>{member.role || 'Staff'}</Badge>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        fontSize: '1.6rem',
                        fontWeight: 900,
                        color: lowDays ? 'var(--red, #C0392B)' : 'var(--accent, #4A7C59)',
                        lineHeight: 1.2,
                      }}
                    >
                      {remaining}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      days left
                    </div>
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && !isEditing && (
                  <div onClick={(e) => e.stopPropagation()} style={{ marginTop: 16 }}>
                    {/* Balance grid */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 8,
                        marginBottom: 12,
                      }}
                    >
                      {[
                        { label: 'Entitlement', value: member.entitlement ?? '?', color: 'var(--text)' },
                        { label: 'Used', value: member.used ?? 0, color: 'var(--amber)' },
                        { label: 'Pending', value: member.pending ?? 0, color: 'var(--blue)' },
                        { label: 'Remaining', value: remaining, color: lowDays ? 'var(--red)' : 'var(--green)' },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          style={{
                            textAlign: 'center',
                            padding: '10px 8px',
                            background: 'var(--bg)',
                            borderRadius: 10,
                          }}
                        >
                          <div style={{ fontSize: '1.3rem', fontWeight: 900, color: stat.color }}>
                            {stat.value}
                          </div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                            {stat.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Sick days */}
                    {member.sickDays != null && (
                      <div
                        style={{
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          color: 'var(--text-muted)',
                          marginBottom: 6,
                        }}
                      >
                        Sick days this year: <strong style={{ color: 'var(--text)' }}>{member.sickDays}</strong>
                      </div>
                    )}

                    {/* Email */}
                    {member.email && (
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: 'var(--text-muted)',
                          marginBottom: 6,
                        }}
                      >
                        {member.email}
                      </div>
                    )}

                    {/* Next leave */}
                    {member.nextLeave && (
                      <div
                        style={{
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          marginBottom: 12,
                          padding: '8px 12px',
                          background: 'var(--accent-light)',
                          borderRadius: 8,
                        }}
                      >
                        Next leave: {member.nextLeave.startDate} - {member.nextLeave.endDate} ({member.nextLeave.type})
                      </div>
                    )}

                    {/* Buttons */}
                    <div style={{ display: 'flex', gap: 10 }}>
                      <Btn variant="outline" onClick={() => startEdit(member)} style={{ flex: 1 }}>
                        Edit
                      </Btn>
                      <Btn variant="ghost" onClick={() => {}} style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Deactivate
                      </Btn>
                    </div>
                  </div>
                )}

                {/* Edit mode */}
                {isEditing && (
                  <div onClick={(e) => e.stopPropagation()} style={{ marginTop: 16 }}>
                    <div className="form-group" style={{ marginBottom: 12 }}>
                      <label>Name</label>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      />
                    </div>

                    <div className="form-row" style={{ marginBottom: 12 }}>
                      <div className="form-group">
                        <label>Role</label>
                        <select
                          value={editForm.role}
                          onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Days Entitled</label>
                        <input
                          type="number"
                          value={editForm.entitlement}
                          onChange={(e) => setEditForm({ ...editForm, entitlement: Number(e.target.value) })}
                          min={0}
                        />
                      </div>
                    </div>

                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        marginBottom: 16,
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={editForm.isCritical}
                        onChange={(e) => setEditForm({ ...editForm, isCritical: e.target.checked })}
                        style={{ width: 20, height: 20 }}
                      />
                      Critical staff member
                    </label>

                    <div style={{ display: 'flex', gap: 10 }}>
                      <Btn
                        variant="primary"
                        fullWidth
                        onClick={() => saveEdit(member.id)}
                        disabled={saving}
                      >
                        {saving ? 'Saving...' : 'Save Changes'}
                      </Btn>
                      <Btn variant="ghost" onClick={cancelEdit} style={{ minWidth: 80 }}>
                        Cancel
                      </Btn>
                    </div>
                  </div>
                )}

                {/* Tap hint */}
                {!isExpanded && (
                  <div
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      marginTop: 8,
                    }}
                  >
                    Tap for details
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
