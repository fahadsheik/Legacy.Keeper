'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Save } from 'lucide-react';

export function NotificationSettings() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [notifyOnRequest, setNotifyOnRequest] = useState(true);
  const [notifyOnApproval, setNotifyOnApproval] = useState(true);
  const [notifyOnRejection, setNotifyOnRejection] = useState(true);
  const [notifyOnEscalation, setNotifyOnEscalation] = useState(true);
  const [notifyOnTimeout, setNotifyOnTimeout] = useState(true);
  const [reminderFrequency, setReminderFrequency] = useState('24');
  const [emailTemplate, setEmailTemplate] = useState('');

  const notificationEvents = [
    { id: 'request', label: 'Emergency Access Request Submitted', checked: notifyOnRequest, setter: setNotifyOnRequest },
    { id: 'approval', label: 'Request Approved', checked: notifyOnApproval, setter: setNotifyOnApproval },
    { id: 'rejection', label: 'Request Rejected', checked: notifyOnRejection, setter: setNotifyOnRejection },
    { id: 'escalation', label: 'Request Escalated', checked: notifyOnEscalation, setter: setNotifyOnEscalation },
    { id: 'timeout', label: 'Approval Timeout', checked: notifyOnTimeout, setter: setNotifyOnTimeout },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Notification Channels</CardTitle>
          <CardDescription>Configure how users receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Send notifications via email
              </p>
            </div>
            <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>SMS Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Send notifications via text message
              </p>
            </div>
            <Switch checked={smsNotifications} onCheckedChange={setSmsNotifications} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Push Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Send in-app push notifications
              </p>
            </div>
            <Switch checked={pushNotifications} onCheckedChange={setPushNotifications} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notification Events</CardTitle>
          <CardDescription>Choose which events trigger notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {notificationEvents.map((event) => (
            <div key={event.id} className="flex items-center space-x-2">
              <Checkbox
                id={event.id}
                checked={event.checked}
                onCheckedChange={(checked) => event.setter(checked as boolean)}
              />
              <label
                htmlFor={event.id}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {event.label}
              </label>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reminder Settings</CardTitle>
          <CardDescription>Configure automatic reminders for pending approvals</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Reminder Frequency (hours)</Label>
            <Input
              type="number"
              value={reminderFrequency}
              onChange={(e) => setReminderFrequency(e.target.value)}
              min={1}
            />
            <p className="text-sm text-muted-foreground">
              How often to send reminders for pending approvals
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email Template Customization</CardTitle>
          <CardDescription>Customize the notification email template</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Email Template</Label>
            <Textarea
              value={emailTemplate}
              onChange={(e) => setEmailTemplate(e.target.value)}
              placeholder="Enter custom email template..."
              rows={8}
            />
            <p className="text-sm text-muted-foreground">
              Available variables: {'{user_name}'}, {'{request_type}'}, {'{timestamp}'}, {'{action_required}'}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </div>
  );
}
