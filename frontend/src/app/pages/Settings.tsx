// Settings page (shared between graduate and company)

import { useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";

import { Button } from "../components/ui/button";

import { Input } from "../components/ui/input";

import { Label } from "../components/ui/label";

import { Switch } from "../components/ui/switch";

import { Separator } from "../components/ui/separator";

import { Badge } from "../components/ui/badge";

import { User, Building2, Save } from "lucide-react";

import { useApp } from "../context/AppContext";

export function Settings() {
  const { state, updateProfile } = useApp();

  const currentUser = state.currentUser;

  /* =========================
     ROLE
  ========================= */

  const isRecruiter = currentUser?.role === "recruiter";

  /* =========================
     FORM STATES
  ========================= */

  const [name, setName] = useState(currentUser?.name || "");

  const [username, setUsername] = useState(currentUser?.username || "");

  const [email, setEmail] = useState(currentUser?.email || "");

  const [phone, setPhone] = useState(currentUser?.phone || "");

  const [companyName, setCompanyName] = useState(
    currentUser?.companyName || "",
  );

  const [companyWebsite, setCompanyWebsite] = useState(
    currentUser?.companyWebsite || "",
  );

  const [teamSize, setTeamSize] = useState(currentUser?.teamSize || "");

  const [linkedinUrl, setLinkedinUrl] = useState(
    currentUser?.linkedinUrl || "",
  );

  const [portfolioUrl, setPortfolioUrl] = useState(
    currentUser?.portfolioUrl || "",
  );

  const [bio, setBio] = useState(currentUser?.bio || "");

  const [emailNotifications, setEmailNotifications] = useState(
    currentUser?.emailNotifications ?? true,
  );

  const [pushNotifications, setPushNotifications] = useState(
    currentUser?.pushNotifications ?? true,
  );

  const [publicProfile, setPublicProfile] = useState(
    currentUser?.publicProfile ?? true,
  );

  /* =========================
     SAVE SETTINGS
  ========================= */

  const handleSave = () => {
    updateProfile({
      name,

      username,

      email,

      phone,

      companyName,

      companyWebsite,

      teamSize,

      linkedinUrl,

      portfolioUrl,

      bio,

      emailNotifications,

      pushNotifications,

      publicProfile,
    });

    alert("Settings updated successfully!");
  };

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold dark:text-white">Settings</h1>

          <Badge>{isRecruiter ? "Company Account" : "Worker Account"}</Badge>
        </div>

        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your account and preferences
        </p>
      </div>

      <div className="max-w-3xl space-y-6">
        {/* PROFILE SETTINGS */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              {isRecruiter ? (
                <Building2 className="w-5 h-5" />
              ) : (
                <User className="w-5 h-5" />
              )}

              <CardTitle>
                {isRecruiter ? "Company Information" : "Profile Information"}
              </CardTitle>
            </div>

            <CardDescription>
              {isRecruiter
                ? "Update your company information"
                : "Update your personal profile"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* NAME */}
            <div>
              <Label>Full Name</Label>

              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            {/* USERNAME */}
            <div>
              <Label>Username</Label>

              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            {/* EMAIL */}
            <div>
              <Label>Email</Label>

              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* PHONE */}
            <div>
              <Label>Phone Number</Label>

              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>

            {/* COMPANY SETTINGS */}
            {isRecruiter && (
              <>
                <Separator />

                <div>
                  <Label>Company Name</Label>

                  <Input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>

                <div>
                  <Label>Company Website</Label>

                  <Input
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                  />
                </div>

                <div>
                  <Label>Team Size</Label>

                  <Input
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    placeholder="50-100 employees"
                  />
                </div>
              </>
            )}

            {/* WORKER SETTINGS */}
            {!isRecruiter && (
              <>
                <Separator />

                <div>
                  <Label>LinkedIn URL</Label>

                  <Input
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                  />
                </div>

                <div>
                  <Label>Portfolio URL</Label>

                  <Input
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                  />
                </div>

                <div>
                  <Label>Bio</Label>

                  <Input value={bio} onChange={(e) => setBio(e.target.value)} />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* NOTIFICATIONS */}
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>

            <CardDescription>
              Manage your notification preferences
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* EMAIL */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Notifications</Label>

                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {isRecruiter
                    ? "Receive applicant and hiring updates"
                    : "Receive updates about jobs and applications"}
                </p>
              </div>

              <Switch
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>

            <Separator />

            {/* PUSH */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Push Notifications</Label>

                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get realtime notifications
                </p>
              </div>

              <Switch
                checked={pushNotifications}
                onCheckedChange={setPushNotifications}
              />
            </div>
          </CardContent>
        </Card>

        {/* PRIVACY */}
        <Card>
          <CardHeader>
            <CardTitle>Privacy & Security</CardTitle>

            <CardDescription>Manage visibility and privacy</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* PROFILE VISIBILITY */}
            {!isRecruiter && (
              <>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Public Profile</Label>

                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Allow recruiters to find your profile
                    </p>
                  </div>

                  <Switch
                    checked={publicProfile}
                    onCheckedChange={setPublicProfile}
                  />
                </div>

                <Separator />
              </>
            )}

            {/* PASSWORD */}
            <div className="space-y-3">
              <Label>Change Password</Label>

              <Input type="password" placeholder="Current password" />

              <Input type="password" placeholder="New password" />

              <Input type="password" placeholder="Confirm new password" />

              <Button variant="outline">Update Password</Button>
            </div>
          </CardContent>
        </Card>

        {/* SAVE BUTTON */}
        <Button className="w-full" onClick={handleSave}>
          <Save className="w-4 h-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </div>
  );
}
