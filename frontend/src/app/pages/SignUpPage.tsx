import { useState, useRef, useCallback } from "react";
import {
  User,
  Building2,
  Upload,
  Moon,
  Sun,
  ArrowRight,
  ArrowLeft,
  Camera,
  Globe,
  Phone,
  MapPin,
  Linkedin,
  Users,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate, Link } from "react-router";
import { useApp } from "../context/AppContext";

/* ================================================================
   TYPES
================================================================ */
type Role = "Worker" | "Company";
type Step = "register" | "profile";

interface WorkerProfileData {
  full_name: string;
  username: string;
  phone_number: string;
  date_of_birth: string;
  gender: "Male" | "Female" | "";
  city: string;
  country: string;
  bio: string;
  linkedin_profile: string;
  portofolio_url: string;
  profile_photo: File | null;
}

interface CompanyProfileData {
  pic_name: string;
  username: string;
  phone_number: string;
  company_website: string;
  company_size: string;
  logo: File | null;
}

/* ================================================================
   CONSTANTS
================================================================ */
const COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Argentina","Armenia",
  "Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Belarus",
  "Belgium","Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina",
  "Botswana","Brazil","Brunei","Bulgaria","Burkina Faso","Burundi","Cambodia",
  "Cameroon","Canada","Chad","Chile","China","Colombia","Costa Rica","Croatia",
  "Cuba","Cyprus","Czech Republic","Denmark","Ecuador","Egypt","El Salvador",
  "Estonia","Ethiopia","Finland","France","Georgia","Germany","Ghana","Greece",
  "Guatemala","Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq",
  "Ireland","Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya",
  "Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Libya","Lithuania",
  "Luxembourg","Malaysia","Maldives","Mali","Malta","Mexico","Moldova",
  "Mongolia","Morocco","Mozambique","Myanmar","Namibia","Nepal","Netherlands",
  "New Zealand","Nicaragua","Nigeria","North Korea","Norway","Oman","Pakistan",
  "Panama","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania",
  "Russia","Rwanda","Saudi Arabia","Senegal","Serbia","Singapore","Slovakia",
  "Slovenia","Somalia","South Africa","South Korea","Spain","Sri Lanka","Sudan",
  "Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand",
  "Tunisia","Turkey","Turkmenistan","Uganda","Ukraine","United Arab Emirates",
  "United Kingdom","United States","Uruguay","Uzbekistan","Venezuela","Vietnam",
  "Yemen","Zambia","Zimbabwe",
];

/* ================================================================
   SHARED STYLES
================================================================ */
const inputCls =
  "w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all text-sm";

/* ================================================================
   FIELD WRAPPER
================================================================ */
function Field({
  label,
  icon,
  fieldId,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  fieldId?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={fieldId}
        className="text-xs font-semibold uppercase tracking-widest text-slate-400"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-4 text-slate-400 pointer-events-none z-10">
            {icon}
          </span>
        )}
        <div className={`w-full ${icon ? "[&>*]:pl-11" : ""}`}>{children}</div>
      </div>
    </div>
  );
}

