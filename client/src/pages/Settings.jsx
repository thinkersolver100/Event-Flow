
import { Building2, Mail, Phone, ShieldCheck, Settings as SettingsIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { organization } = useAuth();

  const details = [
    {
      label: 'Organization Name',
      value: organization?.organizationName || organization?.name || 'Not available',
      icon: Building2,
    },
    {
      label: 'Email Address',
      value: organization?.email || 'Not available',
      icon: Mail,
    },
    {
      label: 'Phone Number',
      value: organization?.phone || 'Not available',
      icon: Phone,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <SettingsIcon size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your organization profile and account information.
            </p>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Organization Profile
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your registered organization information.
          </p>
        </div>

        <div className="space-y-5">
          {details.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center gap-4 border-b border-slate-100 pb-5 last:border-0 last:pb-0"
            >
              <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                <Icon size={20} />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  {label}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">
              Account Security
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Your organization dashboard is protected by authentication.
              Only logged-in organization members can access protected
              management pages.
            </p>
            <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Authenticated session
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
