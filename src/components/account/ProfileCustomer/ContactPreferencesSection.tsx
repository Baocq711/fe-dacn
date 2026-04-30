'use client';

import { useState } from 'react';

const ContactPreferencesSection = () => {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);

  return (
    <div className='mt-8 border-t pt-6'>
      <h2 className='mt-2 mb-4 text-2xl font-semibold'>
        Contact & Preferences
      </h2>

      <div className='space-y-4'>
        <h4 className='text-lg font-medium text-gray-700'>
          Communication Preferences
        </h4>

        <PreferenceToggleRow
          label='Email Notifications'
          checked={emailNotifications}
          onToggle={() => setEmailNotifications((prev) => !prev)}
        />

        <PreferenceToggleRow
          label='SMS Notifications'
          checked={smsNotifications}
          onToggle={() => setSmsNotifications((prev) => !prev)}
        />

        <PreferenceToggleRow
          label='Push Notifications'
          checked={pushNotifications}
          onToggle={() => setPushNotifications((prev) => !prev)}
        />
      </div>
    </div>
  );
};

interface PreferenceToggleRowProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

const PreferenceToggleRow = ({
  label,
  checked,
  onToggle,
}: PreferenceToggleRowProps) => {
  return (
    <div className='flex w-full items-center justify-between gap-4'>
      <p className='text-sm font-medium text-gray-600'>{label}</p>

      <button
        type='button'
        aria-pressed={checked}
        onClick={onToggle}
        className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 transition-colors ${
          checked ? 'bg-primary' : 'bg-gray-300'
        }`}
      >
        <div
          className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
};

export default ContactPreferencesSection;
