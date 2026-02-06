import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Btn from '../../components/Btn';
import SectionTitle from '../../components/SectionTitle';

export default function Settings() {
  const { get, post } = useApi();
  const [settings, setSettings] = useState([]);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingKey, setEditingKey] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    get('getSettings')
      .then((data) => {
        setSettings(data.settings || []);
        setRules(data.rules || data.coverageRules || []);
      })
      .catch(() => {
        setSettings([]);
        setRules([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const startEdit = (setting) => {
    setEditingKey(setting.key);
    setEditValue(String(setting.value ?? ''));
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setEditValue('');
  };

  const saveEdit = async (key) => {
    setSaving(true);
    try {
      await post('updateSettings', { key, value: editValue });
      setSettings((prev) =>
        prev.map((s) => (s.key === key ? { ...s, value: editValue } : s))
      );
      setEditingKey(null);
      setEditValue('');
    } catch {
      // stay editing
    } finally {
      setSaving(false);
    }
  };

  const ruleSeverityColor = (severity) => {
    if (severity === 'red') return 'red';
    if (severity === 'amber') return 'amber';
    return 'green';
  };

  if (loading) {
    return (
      <div className="screen fade-in" style={{ textAlign: 'center', paddingTop: 60 }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>{'\u23F3'}</div>
        <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="screen fade-in">
      <SectionTitle title="Settings" />

      {/* System settings */}
      {settings.length === 0 ? (
        <Card>
          <div style={{ textAlign: 'center', padding: 16, color: 'var(--text-muted)', fontWeight: 600 }}>
            No settings available.
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {settings.map((setting) => {
            const isEditing = editingKey === setting.key;

            return (
              <Card key={setting.key} style={{ padding: 16 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 12,
                    marginBottom: isEditing ? 12 : 0,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 4 }}>
                      {setting.label}
                    </div>
                    {setting.description && (
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: 'var(--text-muted)',
                          lineHeight: 1.4,
                          marginBottom: 6,
                        }}
                      >
                        {setting.description}
                      </div>
                    )}
                    {!isEditing && (
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: 'var(--accent, #4A7C59)',
                        }}
                      >
                        {String(setting.value)}
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <Btn
                      variant="outline"
                      onClick={() => startEdit(setting)}
                      style={{ minHeight: 48, fontSize: '0.9rem' }}
                    >
                      Edit
                    </Btn>
                  )}
                </div>

                {/* Edit mode */}
                {isEditing && (
                  <div>
                    <input
                      type={typeof setting.value === 'number' ? 'number' : 'text'}
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        borderRadius: 12,
                        border: '1px solid var(--border)',
                        background: 'var(--card)',
                        fontSize: '1rem',
                        outline: 'none',
                        marginBottom: 12,
                      }}
                    />
                    <div style={{ display: 'flex', gap: 10 }}>
                      <Btn
                        variant="primary"
                        fullWidth
                        onClick={() => saveEdit(setting.key)}
                        disabled={saving}
                      >
                        {saving ? 'Saving...' : 'Save'}
                      </Btn>
                      <Btn variant="ghost" onClick={cancelEdit} style={{ minWidth: 80 }}>
                        Cancel
                      </Btn>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Coverage Rules */}
      {rules.length > 0 && (
        <>
          <SectionTitle title="Coverage Rules" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {rules.map((rule, i) => (
              <Card key={i} style={{ padding: 14 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <Badge color={ruleSeverityColor(rule.severity)} style={{ marginTop: 2 }}>
                    {rule.severity === 'red'
                      ? 'Blocks'
                      : rule.severity === 'amber'
                      ? 'Warns'
                      : 'Info'}
                  </Badge>
                  <div
                    style={{
                      flex: 1,
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      lineHeight: 1.5,
                    }}
                  >
                    {rule.description}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
