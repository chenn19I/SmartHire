// src/app/pages/company/PostJob.tsx
// Post Job page for companies

import { useState, useEffect } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

import { Button } from "../../components/ui/button";

import { Input } from "../../components/ui/input";

import { Label } from "../../components/ui/label";

import { Textarea } from "../../components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";

import { Badge } from "../../components/ui/badge";

import { Briefcase, Plus, X, FileText } from "lucide-react";

import { toast } from "sonner";

import { useNavigate } from "react-router";

import { useApp } from "../../context/AppContext";

/* =========================
   JOB CATEGORIES
========================= */

const JOB_CATEGORIES = [
  'Business Analyst', 
  'Data Science', 
  'Java Developer', 
  'Network Security Engineer', 
  'React Developer', 
  'SAP Developer', 
  'SQL Developer', 
  'Web Designing'
];

/* =========================
   INDONESIAN CITIES
========================= */

const INDONESIAN_CITIES = [
  "Jakarta Selatan",
  "Jakarta Pusat",
  "Jakarta Barat",
  "Jakarta Utara",
  "Jakarta Timur",
  "Bandung",
  "Surabaya",
  "Yogyakarta",
  "Semarang",
  "Medan",
  "Makassar",
  "Palembang",
  "Tangerang",
  "Bekasi",
  "Depok",
  "Bogor",
  "Bali (Denpasar)",
  "Malang",
  "Balikpapan",
  "Batam",
  "Remote (Indonesia)",
  "Hybrid",
];

/* =========================
   FORMAT RUPIAH
========================= */

function formatRupiah(value: string): string {
  const number = value.replace(/[^0-9]/g, "");
  if (!number) return "";
  return new Intl.NumberFormat("id-ID").format(Number(number));
}

function unformatRupiah(value: string): string {
  return value.replace(/[^0-9]/g, "");
}

