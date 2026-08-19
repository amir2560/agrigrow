'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { INDIAN_STATES, SOIL_TYPES } from '@/lib/utils';
import type { Field } from '@/types';
import { Loader2, Plus, Trash2, MapPin, Droplets, Sprout, X } from 'lucide-react';

export default function FieldsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState('');

  const [fieldName, setFieldName] = useState('');
  const [area, setArea] = useState('');
  const [areaUnit, setAreaUnit] = useState('acres');
  const [fieldState, setFieldState] = useState('');
  const [fieldDistrict, setFieldDistrict] = useState('');
  const [fieldVillage, setFieldVillage] = useState('');
  const [soilType, setSoilType] = useState('');
  const [irrigationType, setIrrigationType] = useState('');
  const [waterSource, setWaterSource] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) loadFields();
  }, [user]);

  async function loadFields() {
    try {
      const data = await api.listFields();
      setFields(data as Field[]);
    } catch (err: any) {
      setError(err.message || 'Failed to load fields');
    }
    setLoading(false);
  }

  const resetForm = () => {
    setFieldName('');
    setArea('');
    setAreaUnit('acres');
    setFieldState('');
    setFieldDistrict('');
    setFieldVillage('');
    setSoilType('');
    setIrrigationType('');
    setWaterSource('');
    setError('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);

    try {
      const newField = await api.createField({
        name: fieldName,
        area: parseFloat(area),
        area_unit: areaUnit,
        state: fieldState,
        district: fieldDistrict,
        village: fieldVillage,
        soil_type: soilType,
        irrigation_type: irrigationType,
        water_source: waterSource,
      });
      setFields([...fields, newField as Field]);
      resetForm();
      setShowForm(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create field');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this field?')) return;
    setDeleting(id);
    try {
      await api.deleteField(id);
      setFields(fields.filter((f) => f.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete field');
    } finally {
      setDeleting(null);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="flex items-center justify-between mb-6">
          <h1 className="page-title mb-0">My Fields</h1>
          <button onClick={() => { setShowForm(!showForm); resetForm(); }} className="btn-primary flex items-center gap-2">
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'Cancel' : 'Add Field'}
          </button>
        </div>

        {showForm && (
          <div className="card p-6 mb-6">
            <h2 className="text-lg font-semibold text-dark mb-4">New Field</h2>
            {error && (
              <div className="bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg mb-4">{error}</div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="label-text">Field Name *</label>
                  <input
                    type="text"
                    value={fieldName}
                    onChange={(e) => setFieldName(e.target.value)}
                    className="input-field"
                    placeholder="e.g. North Plot"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Area *</label>
                  <input
                    type="number"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 2.5"
                    min="0.1"
                    step="0.1"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Unit</label>
                  <select value={areaUnit} onChange={(e) => setAreaUnit(e.target.value)} className="input-field">
                    <option value="acres">Acres</option>
                    <option value="hectares">Hectares</option>
                    <option value="bigha">Bigha</option>
                    <option value="gunta">Gunta</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">State</label>
                  <select value={fieldState} onChange={(e) => setFieldState(e.target.value)} className="input-field">
                    <option value="">Select State</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">District</label>
                  <input
                    type="text"
                    value={fieldDistrict}
                    onChange={(e) => setFieldDistrict(e.target.value)}
                    className="input-field"
                    placeholder="District"
                  />
                </div>
                <div>
                  <label className="label-text">Village</label>
                  <input
                    type="text"
                    value={fieldVillage}
                    onChange={(e) => setFieldVillage(e.target.value)}
                    className="input-field"
                    placeholder="Village"
                  />
                </div>
                <div>
                  <label className="label-text">Soil Type</label>
                  <select value={soilType} onChange={(e) => setSoilType(e.target.value)} className="input-field">
                    <option value="">Select Soil Type</option>
                    {SOIL_TYPES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Irrigation Type</label>
                  <select value={irrigationType} onChange={(e) => setIrrigationType(e.target.value)} className="input-field">
                    <option value="">Select Type</option>
                    <option value="drip">Drip</option>
                    <option value="sprinkler">Sprinkler</option>
                    <option value="flood">Flood</option>
                    <option value="rainfed">Rainfed</option>
                    <option value="furrow">Furrow</option>
                    <option value="pivot">Pivot</option>
                    <option value="none">None</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Water Source</label>
                  <select value={waterSource} onChange={(e) => setWaterSource(e.target.value)} className="input-field">
                    <option value="">Select Source</option>
                    <option value="borewell">Borewell</option>
                    <option value="canal">Canal</option>
                    <option value="river">River</option>
                    <option value="rainwater">Rainwater</option>
                    <option value="pond">Pond</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={creating} className="btn-primary flex items-center gap-2">
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {creating ? 'Creating...' : 'Create Field'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : fields.length === 0 ? (
          <div className="card p-12 text-center">
            <Sprout className="w-12 h-12 text-primary-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-dark mb-1">No fields yet</h3>
            <p className="text-sm text-gray-500 mb-4">Add your first field to start managing your farm.</p>
            <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 mx-auto">
              <Plus className="w-4 h-4" /> Add Field
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {fields.map((field) => (
              <div key={field.id} className="card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-dark text-lg">{field.name}</h3>
                  <button
                    onClick={() => handleDelete(field.id)}
                    disabled={deleting === field.id}
                    className="text-gray-400 hover:text-red-500 transition-colors p-1"
                  >
                    {deleting === field.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Sprout className="w-4 h-4 text-primary-500" />
                    <span>{field.area} {field.area_unit}</span>
                  </div>
                  {field.soil_type && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-amber-500" />
                      </div>
                      <span>{field.soil_type}</span>
                    </div>
                  )}
                  {field.irrigation_type && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Droplets className="w-4 h-4 text-blue-500" />
                      <span className="capitalize">{field.irrigation_type} irrigation</span>
                    </div>
                  )}
                  {(field.state || field.district) && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4 text-red-400" />
                      <span>{[field.village, field.district, field.state].filter(Boolean).join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
