"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Shield, Eye, EyeOff, CheckCircle2 } from "lucide-react";

interface ProfileField { field: string; value: string; lastUpdated: string; editable: boolean; }

interface Props { agentName: string; agentEmail: string; }

export function PersonalPreferences({ agentName, agentEmail }: Props) {
  const [name, setName] = useState(agentName);
  const [email] = useState(agentEmail);
  const [phone, setPhone] = useState("+91 98765 43210");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [language, setLanguage] = useState("en");
  const [twoFa, setTwoFa] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [saved, setSaved] = useState(false);
  const [pwdSaved, setPwdSaved] = useState(false);

  const profileFields: ProfileField[] = [
    { field: "Name",     value: name,   lastUpdated: "Apr 10, 2025", editable: true },
    { field: "Email",    value: email,  lastUpdated: "Apr 10, 2025", editable: false },
    { field: "Phone",    value: phone,  lastUpdated: "Apr 12, 2025", editable: true },
    { field: "Timezone", value: timezone, lastUpdated: "Apr 10, 2025", editable: true },
    { field: "Language", value: language === "en" ? "English" : language, lastUpdated: "Apr 10, 2025", editable: true },
    { field: "2FA",      value: twoFa ? "Enabled" : "Disabled", lastUpdated: "Apr 15, 2025", editable: true },
  ];

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const handlePwdSave = () => { setPwdSaved(true); setCurrentPwd(""); setNewPwd(""); setConfirmPwd(""); setTimeout(() => setPwdSaved(false), 2000); };

  return (
    <div className="space-y-4">
      {/* Profile fields table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Profile Information</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="text-xs gap-1.5">Edit Profile</Button>
              <Button size="sm" variant="outline" className="text-xs gap-1.5">Change Password</Button>
              <Button size="sm" variant="outline" className="text-xs gap-1.5">
                <Shield className="h-3.5 w-3.5" /> Configure 2FA
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left font-semibold">Field Name</th>
                <th className="px-4 py-3 text-left font-semibold">Current Value</th>
                <th className="px-4 py-3 text-left font-semibold">Last Updated</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {profileFields.map(f => (
                <tr key={f.field} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{f.field}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {f.field === "2FA"
                      ? <Badge className={`text-xs border-0 ${f.value === "Enabled" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{f.value}</Badge>
                      : f.value}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{f.lastUpdated}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="text-xs">{f.editable ? "Editable" : "Read-only"}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Edit form */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Edit Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Full Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} className="h-8 text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email (read-only)</Label>
              <Input value={email} disabled className="h-8 text-sm bg-gray-50" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Phone</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} className="h-8 text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Timezone</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                  <SelectItem value="UTC">UTC</SelectItem>
                  <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="hi">Hindi</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">Two-Factor Authentication</p>
                <p className="text-xs text-muted-foreground">Adds extra security to your account</p>
              </div>
              <Switch checked={twoFa} onCheckedChange={setTwoFa} />
            </div>
          </div>
          <Button size="sm" className="bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1.5" onClick={handleSave}>
            {saved ? <><CheckCircle2 className="h-3.5 w-3.5" /> Saved!</> : <><Save className="h-3.5 w-3.5" /> Save Changes</>}
          </Button>
        </CardContent>
      </Card>

      {/* Change password */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Change Password</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 max-w-sm">
            {[
              { label: "Current Password", val: currentPwd, set: setCurrentPwd },
              { label: "New Password",     val: newPwd,     set: setNewPwd },
              { label: "Confirm Password", val: confirmPwd, set: setConfirmPwd },
            ].map(f => (
              <div key={f.label} className="space-y-1.5">
                <Label className="text-xs">{f.label}</Label>
                <div className="relative">
                  <Input type={showPassword ? "text" : "password"} value={f.val} onChange={e => f.set(e.target.value)} className="h-8 text-sm pr-8" />
                  <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-2 top-2 text-gray-400">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <Button size="sm" className="bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1.5" onClick={handlePwdSave}
            disabled={!currentPwd || !newPwd || newPwd !== confirmPwd}>
            {pwdSaved ? <><CheckCircle2 className="h-3.5 w-3.5" /> Updated!</> : "Update Password"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