export function PostJob() {
  const navigate = useNavigate();
  const { createJob, updateJob } = useApp();
  
  const [jobId, setJobId] = useState<string | null>(null);

  /* =========================
     FORM STATES
  ========================= */

  const [title, setTitle] = useState("Junior Frontend Developer");
  const [location, setLocation] = useState("Jakarta Selatan");
  const [customLocation, setCustomLocation] = useState("");
  const [useCustomLocation, setUseCustomLocation] = useState(false);
  const [jobType, setJobType] = useState("Full-time");
  const [category, setCategory] = useState("Business Analyst");
  const [experience, setExperience] = useState("Fresh Graduate");
  const [salary, setSalary] = useState("5.000.000");
  const [description, setDescription] = useState(
    "Kami mencari Junior Frontend Developer yang bersemangat untuk bergabung dengan tim kami dan membantu membangun pengalaman pengguna yang luar biasa.",
  );
  const [skills, setSkills] = useState<string[]>([
    "React",
    "JavaScript",
    "TypeScript",
  ]);
  const [requirements, setRequirements] = useState<string[]>([
    "S1 Ilmu Komputer atau bidang terkait",
    "Pengalaman minimal 1 tahun dengan React",
  ]);
  const [newSkill, setNewSkill] = useState("");
  const [newRequirement, setNewRequirement] = useState("");

  /* =========================
     LOAD EDIT JOB
  ========================= */

  useEffect(() => {
    const editingJob = localStorage.getItem("editingDraft");
    if (!editingJob) return;

    const job = JSON.parse(editingJob);

    if (job.id) setJobId(job.id);
    setTitle((job.title || "").replace("[DRAFT] ", ""));
    setCategory(job.category || "Business Analyst");
    const loc = job.location || "Jakarta Selatan";
    if (INDONESIAN_CITIES.includes(loc)) {
      setUseCustomLocation(false);
      setLocation(loc);
    } else {
      setUseCustomLocation(true);
      setCustomLocation(loc);
    }
    setJobType(job.type || "Full-time");
    setExperience(job.experienceLevel || job.experience || "Fresh Graduate");
    setSalary(formatRupiah(String(job.salary || "")));
    setDescription(job.description || "");
    setSkills(job.skills || []);
    setRequirements(job.requirements || []);

    return () => {
      localStorage.removeItem("editingDraft");
    };
  }, []);

  /* =========================
     SALARY INPUT HANDLER
  ========================= */

  const handleSalaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = unformatRupiah(e.target.value);
    setSalary(formatRupiah(raw));
  };

  /* =========================
     LOCATION HANDLER
  ========================= */

  const getFinalLocation = () => {
    if (useCustomLocation) return customLocation;
    return location;
  };

  /* =========================
     ADD / REMOVE SKILL
  ========================= */

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  /* =========================
     ADD / REMOVE REQUIREMENT
  ========================= */

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setRequirements([...requirements, newRequirement.trim()]);
      setNewRequirement("");
    }
  };

  const removeRequirement = (index: number) => {
    setRequirements(requirements.filter((_, i) => i !== index));
  };

  /* =========================
     BUILD JOB PAYLOAD
     Salary dikirim ke backend sebagai angka (tanpa titik/koma)
  ========================= */

  const buildPayload = (status: string) => {
    const pendingSkill = newSkill.trim();
    const finalSkills =
      pendingSkill && !skills.includes(pendingSkill)
        ? [...skills, pendingSkill]
        : skills;

    const pendingReq = newRequirement.trim();
    const finalRequirements = pendingReq
      ? [...requirements, pendingReq]
      : requirements;

    return {
      title: title.trim(),
      category,
      location: getFinalLocation().trim(),
      salary: unformatRupiah(salary), // kirim angka murni ke backend
      type: jobType,
      experienceLevel: experience,
      description: description.trim(),
      skills: finalSkills,
      requirements: finalRequirements,
      status,
    };
  };

  const validateBeforeSubmit = (
    payload: ReturnType<typeof buildPayload>,
    isDraft: boolean,
  ): string | null => {
    if (!payload.title) return "Nama posisi wajib diisi.";
    if (!payload.location) return "Lokasi kerja wajib diisi.";
    if (!isDraft && payload.description.length < 20) {
      return "Deskripsi pekerjaan minimal 20 karakter.";
    }
    if (!isDraft && payload.skills.length === 0) {
      return "Tambahkan minimal 1 keahlian yang dibutuhkan.";
    }
    return null;
  };

  /* =========================
     POST JOB
  ========================= */

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload("Published");
    const validationError = validateBeforeSubmit(payload, false);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const res = jobId
        ? await updateJob(jobId, payload)
        : await createJob(payload);

      if (!res.success) {
        toast.error(res.error || "Gagal menyimpan lowongan");
        return;
      }

      toast.success(
        jobId
          ? "Lowongan berhasil diperbarui!"
          : "Lowongan berhasil dipublikasikan!",
      );
      localStorage.removeItem("editingDraft");
      navigate("/company/jobs");
    } catch (error) {
      console.log(error);
      toast.error("Gagal menyimpan lowongan");
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================
     SAVE DRAFT
  ========================= */

  const saveDraft = async () => {
    const payload = buildPayload("Draft");
    const validationError = validateBeforeSubmit(payload, true);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = jobId
        ? await updateJob(jobId, payload)
        : await createJob(payload);

      if (!res.success) {
        toast.error(res.error || "Gagal menyimpan draft");
        return;
      }

      toast.success(jobId ? "Draft berhasil diperbarui!" : "Draft berhasil disimpan!");
      localStorage.removeItem("editingDraft");
      navigate("/company/drafts");
    } catch (error) {
      console.log(error);
      toast.error("Gagal menyimpan draft");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold dark:text-white">
          {jobId ? "Edit Lowongan" : "Posting Lowongan Baru"}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          {jobId 
            ? "Perbarui informasi lowongan Anda" 
            : "Buat lowongan kerja dan biarkan AI mencocokkan kandidat terbaik"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* FORM */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Detail Lowongan</CardTitle>
              <CardDescription>
                Isi informasi lengkap mengenai posisi yang dibuka
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">

                {/* TITLE + CATEGORY */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Nama Posisi *</Label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="contoh: Junior Frontend Developer"
                    />
                  </div>
                  <div>
                    <Label>Kategori Pekerjaan *</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {JOB_CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* LOCATION + TYPE */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Lokasi *</Label>
                    {!useCustomLocation ? (
                      <Select
                        value={location}
                        onValueChange={setLocation}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih kota" />
                        </SelectTrigger>
                        <SelectContent>
                          {INDONESIAN_CITIES.map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={customLocation}
                        onChange={(e) => setCustomLocation(e.target.value)}
                        placeholder="contoh: Surakarta, Jawa Tengah"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setUseCustomLocation((v) => !v)}
                      className="text-xs text-blue-500 mt-1 hover:underline"
                    >
                      {useCustomLocation
                        ? "← Pilih dari daftar kota"
                        : "Kota tidak ada? Ketik manual"}
                    </button>
                  </div>

                  <div>
                    <Label>Tipe Pekerjaan *</Label>
                    <Select value={jobType} onValueChange={setJobType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full-time">Full-time</SelectItem>
                        <SelectItem value="Part-time">Part-time</SelectItem>
                        <SelectItem value="Internship">Magang (Internship)</SelectItem>
                        <SelectItem value="Freelance">Freelance</SelectItem>
                        <SelectItem value="Kontrak">Kontrak</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* EXPERIENCE + SALARY */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Level Pengalaman *</Label>
                    <Select value={experience} onValueChange={setExperience}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Fresh Graduate">Fresh Graduate</SelectItem>
                        <SelectItem value="Entry Level">Entry Level (1–2 tahun)</SelectItem>
                        <SelectItem value="Mid Level">Mid Level (3–5 tahun)</SelectItem>
                        <SelectItem value="Senior Level">Senior Level (5+ tahun)</SelectItem>
                        <SelectItem value="Manajerial">Manajerial</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Gaji per Bulan (Rp) *</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">
                        Rp
                      </span>
                      <Input
                        className="pl-9"
                        value={salary}
                        onChange={handleSalaryChange}
                        placeholder="5.000.000"
                        inputMode="numeric"
                      />
                    </div>
                    {salary && (
                      <p className="text-xs text-gray-500 mt-1">
                        {/* Tampilkan terbilang informal */}
                        Rp {salary} / bulan
                      </p>
                    )}
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div>
                  <Label>Deskripsi Pekerjaan *</Label>
                  <Textarea
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan tanggung jawab, lingkungan kerja, dan hal menarik dari posisi ini..."
                  />
                </div>

                {/* SKILLS */}
                <div>
                  <Label>Keahlian yang Dibutuhkan *</Label>
                  <div className="flex gap-2 mb-3 mt-2">
                    <Input
                      placeholder="contoh: React, Figma, SQL..."
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                    />
                    <Button type="button" onClick={addSkill}>
                      <Plus className="w-4 h-4 mr-1" />
                      Tambah
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="px-3 py-1.5">
                        {skill}
                        <button
                          title="Hapus skill"
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="ml-2"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* REQUIREMENTS */}
                <div>
                  <Label>Persyaratan *</Label>
                  <div className="flex gap-2 mb-3 mt-2">
                    <Input
                      placeholder="contoh: S1 Teknik Informatika atau relevan..."
                      value={newRequirement}
                      onChange={(e) => setNewRequirement(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addRequirement();
                        }
                      }}
                    />
                    <Button type="button" onClick={addRequirement}>
                      <Plus className="w-4 h-4 mr-1" />
                      Tambah
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {requirements.map((req, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                      >
                        <span className="flex-1 text-sm dark:text-white">{req}</span>
                        <button
                          title="Hapus persyaratan"
                          type="button"
                          onClick={() => removeRequirement(index)}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
                  <Button type="submit" className="flex-1" disabled={submitting}>
                    <Briefcase className="w-4 h-4 mr-2" />
                    {submitting ? "Menyimpan..." : "Publikasikan Lowongan"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    disabled={submitting}
                    onClick={saveDraft}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Simpan sebagai Draft
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => navigate("/company/drafts")}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Lihat Draft
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT SIDE — AI TIPS */}
        <div className="space-y-6">
          {/* <Card>
            <CardHeader>
              <CardTitle>Tips AI Matching</CardTitle>
              <CardDescription>
                Agar lowonganmu lebih mudah dicocokkan kandidat terbaik
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-blue-700 dark:text-blue-300">
                🎯 <strong>Spesifik dengan skill</strong> — tulis nama teknologi secara eksplisit, misal "React.js" bukan hanya "JavaScript framework"
              </div>
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-sm text-green-700 dark:text-green-300">
                📋 <strong>Persyaratan yang jelas</strong> — kandidat lebih percaya diri melamar jika tahu ekspektasi pastinya
              </div>
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-sm text-purple-700 dark:text-purple-300">
                💰 <strong>Gaji kompetitif</strong> — lowongan dengan range gaji jelas mendapat 3× lebih banyak pelamar berkualitas
              </div>
              <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-sm text-orange-700 dark:text-orange-300">
                📍 <strong>Lokasi & fleksibilitas</strong> — sebutkan apakah ada opsi WFH atau hybrid untuk memperluas jangkauan kandidat
              </div>
            </CardContent>
          </Card> */}

          {/* SALARY REFERENCE */}
          <Card>
            <CardHeader>
              <CardTitle>Referensi Gaji 2025</CardTitle>
              <CardDescription>Rata-rata gaji per bulan di Indonesia</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {[
                { role: "Fresh Graduate IT", range: "Rp 4–6 juta" },
                { role: "Junior Developer", range: "Rp 6–10 juta" },
                { role: "Mid Developer", range: "Rp 10–18 juta" },
                { role: "Senior Developer", range: "Rp 18–35 juta" },
                { role: "UI/UX Designer", range: "Rp 6–15 juta" },
                { role: "Data Analyst", range: "Rp 7–15 juta" },
              ].map((item) => (
                <div
                  key={item.role}
                  className="flex justify-between items-center py-1.5 border-b border-gray-100 dark:border-gray-700 last:border-0"
                >
                  <span className="text-gray-600 dark:text-gray-400">{item.role}</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">{item.range}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}