import React from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../components/ui/card";

import { Button } from "../../components/ui/button";

import { Input } from "../../components/ui/input";

import { Label } from "../../components/ui/label";

import { Switch } from "../../components/ui/switch";

import { Separator } from "../../components/ui/separator";

import { Badge } from "../../components/ui/badge";

import {
  Building2,
  User,
  Save,
  Shield,
  Bell,
  Globe,
  Briefcase,
  Upload,
  Trash2,
} from "lucide-react";

import { useApp } from "../../context/AppContext";
import { api } from "../../../lib/api";

export function Applications() {
  const { state, updateProfile } = useApp();

  const currentUser = state.currentUser;

  const isRecruiter = currentUser?.role === "Company";

  /* =========================
     PROFILE STATES
  ========================= */

  const [name, setName] = React.useState(currentUser?.name || "");

  const [username, setUsername] = React.useState(currentUser?.username || "");

  const [email, setEmail] = React.useState(currentUser?.email || "");

  const [phone, setPhone] = React.useState(currentUser?.phone || "");

  const [bio, setBio] = React.useState(currentUser?.bio || "");

  const [linkedinUrl, setLinkedinUrl] = React.useState(
    currentUser?.linkedinUrl || "",
  );

  const [portfolioUrl, setPortfolioUrl] = React.useState(
    currentUser?.portfolioUrl || "",
  );

  /* =========================
     COMPANY STATES
  ========================= */

  const [companyName, setCompanyName] = React.useState(
    currentUser?.companyName || "",
  );

  const [companyWebsite, setCompanyWebsite] = React.useState(
    currentUser?.companyWebsite || "",
  );

  const [teamSize, setTeamSize] = React.useState(currentUser?.teamSize || "");

  /* =========================
     NOTIFICATION STATES
  ========================= */

  const [emailNotifications, setEmailNotifications] = React.useState(
    currentUser?.emailNotifications ?? true,
  );

  const [pushNotifications, setPushNotifications] = React.useState(
    currentUser?.pushNotifications ?? true,
  );

  const [publicProfile, setPublicProfile] = React.useState(
    currentUser?.publicProfile ?? true,
  );

  /* =========================
     PASSWORD STATES
  ========================= */

  const [currentPassword, setCurrentPassword] = React.useState("");

  const [newPassword, setNewPassword] = React.useState("");

  const [confirmPassword, setConfirmPassword] = React.useState("");

  /* =========================
     CV STATE
  ========================= */

  const [cvFileName, setCvFileName] = React.useState(
    currentUser?.cvFileName || "",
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

      bio,

      linkedinUrl,

      portfolioUrl,

      companyName,

      companyWebsite,

      teamSize,

      emailNotifications,

      pushNotifications,

      publicProfile,

      cvFileName,

      ...(newPassword && {
        password: newPassword,
      }),
    });

    alert("Settings updated successfully!");
  };

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold dark:text-white">Settings</h1>

          <Badge>{isRecruiter ? "Company" : "Worker"}</Badge>
        </div>

        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="max-w-4xl space-y-6">
        {/* PROFILE / COMPANY */}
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
                ? "Update your company profile"
                : "Update your worker profile"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* NAME */}
            <div>
              <Label>Full Name</Label>

              <Input
                value={name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setName(e.target.value)
                }
              />
            </div>

            {/* USERNAME */}
            <div>
              <Label>Username</Label>

              <Input
                value={username}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setUsername(e.target.value)
                }
              />
            </div>

            {/* EMAIL */}
            <div>
              <Label>Email</Label>

              <Input
                type="email"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setEmail(e.target.value)
                }
              />
            </div>

            {/* PHONE */}
            <div>
              <Label>Phone Number</Label>

              <Input
                value={phone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setPhone(e.target.value)
                }
              />
            </div>

            {/* COMPANY SETTINGS */}
            {isRecruiter && (
              <>
                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Company Name</Label>

                    <Input
                      value={companyName}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setCompanyName(e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <Label>Team Size</Label>

                    <Input
                      value={teamSize}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setTeamSize(e.target.value)
                      }
                      placeholder="50-100 employees"
                    />
                  </div>
                </div>

                <div>
                  <Label>Company Website</Label>

                  <Input
                    value={companyWebsite}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setCompanyWebsite(e.target.value)
                    }
                  />
                </div>
              </>
            )}

            {/* WORKER SETTINGS */}
            {!isRecruiter && (
              <>
                <Separator />

                <div>
                  <Label>Bio</Label>

                  <Input
                    value={bio}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setBio(e.target.value)
                    }
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>LinkedIn URL</Label>

                    <Input
                      value={linkedinUrl}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setLinkedinUrl(e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <Label>Portfolio URL</Label>

                    <Input
                      value={portfolioUrl}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setPortfolioUrl(e.target.value)
                      }
                    />
                  </div>
                </div>

                {/* =========================
                    CV / RESUME
                ========================= */}

                <Separator />

                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5" />

                      <CardTitle>Resume / CV</CardTitle>
                    </div>

                    <CardDescription>
                      Upload your latest CV or resume
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* CURRENT CV */}
                    {cvFileName && (
                      <div
                        className="
                        flex items-center justify-between
                        p-4 rounded-lg
                        border border-gray-200
                        dark:border-gray-700
                      "
                      >
                        <div>
                          <p className="font-medium dark:text-white">
                            Uploaded CV
                          </p>

                          <p className="text-sm text-gray-500">{cvFileName}</p>
                        </div>

                        <Badge className="bg-green-100 text-green-700">
                          Uploaded
                        </Badge>
                      </div>
                    )}

                    {/* FILE INPUT */}
                    <div className="space-y-2">
                      <Label>Upload CV</Label>

                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={async (
                          e: React.ChangeEvent<HTMLInputElement>,
                        ) => {
                          const file = e.target.files?.[0];

                          if (!file) return;

                          try {
                            const formData = new FormData();

                            formData.append("cv", file);

                            const { data: result } = await api.post(
                              "/worker/upload-cv",
                              formData,
                            );

                            setCvFileName(result.cv);

                            alert("CV uploaded successfully!");
                          } catch (error) {
                            console.log(error);

                            alert("Failed to upload CV");
                          }
                        }}
                      />

                      <p className="text-xs text-gray-500">
                        Supported formats: PDF, DOC, DOCX
                      </p>
                    </div>

                    {/* REMOVE CV */}
                    {cvFileName && (
                      <Button
                        variant="destructive"
                        onClick={() => {
                          setCvFileName("");

                          alert("CV removed successfully!");
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remove CV
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* SAVE */}
      <Button className="w-full" onClick={handleSave}>
        <Save className="w-4 h-4 mr-2" />
        Save Changes
      </Button>
    </div>
  );
}

export default Applications;
