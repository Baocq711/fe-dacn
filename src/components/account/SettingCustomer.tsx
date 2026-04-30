'use client';

import { useState } from 'react';
import { Bell, Lock, LogOut, Mail, ShieldCheck } from 'lucide-react';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';

const activeSessions = [
  {
    id: '1',
    device: 'Chrome on Windows 10',
    location: 'New York, USA',
    lastActive: '2024-06-01 10:30 AM',
  },
];

const SettingCustomer = () => {
  const [orderEmailNotifications, setOrderEmailNotifications] = useState(true);
  const [promotionEmailNotifications, setPromotionEmailNotifications] =
    useState(false);
  const [securityEmailNotifications, setSecurityEmailNotifications] =
    useState(false);
  const [feedbackEmailNotifications, setFeedbackEmailNotifications] =
    useState(true);
  // const [orderSMSNotifications, setOrderSMSNotifications] = useState(false);
  // const [promotionSMSNotifications, setPromotionSMSNotifications] = useState(false);
  // const [securitySMSNotifications, setSecuritySMSNotifications] = useState(true);
  // const [feedbackSMSNotifications, setFeedbackSMSNotifications] = useState(false);
  const [consentToShareData, setConsentToShareData] = useState(false);
  const [personalizedCookiePreferences, setPersonalizedCookiePreferences] =
    useState(true);
  const [twoFactorAuthEnabled, setTwoFactorAuthEnabled] = useState(false);
  const [communicationPreferences, setCommunicationPreferences] =
    useState(false);

  const setAllEmailNotifications = (value: boolean) => {
    setOrderEmailNotifications(value);
    setPromotionEmailNotifications(value);
    setSecurityEmailNotifications(value);
    setFeedbackEmailNotifications(value);
  };
  // const setAllSMSNotifications = (value: boolean) => {
  //     setOrderSMSNotifications(value);
  //     setPromotionSMSNotifications(value);
  //     setSecuritySMSNotifications(value);
  //     setFeedbackSMSNotifications(value);
  // };

  return (
    <div className='ml-0 flex flex-col gap-6 rounded-xl bg-white p-5 shadow-md md:ml-4 lg:flex-row'>
      {/* left side */}
      <div className='h-full w-full lg:w-4/5 lg:border-r lg:pr-6'>
        <div className='mb-4'>
          <h1 className='text-2xl font-bold'>Settings</h1>
          <p className='text-gray-500'>
            Manage your account settings and preferences.
          </p>
        </div>
        {/* Notification */}
        <div className='mt-6 rounded-lg border p-6'>
          <h2 className='mb-4 flex items-center gap-2 text-xl font-semibold'>
            <Bell className='h-4 w-4' />
            Notification Preferences
          </h2>
          <p className='mb-4 text-gray-600'>
            Manage how you receive alerts and updates.
          </p>
          <div className='mb-6 flex w-full items-center justify-between gap-4'>
            <p className='text-sm font-medium text-gray-600'>
              Enable all Email Notifications
            </p>
            {/* toggle button */}
            <button
              onClick={() =>
                setAllEmailNotifications(
                  !(
                    orderEmailNotifications &&
                    promotionEmailNotifications &&
                    securityEmailNotifications &&
                    feedbackEmailNotifications
                  ),
                )
              }
              className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${orderEmailNotifications && promotionEmailNotifications && securityEmailNotifications && feedbackEmailNotifications ? 'bg-primary' : 'bg-gray-300'}`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${orderEmailNotifications && promotionEmailNotifications && securityEmailNotifications && feedbackEmailNotifications ? 'translate-x-6' : 'translate-x-0'}`}
              />
            </button>
          </div>

          <div className='space-y-4'>
            <div className='mt-3'>
              <div className='mb-4 flex items-center gap-2'>
                {/* <p className="text-sm text-gray-600 mb-4">Choose which email notifications you'd like to receive.</p> */}
                <div className='flex w-full items-center justify-start gap-4'>
                  <h3 className='text-lg font-medium'>Email Notifications</h3>
                </div>
              </div>

              {/* toggle buttons */}
              <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'>
                <div className='flex w-full items-center justify-between gap-4'>
                  <p className='text-sm font-medium text-gray-600'>Orders</p>
                  {/* toggle button */}
                  <button
                    onClick={() => setOrderEmailNotifications((prev) => !prev)}
                    className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${orderEmailNotifications ? 'bg-primary' : 'bg-gray-300'}`}
                  >
                    <div
                      className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${orderEmailNotifications ? 'translate-x-6' : 'translate-x-0'}`}
                    />
                  </button>
                </div>
                <div className='flex w-full items-center justify-between gap-4'>
                  <p className='text-sm font-medium text-gray-600'>
                    Promotions
                  </p>
                  {/* toggle button */}
                  <button
                    onClick={() =>
                      setPromotionEmailNotifications((prev) => !prev)
                    }
                    className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${promotionEmailNotifications ? 'bg-primary' : 'bg-gray-300'}`}
                  >
                    <div
                      className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${promotionEmailNotifications ? 'translate-x-6' : 'translate-x-0'}`}
                    />
                  </button>
                </div>
                <div className='flex w-full items-center justify-between gap-4'>
                  <p className='text-sm font-medium text-gray-600'>Security</p>
                  {/* toggle button */}
                  <button
                    onClick={() =>
                      setSecurityEmailNotifications((prev) => !prev)
                    }
                    className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${securityEmailNotifications ? 'bg-primary' : 'bg-gray-300'}`}
                  >
                    <div
                      className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${securityEmailNotifications ? 'translate-x-6' : 'translate-x-0'}`}
                    />
                  </button>
                </div>
                <div className='flex w-full items-center justify-between gap-4'>
                  <p className='text-sm font-medium text-gray-600'>Feedback</p>
                  {/* toggle button */}
                  <button
                    onClick={() =>
                      setFeedbackEmailNotifications((prev) => !prev)
                    }
                    className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${feedbackEmailNotifications ? 'bg-primary' : 'bg-gray-300'}`}
                  >
                    <div
                      className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${feedbackEmailNotifications ? 'translate-x-6' : 'translate-x-0'}`}
                    />
                  </button>
                </div>
              </div>
            </div>
            {/* <div>
                            <div className="flex items-center gap-4 justify-start w-full">
                                    <h3 className="text-lg font-medium">SMS Notifications</h3>
                                    <p className="text-sm text-gray-600 font-medium">Enable All</p>
                                    <button
                                        onClick={() => setAllSMSNotifications(!(orderSMSNotifications && promotionSMSNotifications && securitySMSNotifications && feedbackSMSNotifications))}
                                        className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${orderSMSNotifications && promotionSMSNotifications && securitySMSNotifications && feedbackSMSNotifications ? 'bg-primary' : 'bg-gray-300'}`}
                                    >
                                        <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${orderSMSNotifications && promotionSMSNotifications && securitySMSNotifications && feedbackSMSNotifications ? 'translate-x-6' : 'translate-x-0'}`} />
                                    </button>
                                </div>
                            <div className="flex flex-row gap-4">

                                <div className="flex items-center gap-4 justify-start w-full">
                                    <p className="text-sm text-gray-600 font-medium">Orders</p>
                                    <button
                                        onClick={() => setOrderSMSNotifications(prev => !prev)}
                                        className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${orderSMSNotifications ? 'bg-primary' : 'bg-gray-300'}`}
                                    >
                                        <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${orderSMSNotifications ? 'translate-x-6' : 'translate-x-0'}`} />
                                    </button>
                                </div>
                                <div className="flex items-center gap-4 justify-start w-full">
                                    <p className="text-sm text-gray-600 font-medium">Promotions</p>
                                    <button
                                        onClick={() => setPromotionSMSNotifications(prev => !prev)}
                                        className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${promotionSMSNotifications ? 'bg-primary' : 'bg-gray-300'}`}
                                    >
                                        <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${promotionSMSNotifications ? 'translate-x-6' : 'translate-x-0'}`} />
                                    </button>
                                </div>
                                <div className="flex items-center gap-4 justify-start w-full">
                                    <p className="text-sm text-gray-600 font-medium">Security</p>
                                    <button
                                        onClick={() => setSecuritySMSNotifications(prev => !prev)}
                                        className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${securitySMSNotifications ? 'bg-primary' : 'bg-gray-300'}`}
                                    >
                                        <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${securitySMSNotifications ? 'translate-x-6' : 'translate-x-0'}`} />
                                    </button>
                                </div>
                                <div className="flex items-center gap-4 justify-start w-full">
                                    <p className="text-sm text-gray-600 font-medium">Feedback</p>
                                    <button
                                        onClick={() => setFeedbackSMSNotifications(prev => !prev)}
                                        className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${feedbackSMSNotifications ? 'bg-primary' : 'bg-gray-300'}`}
                                    >
                                        <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${feedbackSMSNotifications ? 'translate-x-6' : 'translate-x-0'}`} />
                                    </button>
                                </div>
                            </div>
                    </div> */}
          </div>
        </div>
        {/* Privacy Settings */}
        <div className='mt-6 rounded-lg border p-6'>
          <h2 className='mb-4 flex items-center gap-2 text-xl font-semibold'>
            <ShieldCheck className='h-4 w-4' />
            Privacy Settings
          </h2>
          <p className='mb-4 text-gray-600'>
            Control your profile visibility and data sharing options.
          </p>
          <div className='flex w-full items-center justify-between gap-4'>
            <p className='text-sm font-medium text-gray-600'>
              Consent to share data for analytics
            </p>
            {/* toggle button */}
            <button
              onClick={() => setConsentToShareData((prev) => !prev)}
              className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${consentToShareData ? 'bg-primary' : 'bg-gray-300'}`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${consentToShareData ? 'translate-x-6' : 'translate-x-0'}`}
              />
            </button>
          </div>
          <div className='mt-4 flex w-full items-center justify-between gap-4'>
            <p className='text-sm font-medium text-gray-600'>
              Personalized cookie preferences
            </p>
            {/* toggle button */}
            <button
              onClick={() => setPersonalizedCookiePreferences((prev) => !prev)}
              className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${personalizedCookiePreferences ? 'bg-primary' : 'bg-gray-300'}`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${personalizedCookiePreferences ? 'translate-x-6' : 'translate-x-0'}`}
              />
            </button>
          </div>
        </div>

        {/* Security Settings */}
        <div className='mt-6 rounded-lg border p-6'>
          <h2 className='mb-4 flex items-center gap-2 text-xl font-semibold'>
            <Lock className='h-4 w-4' />
            Security Settings
          </h2>
          <p className='mb-4 text-gray-600'>
            Update your password, enable two-factor authentication, and manage
            connected devices.
          </p>
          {/* change password */}
          <div className='mt-8'>
            <h4 className='mb-2 text-lg font-medium'>Change Password</h4>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
              <div className='space-y-1'>
                <Label className='text-sm font-medium text-gray-400'>
                  Current Password
                  <Input
                    type='password'
                    placeholder='Enter current password'
                    className='mt-1'
                  />
                </Label>
              </div>
              <div className='space-y-1'>
                <Label className='text-sm font-medium text-gray-400'>
                  New Password
                  <Input
                    type='password'
                    placeholder='Enter new password'
                    className='mt-1'
                  />
                </Label>
              </div>
              <div className='space-y-1'>
                <Label className='text-sm font-medium text-gray-400'>
                  Confirm New Password
                  <Input
                    type='password'
                    placeholder='Confirm new password'
                    className='mt-1'
                  />
                </Label>
              </div>
              <div className='col-span-1 md:col-span-3'>
                <button className='bg-primary rounded-md px-4 py-2 text-white transition-colors hover:bg-orange-600'>
                  Update Password
                </button>
              </div>
            </div>
          </div>
          {/* Two-Factor Authentication */}
          <div className='mt-8'>
            <h4 className='mb-2 text-lg font-medium'>
              Two-Factor Authentication
            </h4>
            <div className='flex w-full items-center justify-between gap-4'>
              <p className='text-sm font-medium text-gray-600'>
                Enable 2FA for enhanced security
              </p>
              {/* toggle button */}
              <button
                onClick={() => setTwoFactorAuthEnabled((prev) => !prev)}
                className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${twoFactorAuthEnabled ? 'bg-primary' : 'bg-gray-300'}`}
              >
                <div
                  className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${twoFactorAuthEnabled ? 'translate-x-6' : 'translate-x-0'}`}
                />
              </button>
            </div>
          </div>
          {/* Active Sessions */}
          <div className='mt-8'>
            <h4 className='mb-2 text-lg font-medium'>Active Sessions</h4>
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Device</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Last Active</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeSessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>{session.device}</TableCell>
                      <TableCell>{session.location}</TableCell>
                      <TableCell>{session.lastActive}</TableCell>
                      <TableCell>
                        <button className='text-primary hover:underline'>
                          Sign Out
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <button className='mt-4 flex items-center gap-1 text-red-600 hover:underline'>
              <LogOut className='h-4 w-4' />
              Sign out of all sessions
            </button>
          </div>
        </div>

        {/* Communication Preferences */}
        <div className='mt-6 rounded-lg border p-6'>

          <h2 className='mb-4 flex items-center gap-2 text-xl font-semibold'>
            <Mail className='h-4 w-4' />
            Communication Preferences
          </h2>
          <p className='mb-4 text-gray-600'>
            Choose how you want to receive updates and promotions.
          </p>
          <div className='flex w-full items-center justify-between gap-4'>
            <p className='text-sm font-medium text-gray-600'>
              Receive marketing communications and special offers
            </p>

            <button
              onClick={() => setCommunicationPreferences((prev) => !prev)}
              className={`flex h-6 w-12 cursor-pointer items-center rounded-full p-1 ${communicationPreferences ? 'bg-primary' : 'bg-gray-300'}`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${communicationPreferences ? 'translate-x-6' : 'translate-x-0'}`}
              />
            </button>
          </div>
        </div>
        {/* button group */}
        <div className='mt-6 flex flex-wrap justify-end gap-4'>
          <button className='bg-white-800 rounded-md border px-4 py-2 text-gray-700 transition-colors hover:bg-gray-400'>
            Reset to Defaults
          </button>
          <button className='bg-primary rounded-md px-4 py-2 text-white transition-colors hover:bg-orange-600'>
            Save Changes
          </button>
        </div>
      </div>
      {/* right side */}
      <div className='hidden w-1/5 lg:block'>
        <div className='top-20 p-2'>
          <h3 className='mb-2 flex items-center gap-2 text-lg font-medium text-gray-800'>
            Need Help?
          </h3>
          <p className='mb-4 text-sm text-gray-600'>
            Visit our{' '}
            <a
              href='#'
              className='text-primary hover:underline'
            >
              Help Center
            </a>{' '}
            or contact support for assistance.
          </p>
          <button className='text-primary hover:underline'>
            Support Articles
          </button>
        </div>
      </div>
    </div>

  );
};

export default SettingCustomer;
