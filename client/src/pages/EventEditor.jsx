
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  CalendarDays,
  Palette,
  Eye,
  Plus,
  Trash2,
  ClipboardList,
  ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const sectionTypes = [
  'about',
  'schedule',
  'speakers',
  'sponsors',
  'venue',
  'faqs',
  'contact',
];

const fieldTypes = [
  'text',
  'textarea',
  'email',
  'phone',
  'number',
  'dropdown',
  'radio',
  'checkbox',
  'date',
];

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

const initialLandingPage = {
  heading: '',
  subheading: '',
  highlights: [],
  sections: [],
  theme: {
    primaryColor: '#6366f1',
    secondaryColor: '#0f172a',
    fontFamily: 'Inter',
  },
};

const createField = (order) => ({
  label: 'New field',
  fieldName: `custom_field_${Date.now()}`,
  fieldType: 'text',
  isRequired: false,
  options: [],
  order,
});

export default function EventEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('details');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [landingPage, setLandingPage] = useState(initialLandingPage);
  const [registrationFields, setRegistrationFields] = useState([]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        const event = response.data.event;

        const dateValue = (value) => {
          if (!value) return '';
          return new Date(value).toISOString().slice(0, 10);
        };

        setForm({
          name: event.name || '',
          description: event.description || '',
          category: event.category || '',
          startDate: dateValue(event.startDate),
          endDate: dateValue(event.endDate),
          startTime: event.startTime || '',
          endTime: event.endTime || '',
          eventType: event.eventType || 'offline',
          venue: event.venue || '',
          onlineLink: event.onlineLink || '',
          organizerName: event.organizerName || '',
          contactEmail: event.contactEmail || '',
          contactPhone: event.contactPhone || '',
          bannerImage: event.bannerImage || '',
        });

        setLandingPage({
          heading: event.landingPage?.heading || '',
          subheading: event.landingPage?.subheading || '',
          highlights: event.landingPage?.highlights || [],
          sections: event.landingPage?.sections || [],
          theme: {
            primaryColor:
              event.landingPage?.theme?.primaryColor || '#6366f1',
            secondaryColor:
              event.landingPage?.theme?.secondaryColor || '#0f172a',
            fontFamily:
              event.landingPage?.theme?.fontFamily || 'Inter',
          },
        });

        setRegistrationFields(
          (event.registrationForm?.fields || [])
            .map((field, index) => ({
              label: field.label || '',
              fieldName: field.fieldName || `custom_field_${index + 1}`,
              fieldType: field.fieldType || 'text',
              isRequired: Boolean(field.isRequired),
              options: field.options || [],
              order: field.order ?? index,
            }))
            .sort((a, b) => a.order - b.order)
        );
      } catch (error) {
        toast.error(
          error.response?.data?.message || 'Unable to load event'
        );
        navigate('/events');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateLandingField = (field, value) => {
    setLandingPage((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateTheme = (field, value) => {
    setLandingPage((previous) => ({
      ...previous,
      theme: {
        ...previous.theme,
        [field]: value,
      },
    }));
  };

  const addHighlight = () => {
    updateLandingField('highlights', [
      ...landingPage.highlights,
      '',
    ]);
  };

  const updateHighlight = (index, value) => {
    const updated = [...landingPage.highlights];
    updated[index] = value;
    updateLandingField('highlights', updated);
  };

  const removeHighlight = (index) => {
    updateLandingField(
      'highlights',
      landingPage.highlights.filter((_, i) => i !== index)
    );
  };

  const addSection = (type) => {
    if (
      landingPage.sections.some(
        (section) => section.sectionType === type
      )
    ) {
      toast.error('This section already exists');
      return;
    }

    updateLandingField('sections', [
      ...landingPage.sections,
      {
        sectionType: type,
        title: type.charAt(0).toUpperCase() + type.slice(1),
        content: '',
        isVisible: true,
        order: landingPage.sections.length,
      },
    ]);
  };

  const updateSection = (index, field, value) => {
    const updated = [...landingPage.sections];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    updateLandingField('sections', updated);
  };

  const removeSection = (index) => {
    updateLandingField(
      'sections',
      landingPage.sections.filter((_, i) => i !== index)
    );
  };

  // REGISTRATION FORM BUILDER

  const addRegistrationField = () => {
    setRegistrationFields((previous) => [
      ...previous,
      createField(previous.length),
    ]);
  };

  const updateRegistrationField = (index, key, value) => {
    setRegistrationFields((previous) =>
      previous.map((field, i) =>
        i === index ? { ...field, [key]: value } : field
      )
    );
  };

  const removeRegistrationField = (index) => {
    setRegistrationFields((previous) =>
      previous
        .filter((_, i) => i !== index)
        .map((field, i) => ({ ...field, order: i }))
    );
  };

  const moveRegistrationField = (index, direction) => {
    setRegistrationFields((previous) => {
      const updated = [...previous];
      const targetIndex = index + direction;

      if (targetIndex < 0 || targetIndex >= updated.length) {
        return previous;
      }

      [updated[index], updated[targetIndex]] = [
        updated[targetIndex],
        updated[index],
      ];

      return updated.map((field, i) => ({
        ...field,
        order: i,
      }));
    });
  };

  const updateFieldOptions = (index, value) => {
    updateRegistrationField(
      index,
      'options',
      value.split('\n').map((option) => option.trim()).filter(Boolean)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.endDate < form.startDate) {
      toast.error('End date cannot be before start date');
      setActiveTab('details');
      return;
    }

    if (
      form.endDate === form.startDate &&
      form.endTime <= form.startTime
    ) {
      toast.error('End time must be later than start time');
      setActiveTab('details');
      return;
    }

    if (
      form.eventType === 'offline' &&
      !form.venue.trim()
    ) {
      toast.error('Please enter the event venue');
      setActiveTab('details');
      return;
    }

    if (
      form.eventType === 'online' &&
      !form.onlineLink.trim()
    ) {
      toast.error('Please enter the online meeting link');
      setActiveTab('details');
      return;
    }

    // Validate registration form fields.
    const fieldNames = registrationFields.map((field) =>
      field.fieldName.trim()
    );

    if (fieldNames.some((name) => !name)) {
      toast.error('Every registration field needs a field name');
      setActiveTab('registration');
      return;
    }

    if (new Set(fieldNames).size !== fieldNames.length) {
      toast.error('Registration field names must be unique');
      setActiveTab('registration');
      return;
    }

    for (const field of registrationFields) {
      if (!field.label.trim()) {
        toast.error('Every registration field needs a label');
        setActiveTab('registration');
        return;
      }

      if (
        ['dropdown', 'radio', 'checkbox'].includes(field.fieldType) &&
        (!field.options || field.options.length === 0)
      ) {
        toast.error(`Add at least one option for "${field.label}"`);
        setActiveTab('registration');
        return;
      }
    }

    try {
      setSaving(true);

      const cleanedLandingPage = {
        ...landingPage,
        highlights: landingPage.highlights
          .map((item) => item.trim())
          .filter(Boolean),
        sections: landingPage.sections.map((section, index) => ({
          ...section,
          order: index,
        })),
      };

      const cleanedRegistrationFields = registrationFields.map(
        (field, index) => ({
          label: field.label.trim(),
          fieldName: field.fieldName.trim(),
          fieldType: field.fieldType,
          isRequired: Boolean(field.isRequired),
          options: ['dropdown', 'radio', 'checkbox'].includes(
            field.fieldType
          )
            ? field.options
            : [],
          order: index,
        })
      );

      await api.put(`/events/${id}`, {
        ...form,
        venue: form.eventType === 'offline' ? form.venue : '',
        onlineLink: form.eventType === 'online' ? form.onlineLink : '',
        landingPage: cleanedLandingPage,
        registrationForm: {
          fields: cleanedRegistrationFields,
        },
      });

      toast.success('Event updated successfully');
      navigate('/events');
    } catch (error) {
      toast.error(
        error.response?.data?.errors?.[0]?.message ||
        error.response?.data?.message ||
        'Unable to update event'
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';

  const labelClass = 'text-sm font-semibold text-slate-700';

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to events
      </Link>

      <div>
        <p className="text-sm font-semibold text-indigo-600">
          EVENT MANAGEMENT
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Edit event
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage event details, customize your landing page, and build
          your participant registration form.
        </p>
      </div>

      {/* EDITOR TABS */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2">
        <button
          type="button"
          onClick={() => setActiveTab('details')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
            activeTab === 'details'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CalendarDays size={17} />
          Event Details
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('landing')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
            activeTab === 'landing'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Palette size={17} />
          Landing Page Builder
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('registration')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
            activeTab === 'registration'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ClipboardList size={17} />
          Registration Form
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
            {registrationFields.length}
          </span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* EVENT DETAILS TAB */}
        {activeTab === 'details' && (
          <>
            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold text-slate-900">
                Basic information
              </h2>

              <div>
                <label className={labelClass}>Event name *</label>
                <input
                  required
                  maxLength={150}
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Description *</label>
                <textarea
                  required
                  rows={4}
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Category *</label>
                <input
                  required
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass}
                />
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
            </section>

            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold text-slate-900">
                Date and time
              </h2>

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
                    min={form.startDate || undefined}
                    name="endDate"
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

            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold text-slate-900">
                Event format
              </h2>

              <div className="flex flex-wrap gap-3">
                {['offline', 'online'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() =>
                      setForm((previous) => ({
                        ...previous,
                        eventType: type,
                      }))
                    }
                    className={`rounded-xl border px-5 py-3 text-sm font-semibold ${
                      form.eventType === type
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    {type === 'offline' ? 'In person' : 'Online'}
                  </button>
                ))}
              </div>

              {form.eventType === 'offline' ? (
                <div>
                  <label className={labelClass}>Venue *</label>
                  <input
                    required
                    name="venue"
                    value={form.venue}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              ) : (
                <div>
                  <label className={labelClass}>
                    Online meeting link *
                  </label>
                  <input
                    required
                    type="url"
                    name="onlineLink"
                    value={form.onlineLink}
                    onChange={handleChange}
                    placeholder="https://meet.example.com"
                    className={inputClass}
                  />
                </div>
              )}
            </section>

            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold text-slate-900">
                Organizer details
              </h2>

              <div>
                <label className={labelClass}>Organizer name *</label>
                <input
                  required
                  name="organizerName"
                  value={form.organizerName}
                  onChange={handleChange}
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
                  className={inputClass}
                />
              </div>
            </section>
          </>
        )}

        {/* LANDING PAGE BUILDER TAB */}
        {activeTab === 'landing' && (
          <div className="space-y-6">
            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Hero section
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Customize the first thing visitors see.
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Landing page heading
                </label>
                <input
                  value={landingPage.heading}
                  onChange={(e) =>
                    updateLandingField('heading', e.target.value)
                  }
                  placeholder="Build the Future with AI"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Subheading</label>
                <textarea
                  rows={3}
                  value={landingPage.subheading}
                  onChange={(e) =>
                    updateLandingField('subheading', e.target.value)
                  }
                  placeholder="A short introduction to your event..."
                  className={inputClass}
                />
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Event highlights
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Add the important attractions of your event.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addHighlight}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  <Plus size={16} />
                  Add highlight
                </button>
              </div>

              {landingPage.highlights.map((highlight, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    value={highlight}
                    onChange={(e) =>
                      updateHighlight(index, e.target.value)
                    }
                    placeholder="e.g. Expert-led sessions"
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => removeHighlight(index)}
                    className="rounded-lg p-3 text-red-500 hover:bg-red-50"
                    aria-label="Remove highlight"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}

              {landingPage.highlights.length === 0 && (
                <p className="text-sm text-slate-400">
                  No highlights added yet.
                </p>
              )}
            </section>

            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Landing page sections
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add sections to describe your event in detail.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {sectionTypes.map((type) => {
                  const exists = landingPage.sections.some(
                    (section) => section.sectionType === type
                  );

                  return (
                    <button
                      key={type}
                      type="button"
                      disabled={exists}
                      onClick={() => addSection(type)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold capitalize text-slate-600 hover:border-indigo-400 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      + {type}
                    </button>
                  );
                })}
              </div>

              {landingPage.sections.map((section, index) => (
                <div
                  key={section.sectionType}
                  className="space-y-4 rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold capitalize text-slate-800">
                      {section.sectionType} section
                    </h3>

                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 text-xs text-slate-600">
                        <input
                          type="checkbox"
                          checked={section.isVisible !== false}
                          onChange={(e) =>
                            updateSection(
                              index,
                              'isVisible',
                              e.target.checked
                            )
                          }
                        />
                        Visible
                      </label>

                      <button
                        type="button"
                        onClick={() => removeSection(index)}
                        className="text-xs font-semibold text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Section title</label>
                    <input
                      value={section.title || ''}
                      onChange={(e) =>
                        updateSection(index, 'title', e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Section content</label>
                    <textarea
                      rows={4}
                      value={section.content || ''}
                      onChange={(e) =>
                        updateSection(index, 'content', e.target.value)
                      }
                      placeholder={`Write your ${section.sectionType} content...`}
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}

              {landingPage.sections.length === 0 && (
                <p className="text-sm text-slate-400">
                  No sections added yet. Choose a section above.
                </p>
              )}
            </section>

            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Theme customization
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose your event page colors and typography.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Primary color</label>
                  <div className="mt-2 flex items-center gap-3">
                    <input
                      type="color"
                      value={landingPage.theme.primaryColor}
                      onChange={(e) =>
                        updateTheme('primaryColor', e.target.value)
                      }
                      className="h-11 w-16 cursor-pointer rounded-lg border border-slate-200"
                    />
                    <span className="text-sm text-slate-500">
                      {landingPage.theme.primaryColor}
                    </span>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Secondary color</label>
                  <div className="mt-2 flex items-center gap-3">
                    <input
                      type="color"
                      value={landingPage.theme.secondaryColor}
                      onChange={(e) =>
                        updateTheme('secondaryColor', e.target.value)
                      }
                      className="h-11 w-16 cursor-pointer rounded-lg border border-slate-200"
                    />
                    <span className="text-sm text-slate-500">
                      {landingPage.theme.secondaryColor}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className={labelClass}>Font family</label>
                <select
                  value={landingPage.theme.fontFamily}
                  onChange={(e) =>
                    updateTheme('fontFamily', e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="Inter">Inter</option>
                  <option value="Roboto">Roboto</option>
                  <option value="Poppins">Poppins</option>
                  <option value="Arial">Arial</option>
                  <option value="Georgia">Georgia</option>
                </select>
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <Eye size={19} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900">
                  Live landing page preview
                </h2>
              </div>

              <div
                className="overflow-hidden rounded-2xl p-7 text-white sm:p-10"
                style={{
                  backgroundColor: landingPage.theme.secondaryColor,
                  fontFamily: landingPage.theme.fontFamily,
                }}
              >
                <span
                  className="inline-block rounded-lg px-3 py-1.5 text-xs font-semibold"
                  style={{
                    backgroundColor: landingPage.theme.primaryColor,
                  }}
                >
                  EVENT PREVIEW
                </span>

                <h2 className="mt-5 text-2xl font-bold sm:text-4xl">
                  {landingPage.heading || form.name || 'Your event heading'}
                </h2>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">
                  {landingPage.subheading ||
                    form.description ||
                    'Your event introduction will appear here.'}
                </p>

               <div className="mt-6 flex flex-col items-start gap-3">
                  {landingPage.highlights
                    .filter((item) => item.trim())
                    .map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex w-fit rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm"
                        style={{
                          backgroundColor: landingPage.theme.primaryColor,
                        }}
                      >
                        {item}
                      </span>
                    ))}
                </div>

                <div className="mt-8 space-y-3">
                  {landingPage.sections
                    .filter((section) => section.isVisible !== false)
                    .map((section) => (
                      <div
                        key={section.sectionType}
                        className="rounded-xl border border-white/10 bg-white/5 p-4"
                      >
                        <h3 className="font-semibold">
                          {section.title}
                        </h3>
                        <p className="mt-2 whitespace-pre-line text-sm text-white/70">
                          {section.content || 'Section content will appear here.'}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* REGISTRATION FORM BUILDER TAB */}
        {activeTab === 'registration' && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Registration form fields
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Create the questions participants must answer when
                    registering for your event.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addRegistrationField}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus size={17} />
                  Add field
                </button>
              </div>

              <div className="mt-5 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-800">
                <strong>Tip:</strong> Use a unique field name for each
                question. Dropdown, radio, and checkbox fields need
                options, with one option per line.
              </div>

              <div className="mt-6 space-y-5">
                {registrationFields.map((field, index) => (
                  <div
                    key={`${field.fieldName}-${index}`}
                    className="space-y-4 rounded-xl border border-slate-200 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-700">
                          {index + 1}
                        </span>
                        <h3 className="font-semibold text-slate-800">
                          Registration field
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => moveRegistrationField(index, -1)}
                          disabled={index === 0}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                          aria-label="Move field up"
                        >
                          ↑
                        </button>

                        <button
                          type="button"
                          onClick={() => moveRegistrationField(index, 1)}
                          disabled={index === registrationFields.length - 1}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                          aria-label="Move field down"
                        >
                          ↓
                        </button>

                        <button
                          type="button"
                          onClick={() => removeRegistrationField(index)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          aria-label="Remove registration field"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Field label *
                        </label>
                        <input
                          required
                          value={field.label}
                          onChange={(e) =>
                            updateRegistrationField(
                              index,
                              'label',
                              e.target.value
                            )
                          }
                          placeholder="e.g. Your full name"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Field name *
                        </label>
                        <input
                          required
                          value={field.fieldName}
                          onChange={(e) =>
                            updateRegistrationField(
                              index,
                              'fieldName',
                              e.target.value
                                .toLowerCase()
                                .replace(/[^a-z0-9_]/g, '_')
                            )
                          }
                          placeholder="e.g. full_name"
                          className={inputClass}
                        />
                        <p className="mt-1 text-xs text-slate-400">
                          Use letters, numbers, and underscores.
                        </p>
                      </div>

                      <div>
                        <label className={labelClass}>
                          Field type *
                        </label>
                        <div className="relative">
                          <select
                            value={field.fieldType}
                            onChange={(e) =>
                              updateRegistrationField(
                                index,
                                'fieldType',
                                e.target.value
                              )
                            }
                            className={inputClass}
                          >
                            {fieldTypes.map((type) => (
                              <option key={type} value={type}>
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-4 top-6 text-slate-400"
                          />
                        </div>
                      </div>

                      <div className="flex items-end">
                        <label className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={Boolean(field.isRequired)}
                            onChange={(e) =>
                              updateRegistrationField(
                                index,
                                'isRequired',
                                e.target.checked
                              )
                            }
                            className="h-4 w-4 accent-indigo-600"
                          />
                          Required field
                        </label>
                      </div>
                    </div>

                    {['dropdown', 'radio', 'checkbox'].includes(
                      field.fieldType
                    ) && (
                      <div>
                        <label className={labelClass}>
                          Options *
                        </label>
                        <textarea
                          rows={4}
                          value={(field.options || []).join('\n')}
                          onChange={(e) =>
                            updateFieldOptions(index, e.target.value)
                          }
                          placeholder={'Student\nWorking Professional\nOther'}
                          className={inputClass}
                        />
                        <p className="mt-1 text-xs text-slate-400">
                          Enter one option per line.
                        </p>
                      </div>
                    )}
                  </div>
                ))}

                {registrationFields.length === 0 && (
                  <div className="rounded-xl border-2 border-dashed border-slate-200 px-5 py-12 text-center">
                    <ClipboardList
                      size={32}
                      className="mx-auto text-slate-300"
                    />
                    <h3 className="mt-3 font-semibold text-slate-700">
                      No registration fields yet
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Add fields to start building your participant form.
                    </p>
                    <button
                      type="button"
                      onClick={addRegistrationField}
                      className="mt-4 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Add your first field
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* REGISTRATION FORM PREVIEW */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <Eye size={19} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900">
                  Registration form preview
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                This is how the questions will appear to participants.
              </p>

              <div className="mt-5 rounded-2xl bg-slate-50 p-5 sm:p-7">
                <h3 className="text-xl font-bold text-slate-900">
                  {form.name || 'Event registration'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Please complete the form below to register.
                </p>

                {registrationFields.length === 0 ? (
                  <p className="mt-6 text-sm text-slate-400">
                    Your registration form preview will appear here.
                  </p>
                ) : (
                  <div className="mt-6 space-y-5">
                    {registrationFields.map((field, index) => (
                      <div key={`${field.fieldName}-preview-${index}`}>
                        <label className="text-sm font-semibold text-slate-700">
                          {field.label || 'Untitled field'}
                          {field.isRequired && (
                            <span className="ml-1 text-red-500">*</span>
                          )}
                        </label>

                        {field.fieldType === 'textarea' ? (
                          <textarea
                            disabled
                            rows={3}
                            placeholder="Your answer..."
                            className={inputClass}
                          />
                        ) : field.fieldType === 'dropdown' ? (
                          <select disabled className={inputClass}>
                            <option>Select an option</option>
                            {(field.options || []).map((option, i) => (
                              <option key={i}>{option}</option>
                            ))}
                          </select>
                        ) : ['radio', 'checkbox'].includes(
                            field.fieldType
                          ) ? (
                          <div className="mt-3 space-y-2">
                            {(field.options || []).map((option, i) => (
                              <label
                                key={i}
                                className="flex items-center gap-2 text-sm text-slate-600"
                              >
                                <input
                                  disabled
                                  type={
                                    field.fieldType === 'radio'
                                      ? 'radio'
                                      : 'checkbox'
                                  }
                                />
                                {option}
                              </label>
                            ))}
                          </div>
                        ) : (
                          <input
                            disabled
                            type={
                              field.fieldType === 'phone'
                                ? 'tel'
                                : field.fieldType === 'email'
                                  ? 'email'
                                  : field.fieldType
                            }
                            placeholder="Your answer..."
                            className={inputClass}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  disabled
                  className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white opacity-60"
                >
                  Register for event
                </button>
                <p className="mt-2 text-xs text-slate-400">
                  Preview only. Participants will submit the actual form
                  through the public event page.
                </p>
              </div>
            </section>
          </div>
        )}

        {/* SAVE CONTROLS */}
        <div className="sticky bottom-3 z-10 flex flex-col-reverse justify-end gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:flex-row">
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
            {saving ? 'Saving changes...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
