import { useEffect, useState, type FormEvent } from 'react';
import { Building2, Plus } from 'lucide-react';
import { Badge, Button, Card, Input, Spinner, Textarea } from '../../components/common';
import { adminService, type DepartmentItem } from '../../services/adminService';
import { ApiError } from '../../services/api';

export function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setDepartments(await adminService.getDepartments());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      await adminService.createDepartment({
        name,
        description: description || undefined,
        contact_email: contactEmail || undefined,
      });
      setName('');
      setDescription('');
      setContactEmail('');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Failed to create department.');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <Spinner label="Loading departments..." />;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        {departments.map((d) => (
          <Card key={d.id} variant="elevated" padding="md">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[var(--accent-primary)]" />
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{d.name}</h3>
                </div>
                {d.description && <p className="text-sm text-[var(--text-secondary)]">{d.description}</p>}
                {d.contact_email && <p className="text-xs text-[var(--text-muted)]">{d.contact_email}</p>}
              </div>
              <Badge tone={d.is_active ? 'success' : 'neutral'}>
                {d.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </Card>
        ))}
      </div>

      <Card variant="default" padding="lg" className="lg:col-span-5 h-fit">
        <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">Add Department</h2>
        {error && (
          <div className="mb-4 rounded-xl bg-[var(--status-danger-bg)] px-4 py-2.5 text-sm text-[var(--status-danger-text)]">
            {error}
          </div>
        )}
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Department Name"
            required
            placeholder="e.g., Parks & Horticulture"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Contact Email"
            type="email"
            placeholder="parks@nagriksetu.org"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
          />
          <Textarea
            label="Description"
            placeholder="Scope of civic responsibilities..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button type="submit" isLoading={creating} leftIcon={<Plus className="h-4 w-4" />}>
            Create Department
          </Button>
        </form>
      </Card>
    </div>
  );
}
