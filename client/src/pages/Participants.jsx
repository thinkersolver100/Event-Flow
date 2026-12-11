
import { useEffect, useCallback, useState } from 'react';
import {
  Users,
  Search,
  Download,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Mail,
  Phone,
  Ticket,
  RefreshCw,
  UserX,
} from 'lucide-react';
import api from '../services/api';

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

const getStatusStyle = (status) =>
  status === 'confirmed'
    ? 'bg-emerald-50 text-emerald-700'
    : 'bg-red-50 text-red-700';

export default function Participants() {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [registrations, setRegistrations] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState(null);

  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Load organization events
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events');
        const data = response.data.data || response.data;
        const eventList = data.events || [];

        setEvents(eventList);

        if (eventList.length > 0) {
          setEventId(eventList[0]._id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load events'
        );
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchEvents();
  }, []);

  // Load registrations
  const fetchRegistrations = useCallback(async () => {
    if (!eventId) return;

    setLoading(true);
    setError('');

    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
      };

      if (search) params.search = search;
      if (status) params.status = status;

      const response = await api.get(
        `/registrations/events/${eventId}`,
        { params }
      );

      const data = response.data.data || response.data;

      setRegistrations(data.registrations || []);
      setPagination((previous) => ({
        ...previous,
        ...(data.pagination || {}),
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load participants'
      );
      setRegistrations([]);
    } finally {
      setLoading(false);
    }
  }, [eventId, pagination.page, pagination.limit, search, status]);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  // Search
  const handleSearch = (e) => {
    e.preventDefault();
    setPagination((previous) => ({ ...previous, page: 1 }));
    setSearch(searchInput.trim());
  };

  // Change event
  const handleEventChange = (value) => {
    setEventId(value);
    setPagination((previous) => ({ ...previous, page: 1 }));
    setSelectedRegistration(null);
  };

  // View participant details
  const handleViewDetails = async (registrationId) => {
    setActionError('');

    try {
      const response = await api.get(
        `/registrations/events/${eventId}/${registrationId}`
      );

      const data = response.data.data || response.data;
      setSelectedRegistration(data.registration);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          'Unable to load registration details'
      );
    }
  };

  // Cancel registration
  const handleCancel = async (registrationId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this participant registration? The reserved seat will be released.'
    );

    if (!confirmed) return;

    setActionLoading(true);
    setActionError('');

    try {
      await api.patch(
        `/registrations/events/${eventId}/${registrationId}/cancel`
      );

      setSelectedRegistration(null);
      await fetchRegistrations();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          'Unable to cancel registration'
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Export CSV
  const handleExport = async () => {
    if (!eventId) return;

    setExporting(true);
    setActionError('');

    try {
      const response = await api.get(
        `/registrations/events/${eventId}/export`,
        { responseType: 'blob' }
      );

      const blob = new Blob([response.data], {
        type: 'text/csv;charset=utf-8;',
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'event-participants.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setActionError('Unable to export participants. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const selectedEvent = events.find(
    (event) => event._id === eventId
  );

  const formResponses =
    selectedRegistration?.formResponses instanceof Map
      ? Object.fromEntries(selectedRegistration.formResponses)
      : selectedRegistration?.formResponses || {};

  if (loadingEvents) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            ORGANIZATION
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Participants
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage registrations and participant information.
          </p>
        </div>

        <button
          onClick={handleExport}
          disabled={!eventId || exporting || registrations.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={18} />
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      {/* Error */}
      {(error || actionError) && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error || actionError}
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Users size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Total registrations
              </p>
              <h2 className="text-2xl font-bold text-slate-900">
                {pagination.total}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Ticket size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Selected event
              </p>
              <h2 className="max-w-xs truncate text-lg font-bold text-slate-900">
                {selectedEvent?.name || 'No event selected'}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select event
            </label>

            <select
              value={eventId}
              onChange={(e) => handleEventChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              {events.length === 0 && (
                <option value="">No events available</option>
              )}

              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.name}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSearch}>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Search participants
            </label>

            <div className="flex">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Name, email or registration ID"
                className="min-w-0 flex-1 rounded-l-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />

              <button
                type="submit"
                className="rounded-r-xl bg-slate-900 px-4 text-white transition hover:bg-slate-700"
                aria-label="Search"
              >
                <Search size={18} />
              </button>
            </div>
          </form>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Registration status
            </label>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPagination((previous) => ({
                  ...previous,
                  page: 1,
                }));
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">All registrations</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </section>

      {/* Participants Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All participants
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {pagination.total} registration(s) found
            </p>
          </div>

          <button
            onClick={fetchRegistrations}
            disabled={loading || !eventId}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Participant</th>
                <th className="px-6 py-4 font-semibold">Registration ID</th>
                <th className="px-6 py-4 font-semibold">Ticket</th>
                <th className="px-6 py-4 font-semibold">Registered on</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
                    <p className="mt-3 text-sm text-slate-500">
                      Loading participants...
                    </p>
                  </td>
                </tr>
              ) : registrations.length > 0 ? (
                registrations.map((registration) => (
                  <tr
                    key={registration._id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {registration.participantName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {registration.participantEmail}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-mono text-xs text-slate-600">
                        {registration.registrationId}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {registration.ticketCategoryId?.name || '—'}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {formatDate(registration.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(registration.status)}`}
                      >
                        {registration.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() =>
                          handleViewDetails(registration.registrationId)
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <Users
                      size={34}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 font-semibold text-slate-700">
                      No participants found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500">
            Page {pagination.page} of {Math.max(1, pagination.totalPages)}
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  page: Math.max(1, previous.page - 1),
                }))
              }
              disabled={pagination.page <= 1 || loading}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  page: Math.min(
                    previous.totalPages,
                    previous.page + 1
                  ),
                }))
              }
              disabled={
                pagination.page >= pagination.totalPages || loading
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Registration Details Modal */}
      {selectedRegistration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Registration details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedRegistration.registrationId}
                </p>
              </div>

              <button
                onClick={() => setSelectedRegistration(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Participant name</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedRegistration.participantName}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Status</p>
                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(selectedRegistration.status)}`}
                  >
                    {selectedRegistration.status}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs text-slate-500">
                    <Mail size={14} /> Email
                  </p>
                  <p className="mt-1 break-all text-sm font-medium text-slate-800">
                    {selectedRegistration.participantEmail || '—'}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs text-slate-500">
                    <Phone size={14} /> Phone
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {selectedRegistration.participantPhone || '—'}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs text-slate-500">
                    <Ticket size={14} /> Ticket category
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {selectedRegistration.ticketCategoryId?.name || '—'}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={14} /> Registration date
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(selectedRegistration.createdAt)}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-slate-800">
                  Additional form responses
                </h3>

                {Object.keys(formResponses).length > 0 ? (
                  <div className="space-y-2">
                    {Object.entries(formResponses).map(([key, value]) => (
                      <div
                        key={key}
                        className="rounded-xl border border-slate-100 p-3"
                      >
                        <p className="text-xs font-medium text-slate-500">
                          {key.replace(/_/g, ' ')}
                        </p>
                        <p className="mt-1 break-words text-sm text-slate-800">
                          {Array.isArray(value)
                            ? value.join(', ')
                            : String(value ?? '—')}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    No additional responses.
                  </p>
                )}
              </div>

              {selectedRegistration.status === 'confirmed' && (
                <button
                  onClick={() =>
                    handleCancel(selectedRegistration.registrationId)
                  }
                  disabled={actionLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <UserX size={17} />
                  {actionLoading
                    ? 'Cancelling...'
                    : 'Cancel registration'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
