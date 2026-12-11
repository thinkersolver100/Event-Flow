
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  MapPin,
  Monitor,
  Plus,
  Search,
  Trash2,
  X,
  Ticket,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const statusStyles = {
  draft: 'bg-slate-100 text-slate-600',
  published: 'bg-emerald-50 text-emerald-700',
  closed: 'bg-amber-50 text-amber-700',
  cancelled: 'bg-red-50 text-red-700',
};

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/events');
      setEvents(response.data.events || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handlePublish = async (id) => {
    try {
      await api.patch(`/events/${id}/publish`);
      toast.success('Event published successfully');
      fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to publish event');
    }
  };

  const handleClose = async (id) => {
    try {
      await api.patch(`/events/${id}/close`);
      toast.success('Event closed successfully');
      fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to close event');
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this event? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/events/${id}`);
      toast.success('Event deleted successfully');
      fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete event');
    }
  };

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.name?.toLowerCase().includes(search.toLowerCase()) ||
      event.category?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filter === 'all' || event.status === filter;

    return matchesSearch && matchesStatus;
  });

  const formatDate = (date) => {
    if (!date) return 'Date not set';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            EVENT MANAGEMENT
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Your Events
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, manage, and track all your events in one place.
          </p>
        </div>

        <Link
          to="/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Event
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by name or category..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400"
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="closed">Closed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <CalendarDays size={26} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            {events.length === 0 ? 'No events yet' : 'No matching events'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {events.length === 0
              ? 'Create your first event to get started.'
              : 'Try changing your search or status filter.'}
          </p>
          {events.length === 0 && (
            <Link
              to="/events/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={17} />
              Create your first event
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {filteredEvents.map((event) => (
            <div
              key={event._id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {event.bannerImage ? (
                <img
                  src={event.bannerImage}
                  alt={event.name}
                  className="h-40 w-full object-cover"
                />
              ) : (
                <div className="flex h-32 items-center justify-center bg-gradient-to-br from-indigo-600 to-violet-700">
                  <CalendarDays size={38} className="text-white/80" />
                </div>
              )}

              <div className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                      {event.category}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">
                      {event.name}
                    </h2>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusStyles[event.status] || statusStyles.draft
                    }`}
                  >
                    {event.status}
                  </span>
                </div>

                <p className="line-clamp-2 text-sm leading-6 text-slate-500">
                  {event.description}
                </p>

                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                  <span className="flex items-center gap-2">
                    <CalendarDays size={16} className="text-indigo-500" />
                    {formatDate(event.startDate)}
                  </span>

                  <span className="flex items-center gap-2">
                    {event.eventType === 'online' ? (
                      <Monitor size={16} className="text-indigo-500" />
                    ) : (
                      <MapPin size={16} className="text-indigo-500" />
                    )}
                    {event.eventType === 'online'
                      ? 'Online'
                      : event.venue || 'Venue not set'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                  <Link
                    to={`/events/${event._id}/edit`}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Edit event
                  </Link>

                  <Link
                    to={`/events/${event._id}/tickets`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                  >
                    <Ticket size={15} />
                    Manage Tickets
                  </Link>

                  {event.status === 'published' && event.slug && (
                    <a
                      href={`/public/events/${event.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <ExternalLink size={15} />
                      View Public Event
                    </a>
                  )}

                  <div className="ml-auto flex flex-wrap items-center gap-2">
                    {event.status === 'draft' && (
                      <button
                        onClick={() => handlePublish(event._id)}
                        className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        Publish
                      </button>
                    )}

                    {event.status === 'published' && (
                      <button
                        onClick={() => handleClose(event._id)}
                        className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                      >
                        Close event
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(event._id)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      title="Delete event"
                      aria-label={`Delete ${event.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-sm text-slate-400">
        Showing {filteredEvents.length} of {events.length} events
      </p>
    </div>
  );
}
