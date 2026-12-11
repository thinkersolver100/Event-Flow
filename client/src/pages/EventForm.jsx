
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarDays, MapPin, Monitor, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const initialForm = {
  name: '',
  description: '',
  category: '',
  startDate: '',
  endDate: '',
  startTime: '',
  endTime: '',
  eventType: 'offline',
  venue: '',
  onlineLink: '',
  organizerName: '',
  contactEmail: '',
  contactPhone: '',
  bannerImage: '',
};

export default function EventForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.endDate < form.startDate) {
      toast.error('End date cannot be before start date');
      return;
    }

    if (form.endDate === form.startDate && form.endTime <= form.startTime) {
      toast.error('End time must be later than start time');
      return;
    }

    if (form.eventType === 'offline' && !form.venue.trim()) {
      toast.error('Please enter the event venue');
      return;
    }

    if (form.eventType === 'online' && !form.onlineLink.trim()) {
      toast.error('Please enter the online event link');
      return;
    }

    try {
      setSaving(true);

      await api.post('/events', {
        ...form,
        venue: form.eventType === 'offline' ? form.venue : '',
        onlineLink: form.eventType === 'online' ? form.onlineLink : '',
      });

      toast.success('Event created successfully!');
      navigate('/events');
    } catch (error) {
      const message = error.response?.data?.errors?.[0]?.message ||
        error.response?.data?.message ||
        'Unable to create event';

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';

  const labelClass = 'text-sm font-semibold text-slate-700';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        type="button"
        onClick={() => navigate('/events')}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to events
      </button>

      <div>
        <p className="text-sm font-semibold text-indigo-600">
          EVENT MANAGEMENT
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Create a new event
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Add your event details. You can customize its landing page and registration form later.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <CalendarDays size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Basic information</h2>
              <p className="text-xs text-slate-500">Tell people about your event</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass}>Event name *</label>
              <input
                required
                maxLength={150}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Tech Summit 2027"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Description *</label>
              <textarea
                required
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe what attendees can expect..."
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Category *</label>
              <select
                required
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select category</option>
                <option>Technology & Innovation</option>
                <option>Business & Entrepreneurship</option>
                <option>Education & Workshop</option>
                <option>Music & Entertainment</option>
                <option>Sports & Fitness</option>
                <option>Networking</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Banner image URL</label>
              <input
                type="url"
                name="bannerImage"
                value={form.bannerImage}
                onChange={handleChange}
                placeholder="https://example.com/banner.jpg"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="font-bold text-slate-900">Date and time</h2>
            <p className="mt-1 text-xs text-slate-500">
              When will your event take place?
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Start date *</label>
              <input
                required
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>End date *</label>
              <input
                required
                type="date"
                name="endDate"
                min={form.startDate || undefined}
                value={form.endDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Start time *</label>
              <input
                required
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>End time *</label>
              <input
                required
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="font-bold text-slate-900">Event format</h2>
            <p className="mt-1 text-xs text-slate-500">
              Choose how attendees will participate
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, eventType: 'offline' }))}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                form.eventType === 'offline'
                  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <MapPin className="text-indigo-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900">In person</p>
                <p className="text-xs text-slate-500">Physical venue</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, eventType: 'online' }))}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                form.eventType === 'online'
                  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <Monitor className="text-indigo-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Online</p>
                <p className="text-xs text-slate-500">Virtual event</p>
              </div>
            </button>
          </div>

          {form.eventType === 'offline' ? (
            <div className="mt-5">
              <label className={labelClass}>Venue *</label>
              <input
                required
                name="venue"
                value={form.venue}
                onChange={handleChange}
                placeholder="e.g. India Expo Centre, Greater Noida"
                className={inputClass}
              />
            </div>
          ) : (
            <div className="mt-5">
              <label className={labelClass}>Online meeting link *</label>
              <input
                required
                type="url"
                name="onlineLink"
                value={form.onlineLink}
                onChange={handleChange}
                placeholder="https://meet.example.com/your-event"
                className={inputClass}
              />
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-slate-900">Organizer details</h2>
          <p className="mt-1 text-xs text-slate-500">
            Contact information for attendees
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Organizer name *</label>
              <input
                required
                name="organizerName"
                value={form.organizerName}
                onChange={handleChange}
                placeholder="Your organization name"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Contact email *</label>
              <input
                required
                type="email"
                name="contactEmail"
                value={form.contactEmail}
                onChange={handleChange}
                placeholder="contact@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Contact phone *</label>
              <input
                required
                type="tel"
                name="contactPhone"
                value={form.contactPhone}
                onChange={handleChange}
                placeholder="9876543210"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? 'Creating event...' : 'Create event'}
          </button>
        </div>
      </form>
    </div>
  );
}