/* ================================================================
   COUNTRY COMBOBOX
   Bisa diketik bebas ATAU dipilih dari dropdown daftar negara
================================================================ */
function CountryCombobox({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = query
    ? COUNTRIES.filter((c) =>
        c.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : COUNTRIES.slice(0, 8);

  const handleSelect = (country: string) => {
    onChange(country);
    setQuery(country);
    setOpen(false);
  };

  const handleBlur = () => {
    // Delay agar click pada option sempat terpicu dulu
    setTimeout(() => setOpen(false), 150);
    // Kalau yang diketik tidak ada di daftar, tetap simpan apa adanya (free-type)
    onChange(query);
  };

  return (
    <div className="relative w-full">
      <input
        ref={inputRef}
        id="wp-country"
        title="Country"
        className={inputCls}
        placeholder="Indonesia"
        value={query}
        autoComplete="off"
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={handleBlur}
      />
      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />

      {open && filtered.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl max-h-52 overflow-y-auto">
          {filtered.map((c) => (
            <li
              key={c}
              onMouseDown={() => handleSelect(c)}
              className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors ${
                c === value
                  ? "bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300 font-medium"
                  : "text-slate-700 dark:text-slate-200"
              }`}
            >
              {c}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ================================================================
   WORKER PROFILE FORM
   ⚠️ Komponen ini HARUS didefinisikan di LUAR SignUpPage
      agar tidak di-unmount setiap re-render (penyebab fokus hilang)
================================================================ */
function WorkerProfileForm({
  data,
  onChange,
  cvName,
  onCvChange,
  photoPreview,
  onPhotoChange,
  loading,
  onSubmit,
  onSkip,
}: {
  data: WorkerProfileData;
  onChange: (patch: Partial<WorkerProfileData>) => void;
  cvName: string;
  onCvChange: (file: File) => void;
  photoPreview: string | null;
  onPhotoChange: (file: File, preview: string) => void;
  loading: boolean;
  onSubmit: () => void;
  onSkip: () => void;
}) {
  return (
    <div className="space-y-5">
      {/* Avatar upload */}
      <div className="flex justify-center mb-2">
        <label className="relative cursor-pointer" aria-label="Upload profile photo">
          <div
            className={`w-24 h-24 rounded-full flex items-center justify-center overflow-hidden border-4 ${
              photoPreview
                ? "border-sky-500"
                : "border-dashed border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900/70"
            }`}
          >
            {photoPreview ? (
              <img src={photoPreview} alt="Profile preview" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-8 h-8 text-slate-400" />
            )}
          </div>
          <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-sky-500 flex items-center justify-center shadow-lg">
            <Upload className="w-3.5 h-3.5 text-white" />
          </div>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            title="Upload profile photo"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onPhotoChange(f, URL.createObjectURL(f));
            }}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Full Name" fieldId="wp-full-name" icon={<User className="w-4 h-4" />}>
          <input
            id="wp-full-name"
            title="Full Name"
            className={inputCls}
            placeholder="John Doe"
            value={data.full_name}
            onChange={(e) => onChange({ full_name: e.target.value })}
          />
        </Field>
        <Field label="Username" fieldId="wp-username">
          <input
            id="wp-username"
            title="Username"
            className={inputCls}
            placeholder="johndoe"
            value={data.username}
            onChange={(e) => onChange({ username: e.target.value })}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Phone" fieldId="wp-phone" icon={<Phone className="w-4 h-4" />}>
          <input
            id="wp-phone"
            title="Phone Number"
            className={inputCls}
            placeholder="+628123456789"
            value={data.phone_number}
            onChange={(e) => onChange({ phone_number: e.target.value })}
          />
        </Field>
        <Field label="Date of Birth" fieldId="wp-dob">
          <input
            id="wp-dob"
            title="Date of Birth"
            type="date"
            className={inputCls}
            value={data.date_of_birth}
            onChange={(e) => onChange({ date_of_birth: e.target.value })}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="City" fieldId="wp-city" icon={<MapPin className="w-4 h-4" />}>
          <input
            id="wp-city"
            title="City"
            className={inputCls}
            placeholder="Jakarta"
            value={data.city}
            onChange={(e) => onChange({ city: e.target.value })}
          />
        </Field>
        <Field label="Country" fieldId="wp-country">
          <CountryCombobox
            value={data.country}
            onChange={(v) => onChange({ country: v })}
          />
        </Field>
      </div>

      <Field label="Gender">
        <div className="grid grid-cols-2 gap-3">
          {(["Male", "Female"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onChange({ gender: g })}
              className={`py-3 rounded-xl text-sm font-medium transition-all ${
                data.gender === g
                  ? "bg-sky-500 text-white shadow-lg shadow-sky-500/30"
                  : "bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:dark:border-slate-600"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Bio" fieldId="wp-bio">
        <textarea
          id="wp-bio"
          title="Bio"
          className={`${inputCls} resize-none h-24`}
          placeholder="Tell employers about yourself..."
          value={data.bio}
          onChange={(e) => onChange({ bio: e.target.value })}
        />
      </Field>

      <Field label="LinkedIn" fieldId="wp-linkedin" icon={<Linkedin className="w-4 h-4" />}>
        <input
          id="wp-linkedin"
          title="LinkedIn Profile URL"
          className={inputCls}
          placeholder="https://linkedin.com/in/..."
          value={data.linkedin_profile}
          onChange={(e) => onChange({ linkedin_profile: e.target.value })}
        />
      </Field>

      <Field label="Portfolio URL" fieldId="wp-portfolio" icon={<Globe className="w-4 h-4" />}>
        <input
          id="wp-portfolio"
          title="Portfolio URL"
          className={inputCls}
          placeholder="https://yourportfolio.com"
          value={data.portofolio_url}
          onChange={(e) => onChange({ portofolio_url: e.target.value })}
        />
      </Field>

      {/* CV upload */}
      <label
        aria-label="Upload CV or resume"
        className="flex items-center gap-4 p-4 rounded-xl border-2 border-dashed border-sky-500/30 bg-sky-500/5 cursor-pointer hover:border-sky-500/50 transition-all"
      >
        <div className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center flex-shrink-0">
          <Upload className="w-5 h-5 text-sky-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
            {cvName || "Upload CV / Resume"}
          </p>
          <p className="text-xs text-slate-500">.pdf, .doc, .docx</p>
        </div>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          className="hidden"
          title="Upload CV or resume"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onCvChange(f);
          }}
        />
      </label>

      <div className="flex flex-col-reverse sm:grid sm:grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={onSkip}
          className="py-3.5 rounded-xl bg-slate-100 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-medium transition-colors"
        >
          Skip for now
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className="py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-sky-500/30"
        >
          {loading ? "Saving..." : <><span>Save Profile</span><ArrowRight className="w-4 h-4" /></>}
        </button>
      </div>
    </div>
  );
}

/* ================================================================
   COMPANY PROFILE FORM
   ⚠️ Sama — HARUS di luar SignUpPage
================================================================ */
function CompanyProfileForm({
  data,
  onChange,
  logoPreview,
  onLogoChange,
  loading,
  onSubmit,
  onSkip,
}: {
  data: CompanyProfileData;
  onChange: (patch: Partial<CompanyProfileData>) => void;
  logoPreview: string | null;
  onLogoChange: (file: File, preview: string) => void;
  loading: boolean;
  onSubmit: () => void;
  onSkip: () => void;
}) {
  return (
    <div className="space-y-5">
      {/* Logo upload */}
      <div className="flex justify-center mb-2">
        <label className="relative cursor-pointer" aria-label="Upload company logo">
          <div
            className={`w-24 h-24 rounded-2xl flex items-center justify-center overflow-hidden border-4 ${
              logoPreview
                ? "border-blue-500"
                : "border-dashed border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900/70"
            }`}
          >
            {logoPreview ? (
              <img src={logoPreview} alt="Company logo preview" className="w-full h-full object-contain p-2" />
            ) : (
              <Building2 className="w-8 h-8 text-slate-400" />
            )}
          </div>
          <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
            <Upload className="w-3.5 h-3.5 text-white" />
          </div>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            title="Upload company logo"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onLogoChange(f, URL.createObjectURL(f));
            }}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="PIC Name" fieldId="cp-pic-name" icon={<User className="w-4 h-4" />}>
          <input
            id="cp-pic-name"
            title="PIC Name"
            className={inputCls}
            placeholder="Person in Charge"
            value={data.pic_name}
            onChange={(e) => onChange({ pic_name: e.target.value })}
          />
        </Field>
        <Field label="Username" fieldId="cp-username">
          <input
            id="cp-username"
            title="Username"
            className={inputCls}
            placeholder="@company"
            value={data.username}
            onChange={(e) => onChange({ username: e.target.value })}
          />
        </Field>
      </div>

      <Field label="Phone" fieldId="cp-phone" icon={<Phone className="w-4 h-4" />}>
        <input
          id="cp-phone"
          title="Phone Number"
          className={inputCls}
          placeholder="+628123456789"
          value={data.phone_number}
          onChange={(e) => onChange({ phone_number: e.target.value })}
        />
      </Field>

      <Field label="Company Website" fieldId="cp-website" icon={<Globe className="w-4 h-4" />}>
        <input
          id="cp-website"
          title="Company Website"
          className={inputCls}
          placeholder="https://yourcompany.com"
          value={data.company_website}
          onChange={(e) => onChange({ company_website: e.target.value })}
        />
      </Field>

      <Field label="Company Size" fieldId="cp-size" icon={<Users className="w-4 h-4" />}>
        <select
          id="cp-size"
          className={`${inputCls} appearance-none`}
          title="Company size"
          value={data.company_size}
          onChange={(e) => onChange({ company_size: e.target.value })}
        >
          <option value="">Select size...</option>
          <option value="1">1–10 employees</option>
          <option value="11">11–50 employees</option>
          <option value="51">51–200 employees</option>
          <option value="201">201–500 employees</option>
          <option value="501">501–1000 employees</option>
          <option value="1001">1000+ employees</option>
        </select>
      </Field>

      <div className="flex flex-col-reverse sm:grid sm:grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={onSkip}
          className="py-3.5 rounded-xl bg-slate-100 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-medium transition-colors"
        >
          Skip for now
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className="py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-blue-500/30"
        >
          {loading ? "Saving..." : <><span>Save Profile</span><ArrowRight className="w-4 h-4" /></>}
        </button>
      </div>
    </div>
  );
}

/* ================================================================
   STEP INDICATOR (juga di luar agar stabil)
================================================================ */
function StepIndicator({ step }: { step: Step }) {
  const current = step === "register" ? 0 : 1;
  return (
    <div className="flex items-center justify-center gap-3 mb-8">
      {["Create Account", "Setup Profile"].map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} className="flex items-center gap-3">
            {i > 0 && (
              <div
                className={`h-px w-10 transition-all duration-500 ${
                  done ? "bg-sky-500" : "bg-slate-200 dark:bg-slate-700"
                }`}
              />
            )}
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  done
                    ? "bg-sky-500 text-white"
                    : active
                    ? "bg-sky-500 text-white shadow-lg shadow-sky-500/40"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-400"
                }`}
              >
                {done ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span
                className={`text-xs font-medium hidden sm:block ${
                  active ? "text-slate-900 dark:text-white" : "text-slate-400"
                }`}
              >
                {label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ================================================================
   MAIN PAGE
================================================================ */
export default function SignUpPage() {
  const { register, updateProfile, saveWorkerProfile, saveCompanyProfile, darkMode, toggleDarkMode } =
    useApp();
  const navigate = useNavigate();

  /* ---------- Global ---------- */
  const [step, setStep] = useState<Step>("register");
  const [role, setRole] = useState<Role>("Worker");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* ---------- Register ---------- */
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [registeredAccount, setRegisteredAccount] = useState<{
    email: string;
    role: Role;
  } | null>(null);

  /* ---------- Worker profile ---------- */
  const [workerProfile, setWorkerProfile] = useState<WorkerProfileData>({
    full_name: "",
    username: "",
    phone_number: "",
    date_of_birth: "",
    gender: "",
    city: "",
    country: "",
    bio: "",
    linkedin_profile: "",
    portofolio_url: "",
    profile_photo: null,
  });
  const [workerPhotoPreview, setWorkerPhotoPreview] = useState<string | null>(null);
  const [cvName, setCvName] = useState("");
  const cvFileRef = useRef<File | null>(null);

  /* ---------- Company profile ---------- */
  const [companyProfile, setCompanyProfile] = useState<CompanyProfileData>({
    pic_name: "",
    username: "",
    phone_number: "",
    company_website: "",
    company_size: "",
    logo: null,
  });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  /* ================================================================
     PATCH HELPERS — pakai useCallback agar referensi stabil
  ================================================================ */
  const patchWorker = useCallback(
    (patch: Partial<WorkerProfileData>) =>
      setWorkerProfile((prev) => ({ ...prev, ...patch })),
    [],
  );

  const patchCompany = useCallback(
    (patch: Partial<CompanyProfileData>) =>
      setCompanyProfile((prev) => ({ ...prev, ...patch })),
    [],
  );

  const handleWorkerPhotoChange = useCallback((file: File, preview: string) => {
    setWorkerProfile((prev) => ({ ...prev, profile_photo: file }));
    setWorkerPhotoPreview(preview);
  }, []);

  const handleLogoChange = useCallback((file: File, preview: string) => {
    setCompanyProfile((prev) => ({ ...prev, logo: file }));
    setLogoPreview(preview);
  }, []);

  const handleCvChange = useCallback((file: File) => {
    setCvName(file.name);
    cvFileRef.current = file;
  }, []);

  /* ================================================================
     REGISTER HANDLERS
  ================================================================ */
  const handleWorkerRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const cleanName = name.trim();
      const cleanUsername = username.trim();
      const cleanEmail = email.trim();

      if (!cleanName || !cleanUsername || !cleanEmail || !password) {
        setError("Harap lengkapi semua kolom pendaftaran.");
        return;
      }
      if (password.length < 8) {
        setError("Password minimal harus 8 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Password tidak sama");
        return;
      }

      if (
        registeredAccount &&
        registeredAccount.email === cleanEmail &&
        registeredAccount.role === "Worker"
      ) {
        setWorkerProfile((p) => ({
          ...p,
          full_name: cleanName,
          username: cleanUsername,
        }));
        setStep("profile");
        return;
      }

      const regResult = await register({
        username: cleanUsername,
        full_name: cleanName,
        email: cleanEmail,
        password,
        role: "Worker",
      });
      if (!regResult.success) {
        setError(regResult.error || "Register gagal");
        return;
      }

      setRegisteredAccount({ email: cleanEmail, role: "Worker" });
      setWorkerProfile((p) => ({
        ...p,
        full_name: cleanName,
        username: cleanUsername,
      }));
      setStep("profile");
    } catch {
      setError("Register failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const cleanName = name.trim();
      const cleanUsername = username.trim();
      const cleanCompany = companyName.trim();
      const cleanEmail = email.trim();

      if (!cleanName || !cleanUsername || !cleanCompany || !cleanEmail || !password) {
        setError("Harap lengkapi semua kolom pendaftaran.");
        return;
      }
      if (password.length < 8) {
        setError("Password minimal harus 8 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Password tidak sama");
        return;
      }

      if (
        registeredAccount &&
        registeredAccount.email === cleanEmail &&
        registeredAccount.role === "Company"
      ) {
        setCompanyProfile((p) => ({
          ...p,
          username: cleanUsername,
          pic_name: cleanName,
        }));
        setStep("profile");
        return;
      }

      const regResult = await register({
        username: cleanUsername,
        pic_name: cleanName,
        email: cleanEmail,
        password,
        role: "Company",
        company_name: cleanCompany,
      });
      if (!regResult.success) {
        setError(regResult.error || "Register gagal");
        return;
      }

      setRegisteredAccount({ email: cleanEmail, role: "Company" });
      setCompanyProfile((p) => ({
        ...p,
        username: cleanUsername,
        pic_name: cleanName,
      }));
      setStep("profile");
    } catch {
      setError("Register failed");
    } finally {
      setLoading(false);
    }
  };

  /* ================================================================
     PROFILE SUBMIT HANDLERS
  ================================================================ */
  const handleWorkerProfileSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      updateProfile({
        name: workerProfile.full_name,
        username: workerProfile.username,
        phone: workerProfile.phone_number,
        bio: workerProfile.bio,
        linkedinUrl: workerProfile.linkedin_profile,
        portfolioUrl: workerProfile.portofolio_url,
      });

      const result = await saveWorkerProfile({
        full_name: workerProfile.full_name,
        username: workerProfile.username,
        phone_number: workerProfile.phone_number,
        date_of_birth: workerProfile.date_of_birth,
        gender: workerProfile.gender,
        city: workerProfile.city,
        country: workerProfile.country,
        bio: workerProfile.bio,
        linkedin_profile: workerProfile.linkedin_profile,
        portofolio_url: workerProfile.portofolio_url,
        profile_photo: workerProfile.profile_photo,
        cv: cvFileRef.current,
      });

      if (!result.success) {
        setError(result.error || "Gagal menyimpan profil");
        return;
      }

      navigate("/graduate");
    } catch {
      setError("Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyProfileSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      updateProfile({
        name: companyProfile.pic_name,
        username: companyProfile.username,
        phone: companyProfile.phone_number,
        companyName,
        companyWebsite: companyProfile.company_website,
        teamSize: companyProfile.company_size,
      });

      const result = await saveCompanyProfile({
        pic_name: companyProfile.pic_name,
        username: companyProfile.username,
        phone_number: companyProfile.phone_number,
        company_name: companyName,
        company_website: companyProfile.company_website,
        company_size: companyProfile.company_size,
        logo: companyProfile.logo,
      });

      if (!result.success) {
        setError(result.error || "Gagal menyimpan profil");
        return;
      }

      navigate("/company");
    } catch {
      setError("Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  /* ================================================================
     RENDER
  ================================================================ */
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-white dark:from-slate-900 dark:to-slate-800 p-6">
      {/* Theme toggle */}
      <button
        onClick={toggleDarkMode}
        aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        className="fixed top-6 right-6 w-11 h-11 rounded-xl bg-white/80 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-white shadow-lg z-10"
      >
        {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-lg rounded-3xl bg-white/90 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 shadow-2xl p-8 backdrop-blur-xl"
        >
          <StepIndicator step={step} />

          {/* ---- REGISTER STEP ---- */}
          {step === "register" && (
            <>
              <div className="mb-7 text-center">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-1.5">
                  Create Account
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Join SmartHire today</p>
              </div>

              {/* Role selector */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {(["Worker", "Company"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRole(r);
                      setError("");
                    }}
                    className={`py-3 rounded-xl font-medium transition-all text-sm ${
                      role === r
                        ? r === "Worker"
                          ? "bg-sky-500 text-white shadow-lg shadow-sky-500/30"
                          : "bg-blue-500 text-white shadow-lg shadow-blue-500/30"
                        : "bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:dark:bg-slate-700/60"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      {r === "Worker" ? <User className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                      {r}
                    </div>
                  </button>
                ))}
              </div>

              {error && (
                <div className="mb-5 p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-300 text-sm">
                  {error}
                </div>
              )}

              {role === "Worker" && (
                <form onSubmit={handleWorkerRegister} className="space-y-3.5">
                  <input aria-label="Full Name" title="Full Name" type="text" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                  <input aria-label="Username" title="Username" type="text" required placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className={inputCls} />
                  <input aria-label="Email" title="Email" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                  <div className="relative">
                    <input aria-label="Password" title="Password" type={showPassword ? "text" : "password"} required placeholder="Password (min. 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} pr-11`} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <input aria-label="Repeat Password" title="Repeat Password" type={showPassword ? "text" : "password"} required placeholder="Repeat Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputCls} />

                  <button type="submit" disabled={loading} className="w-full py-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-semibold disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20">
                    {loading ? "Loading..." : <><span>Continue</span><ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
              )}

              {role === "Company" && (
                <form onSubmit={handleCompanyRegister} className="space-y-3.5">
                  <input aria-label="PIC Name" title="PIC Name" type="text" required placeholder="PIC Name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                  <input aria-label="Username" title="Username" type="text" required placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className={inputCls} />
                  <input aria-label="Company Name" title="Company Name" type="text" required placeholder="Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className={inputCls} />
                  <input aria-label="Company Email" title="Company Email" type="email" required placeholder="Company Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                  <div className="relative">
                    <input aria-label="Password" title="Password" type={showPassword ? "text" : "password"} required placeholder="Password (min. 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} pr-11`} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <input aria-label="Repeat Password" title="Repeat Password" type={showPassword ? "text" : "password"} required placeholder="Repeat Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputCls} />

                  <button type="submit" disabled={loading} className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
                    {loading ? "Loading..." : <><span>Continue</span><ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
              )}

              <button type="button" onClick={() => navigate("/")} className="w-full py-4 rounded-xl mt-4 bg-slate-100 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium text-sm transition-colors">
                Cancel
              </button>

              <div className="mt-6 text-center">
                <Link to="/signin" className="text-sky-500 hover:underline text-sm font-medium">
                  Already have an account? Sign In
                </Link>
              </div>
            </>
          )}

          {/* ---- PROFILE STEP ---- */}
          {step === "profile" && (
            <>
              <div className="mb-7">
                <button
                  onClick={() => setStep("register")}
                  className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white mb-4 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {role === "Worker" ? "Your Profile" : "Company Profile"}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                  Help {role === "Worker" ? "employers" : "candidates"} know you better
                </p>
              </div>

              {error && (
                <div className="mb-5 p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-300 text-sm">
                  {error}
                </div>
              )}

              {role === "Worker" ? (
                <WorkerProfileForm
                  data={workerProfile}
                  onChange={patchWorker}
                  cvName={cvName}
                  onCvChange={handleCvChange}
                  photoPreview={workerPhotoPreview}
                  onPhotoChange={handleWorkerPhotoChange}
                  loading={loading}
                  onSubmit={handleWorkerProfileSubmit}
                  onSkip={() => navigate("/graduate")}
                />
              ) : (
                <CompanyProfileForm
                  data={companyProfile}
                  onChange={patchCompany}
                  logoPreview={logoPreview}
                  onLogoChange={handleLogoChange}
                  loading={loading}
                  onSubmit={handleCompanyProfileSubmit}
                  onSkip={() => navigate("/company")}
                />
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>


    </div>
  );
}