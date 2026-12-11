
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    organizationName: '',
    email: '',
    phone: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await register(form);
      toast.success('Organization registered successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/50 sm:p-10">
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-2 text-white">
            <CalendarDays size={24} />
          </div>
          <span className="text-xl font-bold text-slate-900">EventFlow</span>
        </div>

        <p className="text-sm font-semibold text-indigo-600">GET STARTED</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Create your organization
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Set up your workspace and start managing events.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {[
            { name: 'organizationName', label: 'Organization name', type: 'text', placeholder: 'Your organization' },
            { name: 'email', label: 'Work email', type: 'email', placeholder: 'you@company.com' },
            { name: 'phone', label: 'Phone number', type: 'tel', placeholder: '9876543210' },
            { name: 'password', label: 'Password', type: 'password', placeholder: 'Create a strong password' },
          ].map((field) => (
            <div key={field.name}>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                {field.label}
              </label>
              <input
                name={field.name}
                type={field.type}
                required
                minLength={field.name === 'password' ? 8 : undefined}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-slate-200 px-4 py-3.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create organization'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-indigo-600">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
