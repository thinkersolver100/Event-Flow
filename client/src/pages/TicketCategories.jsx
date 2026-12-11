
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Ticket,
  Users,
  Armchair,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const emptyForm = {
  name: '',
  description: '',
  capacity: '100',
  registrationStartDate: '',
  registrationEndDate: '',
};

const inputClass =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';

const labelClass = 'text-sm font-semibold text-slate-700';

const toDateTimeLocal = (value) => {
  if (!value) return '';

  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export default function TicketCategories() {
  const { id: eventId } = useParams();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchCategories = async () => {
    try {
      const response = await api.get(
        `/tickets/events/${eventId}/categories`
      );

      setCategories(response.data.ticketCategories || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to load ticket categories'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [eventId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (category) => {
    setForm({
      name: category.name || '',
      description: category.description || '',
      capacity: String(category.capacity ?? 100),
      registrationStartDate: toDateTimeLocal(
        category.registrationStartDate
      ),
      registrationEndDate: toDateTimeLocal(
        category.registrationEndDate
      ),
    });

    setEditingId(category._id);
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.registrationStartDate ||
      !form.registrationEndDate
    ) {
      toast.error('Please select both registration dates');
      return;
    }

    if (
      new Date(form.registrationEndDate) <
      new Date(form.registrationStartDate)
    ) {
      toast.error('Registration end date cannot be before start date');
      return;
    }

    const capacity = Number(form.capacity);

    if (!Number.isInteger(capacity) || capacity < 1) {
      toast.error('Capacity must be a whole number of at least 1');
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      capacity,
      registrationStartDate: new Date(
        form.registrationStartDate
      ).toISOString(),
      registrationEndDate: new Date(
        form.registrationEndDate
      ).toISOString(),
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(
          `/tickets/events/${eventId}/categories/${editingId}`,
          payload
        );

        toast.success('Ticket category updated successfully');
      } else {
        await api.post(
          `/tickets/events/${eventId}/categories`,
          payload
        );

        toast.success('Ticket category created successfully');
      }

      resetForm();
      await fetchCategories();
    } catch (error) {
      toast.error(
        error.response?.data?.errors?.[0]?.message ||
          error.response?.data?.message ||
          'Unable to save ticket category'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(
        `/tickets/events/${eventId}/categories/${category._id}`
      );

      toast.success('Ticket category deleted successfully');
      await fetchCategories();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to delete ticket category'
      );
    }
  };

  const handleToggleActive = async (category) => {
    try {
      await api.put(
        `/tickets/events/${eventId}/categories/${category._id}`,
        { isActive: !category.isActive }
      );

      toast.success(
        category.isActive
          ? 'Ticket category deactivated'
          : 'Ticket category activated'
      );

      await fetchCategories();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to update ticket category status'
      );
    }
  };

  const totalCapacity = categories.reduce(
    (total, category) => total + Number(category.capacity || 0),
    0
  );

  const totalRegistered = categories.reduce(
    (total, category) =>
      total + Number(category.registeredCount || 0),
    0
  );

  const totalAvailable = categories.reduce(
    (total, category) =>
      total + Number(
        category.remainingSeats ??
          category.capacity - category.registeredCount
      ),
    0
  );

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to events
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-indigo-600">
            EVENT MANAGEMENT
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Ticket Categories
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage ticket types, registration capacity, and availability.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add ticket category
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total capacity
            </p>
            <Ticket className="text-indigo-600" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {totalCapacity}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Registered
            </p>
            <Users className="text-emerald-600" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {totalRegistered}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Available seats
            </p>
            <Armchair className="text-blue-600" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {totalAvailable}
          </p>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">
                {editingId ? 'Edit ticket category' : 'Create ticket category'}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Configure the ticket details and registration window.
              </p>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Category name *</label>
              <input
                required
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. General Admission"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Capacity *</label>
              <input
                required
                type="number"
                min="1"
                step="1"
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea
                rows={3}
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe what this ticket includes..."
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Registration start date *
              </label>
              <input
                required
                type="datetime-local"
                name="registrationStartDate"
                value={form.registrationStartDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Registration end date *
              </label>
              <input
                required
                type="datetime-local"
                min={form.registrationStartDate || undefined}
                name="registrationEndDate"
                value={form.registrationEndDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Save size={17} />
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update category'
                  : 'Create category'}
            </button>
          </div>
        </form>
      )}

      {categories.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <Ticket className="mx-auto text-slate-300" size={40} />

          <h2 className="mt-4 font-bold text-slate-800">
            No ticket categories yet
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Create your first ticket category so participants can register.
          </p>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Create your first category
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {categories.map((category) => {
            const remainingSeats =
              category.remainingSeats ??
              category.capacity - category.registeredCount;

            const percentage =
              category.capacity > 0
                ? Math.min(
                    100,
                    (category.registeredCount / category.capacity) * 100
                  )
                : 0;

            return (
              <section
                key={category._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900">
                        {category.name}
                      </h2>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          category.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {category.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                      {category.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(category)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      {category.isActive ? 'Deactivate' : 'Activate'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(category)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(category)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Capacity
                    </p>
                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {category.capacity}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Registered
                    </p>
                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {category.registeredCount}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Remaining seats
                    </p>
                    <p className="mt-1 text-xl font-bold text-emerald-600">
                      {remainingSeats}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-xs text-slate-500">
                    <span>Registration capacity used</span>
                    <span>{Math.round(percentage)}%</span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:grid-cols-2">
                  <p>
                    <span className="font-semibold text-slate-700">
                      Registration opens:
                    </span>{' '}
                    {category.registrationStartDate
                      ? new Date(
                          category.registrationStartDate
                        ).toLocaleString()
                      : 'Not specified'}
                  </p>

                  <p>
                    <span className="font-semibold text-slate-700">
                      Registration closes:
                    </span>{' '}
                    {category.registrationEndDate
                      ? new Date(
                          category.registrationEndDate
                        ).toLocaleString()
                      : 'Not specified'}
                  </p>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
