
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CalendarDays,
  MapPin,
  Monitor,
  Ticket,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function PublicEvent() {
  const { slug } = useParams();

  const [event, setEvent] = useState(null);
  const [ticketCategories, setTicketCategories] = useState([]);
  const [formFields, setFormFields] = useState([]);
  const [formData, setFormData] = useState({});
  const [ticketCategoryId, setTicketCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [registrationResult, setRegistrationResult] = useState(null);

  useEffect(() => {
    const fetchPublicEvent = async () => {
      try {
        const response = await api.get(`/registrations/public/${slug}`);
        const data = response.data;

        const eventData = data.event || data;
        const categories =
          data.ticketCategories || eventData.ticketCategories || [];
        const fields =
          data.registrationForm?.fields ||
          eventData.registrationForm?.fields ||
          [];

        setEvent(eventData);

        setTicketCategories(
          categories.filter(
            (category) =>
              category.isActive && category.remainingSeats > 0
          )
        );

        setFormFields(
          [...fields].sort(
            (a, b) => (a.order || 0) - (b.order || 0)
          )
        );

        const firstAvailable = categories.find(
          (category) =>
            category.isActive && category.remainingSeats > 0
        );

        if (firstAvailable) {
          setTicketCategoryId(firstAvailable._id);
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            'Unable to load this event'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPublicEvent();
  }, [slug]);

  const landingPage = event?.landingPage || {};
  const theme = landingPage.theme || {};
  const primaryColor = theme.primaryColor || '#4f46e5';

  const updateField = (fieldName, value) => {
    setFormData((previous) => ({
      ...previous,
      [fieldName]: value,
    }));
  };

  const selectedCategory = useMemo(
    () =>
      ticketCategories.find(
        (category) => category._id === ticketCategoryId
      ),
    [ticketCategories, ticketCategoryId]
  );

  const getFieldType = (field) => {
    const type = String(field.fieldType || 'text').toLowerCase();

    if (type === 'dropdown' || type === 'select') return 'select';
    if (type === 'phone') return 'tel';
    if (type === 'textarea') return 'textarea';

    if (
      ['text', 'email', 'number', 'date', 'tel'].includes(type)
    ) {
      return type;
    }

    return 'text';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!ticketCategoryId) {
      toast.error('Please select an available ticket category');
      return;
    }

    const nameField = formFields.find(
      (field) =>
        field.fieldName === 'full_name' ||
        /full.?name|participant.?name/i.test(field.label || '')
    );

    const emailField = formFields.find(
      (field) =>
        field.fieldName === 'email_address' ||
        field.fieldName === 'email' ||
        /email/i.test(field.label || '')
    );

    const phoneField = formFields.find(
      (field) =>
        field.fieldName === 'phone_number' ||
        field.fieldName === 'phone' ||
        /phone|mobile/i.test(field.label || '')
    );

    const participantName = nameField
      ? formData[nameField.fieldName]
      : '';

    const email = emailField
      ? formData[emailField.fieldName]
      : '';

    const phone = phoneField
      ? formData[phoneField.fieldName]
      : '';

    if (!participantName || !email || !phone) {
      toast.error('Name, email, and phone fields are required');
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post(
        `/registrations/${event._id}`,
        {
          ticketCategoryId,
          participantName,
          participantEmail: email,
          participantPhone: phone,
          formResponses: formData,
        }
      );

      const result =
        response.data.registration ||
        response.data.data?.registration ||
        response.data;

      setRegistrationResult(result);
      toast.success('Registration successful!');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Registration failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <AlertCircle
            className="mx-auto text-red-500"
            size={42}
          />

          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Event not found
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            This event may not exist or may no longer be available.
          </p>

          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (registrationResult) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2
              size={36}
              className="text-emerald-600"
            />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Registration successful!
          </h1>

          <p className="mt-2 text-slate-500">
            Your seat for {event.name} has been registered.
          </p>

          <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-left">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Registration ID
            </p>

            <p className="mt-2 break-all text-lg font-bold text-indigo-600">
              {registrationResult.registrationId ||
                registrationResult.registration?.registrationId ||
                'Registration confirmed'}
            </p>

            <p className="mt-4 text-sm text-slate-600">
              Participant:{' '}
              {registrationResult.participantName ||
                formData.full_name}
            </p>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Please save your registration ID for future reference.
          </p>

          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER */}
      <header
        className="px-5 py-5 text-white"
        style={{ backgroundColor: primaryColor }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <span className="text-xl font-bold">EventFlow</span>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm font-medium text-white/80 sm:block">
              Event Registration
            </span>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/25"
            >
              <ArrowLeft size={16} />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        {/* EVENT INFORMATION */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
          {event.bannerImage && (
            <img
              src={event.bannerImage}
              alt={event.name}
              className="h-64 w-full object-cover md:h-96"
            />
          )}

          <div className="p-6 md:p-10">
            <p
              className="text-sm font-bold uppercase tracking-wider"
              style={{ color: primaryColor }}
            >
              {event.category}
            </p>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 md:text-5xl">
              {landingPage.heading || event.name}
            </h1>

            {(landingPage.subheading || event.description) && (
              <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600">
                {landingPage.subheading || event.description}
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-5 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <CalendarDays
                  size={18}
                  style={{ color: primaryColor }}
                />

                {new Date(event.startDate).toLocaleDateString(
                  'en-IN',
                  {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  }
                )}
              </span>

              <span className="flex items-center gap-2">
                {event.eventType === 'online' ? (
                  <Monitor
                    size={18}
                    style={{ color: primaryColor }}
                  />
                ) : (
                  <MapPin
                    size={18}
                    style={{ color: primaryColor }}
                  />
                )}

                {event.eventType === 'online'
                  ? 'Online Event'
                  : event.venue || 'Venue to be announced'}
              </span>
            </div>

            {/* EVENT HIGHLIGHTS */}
            {landingPage.highlights?.length > 0 && (
              <div className="mt-9">
                <h2 className="text-xl font-bold text-slate-900">
                  Event Highlights
                </h2>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {landingPage.highlights.map((highlight, index) => (
                    <div
                      key={index}
                      className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700"
                    >
                      {highlight}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* TICKETS AND REGISTRATION */}
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          {/* AVAILABLE TICKETS */}
          <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: primaryColor }}
              >
                <Ticket size={21} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Available Tickets
                </h2>

                <p className="text-sm text-slate-500">
                  Choose your ticket category.
                </p>
              </div>
            </div>

            {ticketCategories.length === 0 ? (
              <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                No tickets are currently available for registration.
              </p>
            ) : (
              <div className="mt-6 space-y-3">
                {ticketCategories.map((category) => (
                  <label
                    key={category._id}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                      ticketCategoryId === category._id
                        ? 'border-indigo-400 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="ticketCategory"
                      value={category._id}
                      checked={ticketCategoryId === category._id}
                      onChange={() =>
                        setTicketCategoryId(category._id)
                      }
                      className="mt-1"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900">
                        {category.name}
                      </p>

                      {category.description && (
                        <p className="mt-1 text-sm text-slate-500">
                          {category.description}
                        </p>
                      )}

                      <p className="mt-2 text-xs font-medium text-emerald-700">
                        {category.remainingSeats} seats remaining
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* REGISTRATION FORM */}
          <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Register for this Event
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Fill in your details to reserve your seat.
            </p>

            {ticketCategories.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">
                Registration is currently unavailable.
              </p>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-6 space-y-5"
              >
                {formFields.map((field) => {
                  const type = getFieldType(field);
                  const fieldName = field.fieldName;

                  return (
                    <div key={fieldName}>
                      <label
                        htmlFor={fieldName}
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        {field.label}

                        {field.isRequired && (
                          <span className="ml-1 text-red-500">*</span>
                        )}
                      </label>

                      {type === 'textarea' ? (
                        <textarea
                          id={fieldName}
                          required={field.isRequired}
                          value={formData[fieldName] || ''}
                          onChange={(e) =>
                            updateField(fieldName, e.target.value)
                          }
                          rows={4}
                          placeholder={`Enter ${field.label.toLowerCase()}`}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                        />
                      ) : type === 'select' ? (
                        <select
                          id={fieldName}
                          required={field.isRequired}
                          value={formData[fieldName] || ''}
                          onChange={(e) =>
                            updateField(fieldName, e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400"
                        >
                          <option value="">Select an option</option>

                          {(field.options || []).map(
                            (option, index) => (
                              <option key={index} value={option}>
                                {option}
                              </option>
                            )
                          )}
                        </select>
                      ) : (
                        <input
                          id={fieldName}
                          type={type}
                          required={field.isRequired}
                          value={formData[fieldName] || ''}
                          onChange={(e) =>
                            updateField(fieldName, e.target.value)
                          }
                          placeholder={`Enter ${field.label.toLowerCase()}`}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                        />
                      )}
                    </div>
                  );
                })}

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Selected ticket
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedCategory?.name || 'Select a ticket'}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !ticketCategoryId}
                  className="w-full rounded-xl px-5 py-3.5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ backgroundColor: primaryColor }}
                >
                  {submitting
                    ? 'Submitting Registration...'
                    : 'Complete Registration'}
                </button>
              </form>
            )}
          </section>
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-slate-400">
        Powered by EventFlow
      </footer>
    </div>
  );
}
