
import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Users,
  Ticket,
  Armchair,
  Plus,
  ArrowUpRight,
  Clock,
  MapPin,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/dashboard');

        const data = response.data.data || response.data;

        setStats(data.stats || data);
        setUpcomingEvents(data.upcomingEvents || []);
        setRecentRegistrations(data.recentRegistrations || []);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load dashboard'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Events',
      value: stats?.totalEvents ?? 0,
      icon: CalendarDays,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Active Events',
      value: stats?.activeEvents ?? 0,
      icon: Ticket,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Registrations',
      value: stats?.totalRegistrations ?? 0,
      icon: Users,
      color: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Available Seats',
      value: stats?.remainingSeats ?? 0,
      icon: Armchair,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">OVERVIEW</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening with your events.
          </p>
        </div>

        <Link
          to="/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create event
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className={`rounded-xl p-3 ${color}`}>
                <Icon size={21} />
              </div>
              <ArrowUpRight size={18} className="text-slate-300" />
            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              {label}
            </p>

            <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {(Number(value) || 0).toLocaleString('en-IN')}
            </h2>
          </div>
        ))}
      </div>

      {/* Events and Registrations */}
      <div className="grid gap-6 xl:grid-cols-3">

        {/* Upcoming Events */}
        <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Upcoming events
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your scheduled events
              </p>
            </div>

            <Link
              to="/events"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((event) => (
                <div
                  key={event._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <CalendarDays size={22} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {event.name}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {event.category || 'General'}
                      </p>

                      {event.venue && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                          <MapPin size={13} />
                          {event.venue}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Clock size={16} />
                    {formatDate(event.startDate)}
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl bg-slate-50 px-4 py-10 text-center">
                <CalendarDays
                  className="mx-auto text-slate-300"
                  size={30}
                />

                <p className="mt-3 font-medium text-slate-700">
                  No upcoming events
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Your published future events will appear here.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Recent Registrations */}
        <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent registrations
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Latest participants
            </p>
          </div>

          <div className="mt-6 space-y-5">
            {recentRegistrations.length > 0 ? (
              recentRegistrations.map((registration) => (
                <div
                  key={registration._id}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-700">
                    {registration.participantName
                      ?.charAt(0)
                      ?.toUpperCase() || 'P'}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {registration.participantName || 'Participant'}
                    </p>

                    <p className="truncate text-xs text-slate-500">
                      {registration.eventId?.name || 'Event'}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(registration.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-slate-50 px-3 py-8 text-center text-sm text-slate-500">
                No registrations yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
