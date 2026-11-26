"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Bell, 
  Shield, 
  Trash2, 
  Eye, 
  EyeOff, 
  Save,
  AlertTriangle,
  CheckCircle,
  Settings as SettingsIcon
} from "lucide-react";
import { getPocketBase } from "@/lib/pocketbase/client";
import { getUser } from "@/lib/pocketbase/auth";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

interface SettingsClientProps {
  userData: any;
}

export function SettingsClient({ userData }: SettingsClientProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Profile settings
  const [profileData, setProfileData] = useState({
    name: userData?.name || "",
    email: userData?.email || "",
    phone: userData?.phone || "",
  });

  // Notification settings
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    reminderNotifications: true,
    requestNotifications: true,
    weeklyDigest: false,
    monthlyReport: true,
  });

  // Security settings
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Privacy settings
  const [privacy, setPrivacy] = useState({
    profileVisibility: "private",
    dataSharing: false,
    analyticsOptOut: false,
  });

  const { toast } = useToast();
  const router = useRouter();
  const pb = getPocketBase();

  const handleProfileUpdate = async () => {
    setIsLoading(true);
    try {
      await pb.collection("users").update(userData.id, {
        name: profileData.name,
        phone: profileData.phone,
        updated_at: new Date().toISOString(),
      });

      toast({
        title: "Profile Updated",
        description: "Your profile information has been updated successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({ title: "Error", description: "New passwords do not match", variant: "destructive" });
      return;
    }
    if (passwordData.newPassword.length < 8) {
      toast({ title: "Error", description: "Password must be at least 8 characters long", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      await pb.collection("users").update(userData.id, { password: passwordData.newPassword, passwordConfirm: passwordData.newPassword });
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast({ title: "Password Updated", description: "Your password has been updated successfully." });
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to update password", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      return;
    }

    setIsLoading(true);
    try {
      // Call API to delete account
      const response = await fetch("/api/auth/delete-account", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete account");
      }

      toast({
        title: "Account Deleted",
        description: "Your account has been deleted successfully.",
      });

      // Sign out and redirect
      pb.authStore.clear();
      router.push("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete account",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-600">Manage your account settings and preferences</p>
        </div>
        <div className="flex items-center gap-2">
          <SettingsIcon className="h-5 w-5 text-gray-500" />
          <Badge variant="outline">Account Settings</Badge>
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
          <TabsTrigger value="profile" className="flex items-center gap-2 min-h-[44px] px-3 py-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2 min-h-[44px] px-3 py-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2 min-h-[44px] px-3 py-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Security</span>
          </TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2 min-h-[44px] px-3 py-2">
            <Eye className="h-4 w-4" />
            <span className="hidden sm:inline">Privacy</span>
          </TabsTrigger>
        </TabsList>

        {/* Profile Settings */}
        <TabsContent value="profile">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Update your personal information and contact details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    placeholder="Enter your full name"
                    className="min-h-[44px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profileData.email}
                    disabled
                    className="bg-gray-50 min-h-[44px]"
                  />
                  <p className="text-xs text-gray-500">Email cannot be changed</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  placeholder="Enter your phone number"
                  className="min-h-[44px]"
                />
              </div>
              <Separator />
              <div className="flex justify-end">
                <Button onClick={handleProfileUpdate} disabled={isLoading} className="w-full sm:w-auto min-h-[44px]">
                  <Save className="h-4 w-4 mr-2" />
                  {isLoading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Choose how you want to be notified about important updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-4 sm:p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between min-h-[44px]">
                  <div className="space-y-0.5 flex-1">
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-gray-500">Receive notifications via email</p>
                  </div>
                  <Switch
                    checked={notifications.emailNotifications}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, emailNotifications: checked })
                    }
                    className="ml-4"
                  />
                </div>
                <div className="flex items-center justify-between min-h-[44px]">
                  <div className="space-y-0.5 flex-1">
                    <Label>Push Notifications</Label>
                    <p className="text-sm text-gray-500">Receive push notifications in browser</p>
                  </div>
                  <Switch
                    checked={notifications.pushNotifications}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, pushNotifications: checked })
                    }
                    className="ml-4"
                  />
                </div>
                <div className="flex items-center justify-between min-h-[44px]">
                  <div className="space-y-0.5 flex-1">
                    <Label>Reminder Notifications</Label>
                    <p className="text-sm text-gray-500">Get notified about upcoming reminders</p>
                  </div>
                  <Switch
                    checked={notifications.reminderNotifications}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, reminderNotifications: checked })
                    }
                    className="ml-4"
                  />
                </div>
                <div className="flex items-center justify-between min-h-[44px]">
                  <div className="space-y-0.5 flex-1">
                    <Label>Request Notifications</Label>
                    <p className="text-sm text-gray-500">Get notified about new requests</p>
                  </div>
                  <Switch
                    checked={notifications.requestNotifications}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, requestNotifications: checked })
                    }
                    className="ml-4"
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between min-h-[44px]">
                  <div className="space-y-0.5 flex-1">
                    <Label>Weekly Digest</Label>
                    <p className="text-sm text-gray-500">Receive weekly summary of activities</p>
                  </div>
                  <Switch
                    checked={notifications.weeklyDigest}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, weeklyDigest: checked })
                    }
                    className="ml-4"
                  />
                </div>
                <div className="flex items-center justify-between min-h-[44px]">
                  <div className="space-y-0.5 flex-1">
                    <Label>Monthly Report</Label>
                    <p className="text-sm text-gray-500">Receive monthly financial reports</p>
                  </div>
                  <Switch
                    checked={notifications.monthlyReport}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, monthlyReport: checked })
                    }
                    className="ml-4"
                  />
                </div>
              </div>
              <Separator />
              <div className="flex justify-end">
                <Button disabled={isLoading} className="w-full sm:w-auto min-h-[44px]">
                  <Save className="h-4 w-4 mr-2" />
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <div className="space-y-6">
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle>Change Password</CardTitle>
                <CardDescription>
                  Update your password to keep your account secure
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-4 sm:p-6">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                      className="min-h-[44px] pr-12"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full min-w-[44px] min-h-[44px] px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      placeholder="Enter new password"
                      className="min-h-[44px] pr-12"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full min-w-[44px] min-h-[44px] px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      placeholder="Confirm new password"
                      className="min-h-[44px] pr-12"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full min-w-[44px] min-h-[44px] px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-gray-500 space-y-1">
                  <p>Password requirements:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>At least 8 characters long</li>
                    <li>Contains uppercase and lowercase letters</li>
                    <li>Contains at least one number</li>
                  </ul>
                </div>
                <Separator />
                <div className="flex justify-end">
                  <Button 
                    onClick={handlePasswordUpdate} 
                    disabled={isLoading || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                    className="w-full sm:w-auto min-h-[44px]"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {isLoading ? "Updating..." : "Update Password"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle>Two-Factor Authentication</CardTitle>
                <CardDescription>
                  Add an extra layer of security to your account
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-gray-500">Currently disabled</p>
                  </div>
                  <Button variant="outline" disabled className="w-full sm:w-auto min-h-[44px]">
                    Enable 2FA
                  </Button>
                </div>
                <Alert className="mt-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Two-factor authentication is coming soon. This will provide additional security for your account.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Privacy Settings */}
        <TabsContent value="privacy">
          <div className="space-y-6">
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle>Privacy Settings</CardTitle>
                <CardDescription>
                  Control your privacy and data sharing preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 p-4 sm:p-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Profile Visibility</Label>
                    <Select value={privacy.profileVisibility} onValueChange={(value) => setPrivacy({ ...privacy, profileVisibility: value })}>
                      <SelectTrigger className="min-h-[44px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="private">Private</SelectItem>
                        <SelectItem value="nominees">Visible to Nominees</SelectItem>
                        <SelectItem value="trustees">Visible to Trustees</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500">Control who can see your profile information</p>
                  </div>
                  <div className="flex items-center justify-between min-h-[44px]">
                    <div className="space-y-0.5 flex-1">
                      <Label>Data Sharing</Label>
                      <p className="text-sm text-gray-500">Share anonymized data for service improvement</p>
                    </div>
                    <Switch
                      checked={privacy.dataSharing}
                      onCheckedChange={(checked) => setPrivacy({ ...privacy, dataSharing: checked })}
                      className="ml-4"
                    />
                  </div>
                  <div className="flex items-center justify-between min-h-[44px]">
                    <div className="space-y-0.5 flex-1">
                      <Label>Analytics Opt-out</Label>
                      <p className="text-sm text-gray-500">Opt out of analytics tracking</p>
                    </div>
                    <Switch
                      checked={privacy.analyticsOptOut}
                      onCheckedChange={(checked) => setPrivacy({ ...privacy, analyticsOptOut: checked })}
                      className="ml-4"
                    />
                  </div>
                </div>
                <Separator />
                <div className="flex justify-end">
                  <Button disabled={isLoading} className="w-full sm:w-auto min-h-[44px]">
                    <Save className="h-4 w-4 mr-2" />
                    Save Privacy Settings
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-red-200">
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-red-600">Danger Zone</CardTitle>
                <CardDescription>
                  Irreversible and destructive actions
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-4">
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Deleting your account will permanently remove all your data, including transactions, documents, and relationships with nominees and trustees. This action cannot be undone.
                    </AlertDescription>
                  </Alert>
                  <Button 
                    variant="destructive" 
                    onClick={handleDeleteAccount}
                    disabled={isLoading}
                    className="w-full sm:w-auto min-h-[44px]"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {isLoading ? "Deleting..." : "Delete Account"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}