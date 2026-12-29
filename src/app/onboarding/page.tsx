"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import {
    ChevronRight, ChevronLeft, GraduationCap, School, BookOpen,
    User, ChevronDown, MapPin, Phone, Check, Camera, Upload, CalendarDays,
} from "lucide-react";
import Image from "next/image";
import DatePicker from "@/components/ui/DatePicker";
import { getSchools, getLevels, getGuidances, subjectSlug, curriculumPath } from "@/services/data";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useTranslations } from "next-intl";
import ImageCropper from "@/components/ImageCropper";
import { AuthWaveShell } from "@/components/AuthWaveShell";
import "../courses/subject-cards.css";

const moroccanCities = [
    "Casablanca", "Rabat", "Marrakech", "Fes", "Tangier", "Agadir", "Meknes", "Oujda", "Kenitra", "Tetouan",
    "Safi", "Mohammedia", "Khouribga", "Beni Mellal", "El Jadida", "Taza", "Nador", "Settat", "Larache",
    "Ksar El Kebir", "Khemisset", "Guelmim", "Berrechid", "Oued Zem", "Fquih Ben Salah", "Taourirt",
    "Berkane", "Sidi Slimane", "Sidi Qacem", "Khenifra", "Taroudant", "Essaouira", "Tiznit", "Ouarzazate",
    "Errachidia", "Tan-Tan", "Sidi Ifni", "Dakhla", "Laayouine"
];

function calculateAge(birthdayStr: string): number {
    const birthday = new Date(birthdayStr + "T00:00");
    const today = new Date();
    let age = today.getFullYear() - birthday.getFullYear();
    const m = today.getMonth() - birthday.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthday.getDate())) age--;
    return age;
}

type PhotoMode = "avatar" | "upload";

export default function OnboardingPage() {
    const t = useTranslations("Onboarding");
    const { user, forceRefreshUser, logout } = useAuth();
    const { showSnackbar } = useSnackbar();
    const router = useRouter();
    const searchParams = useSearchParams();
    // ?pathOnly=1 — user already onboarded; they're only re-picking their study path
    // (school -> level -> guidance) and skipping personal info + photo.
    const pathOnly = searchParams.get('pathOnly') === '1';

    const [currentStep, setCurrentStep] = useState(pathOnly ? 2 : 0);
    const [showGenderDropdown, setShowGenderDropdown] = useState(false);
    const [showCitySuggestions, setShowCitySuggestions] = useState(false);
    const genderRef = useRef<HTMLDivElement>(null);

    // Profile photo state
    const [photoMode, setPhotoMode] = useState<PhotoMode>("avatar");
    const [isCropping, setIsCropping] = useState(false);
    const [cropImage, setCropImage] = useState<string | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [photoUploadStatus, setPhotoUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const confirmBtnRef = useRef<HTMLButtonElement>(null);

    const [selections, setSelections] = useState({
        birthday: "", gender: "", city: "", school: "", phone: "",
        schoolId: "", levelId: "", guidanceId: "",
    });
    const [birthdayInput, setBirthdayInput] = useState("");
    const [birthdayError, setBirthdayError] = useState<string | null>(null);
    const nativeDateRef = useRef<HTMLInputElement>(null);
    const [options, setOptions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Already-onboarded users shouldn't see this page (unless they're explicitly
    // re-picking their study path via ?pathOnly=1).
    const alreadyOnboarded = !!user?.selectedPath?.guidanceId;
    useEffect(() => {
        if (alreadyOnboarded && !pathOnly) {
            router.replace('/courses');
        }
    }, [alreadyOnboarded, pathOnly, router]);

    // Pre-fill from existing user data
    useEffect(() => {
        if (!user) return;
        setSelections(prev => ({
            ...prev,
            birthday: user.birthday
                ? new Date(user.birthday as any).toISOString().split('T')[0]
                : prev.birthday,
            gender:   (user.gender as string)  || prev.gender,
            city:     user.city                || prev.city,
            school:   user.schoolName          || prev.school,
            phone:    user.phone               || prev.phone,
            schoolId:   user.selectedPath?.schoolId   || prev.schoolId,
            levelId:    user.selectedPath?.levelId    || prev.levelId,
            guidanceId: user.selectedPath?.guidanceId || prev.guidanceId,
        }));
        // If user already has a photo, reflect that on the upload preview
        if (user.photoURL) {
            setPhotoPreview(user.photoURL.startsWith('http') ? user.photoURL : null);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id]);

    // Pre-fill from Google profile
    useEffect(() => {
        const stored = sessionStorage.getItem('googleOnboardingData');
        if (!stored) return;
        sessionStorage.removeItem('googleOnboardingData');
        try {
            const data = JSON.parse(stored) as { birthday?: string; city?: string };
            setSelections(prev => ({
                ...prev,
                ...(data.birthday ? { birthday: data.birthday } : {}),
                ...(data.city ? { city: data.city } : {}),
            }));
        } catch {}
    }, []);

    // Close gender dropdown on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (genderRef.current && !genderRef.current.contains(e.target as Node))
                setShowGenderDropdown(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    // Steps: 0=personal, 1=photo, 2=school, 3=level, 4=guidance
    const stepMeta = [
        { id: "personal",  title: t("personal_info_title"), desc: t("personal_info_desc"), icon: User },
        { id: "photo",     title: "Profile Picture",         desc: "Choose your look",       icon: Camera },
        { id: "school",    title: t("school_title"),         desc: t("school_desc"),          icon: School },
        { id: "level",     title: t("level_title"),          desc: t("level_desc"),           icon: GraduationCap },
        { id: "guidance",  title: t("guidance_title"),       desc: t("guidance_desc"),        icon: BookOpen },
    ];

    // wizard covers steps 2-4 (school/level/guidance), shown as 1-3
    const wizardStep = currentStep - 1; // 1, 2, 3
    const wizardStepLabels = [stepMeta[2].title, stepMeta[3].title, stepMeta[4].title];

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currentStep]);

    useEffect(() => {
        if (currentStep > 1) fetchOptions();
    }, [currentStep, selections.schoolId, selections.levelId]);

    const fetchOptions = async () => {
        setLoading(true);
        try {
            let res: any[] = [];
            if (currentStep === 2) {
                res = await getSchools();
                res.sort((a, b) => {
                    const priority = (title: string) => {
                        const l = title.toLowerCase();
                        if (l.includes("prim") || l.includes("ابتدا")) return 0;
                        if (l.includes("coll") || l.includes("إعدا")) return 1;
                        if (l.includes("lyc")  || l.includes("ثانو")) return 2;
                        return 3;
                    };
                    return priority(a.title) - priority(b.title);
                });
            } else if (currentStep === 3) {
                res = await getLevels(selections.schoolId);
                res.sort((a, b) => {
                    const priority = (t: string) => {
                        const l = t.toLowerCase();
                        if (l.includes("tronc") || l.includes("جذع")) return 0;
                        if (l.includes("1ère") || l.includes("أولى")) return 1;
                        if (l.includes("2ème") || l.includes("ثانية")) return 2;
                        return 3;
                    };
                    return priority(a.title) - priority(b.title);
                });
            } else if (currentStep === 4) {
                res = await getGuidances(selections.levelId);
                res.sort((a, b) => a.title.localeCompare(b.title));
            }
            setOptions(res);
        } catch (e) {
            console.error("Failed to fetch onboarding options:", e);
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            setCropImage(ev.target?.result as string);
            setIsCropping(true);
        };
        reader.readAsDataURL(file);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleCropSave = async (croppedBlob: Blob) => {
        setIsCropping(false);
        setPhotoPreview(URL.createObjectURL(croppedBlob));
        setPhotoUploadStatus("uploading");
        try {
            const formData = new FormData();
            formData.append("photo", croppedBlob, "profile.jpg");
            await api.post("/user/profile/photo", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            setPhotoUploadStatus("success");
            showSnackbar(t("photo_updated"), "success");
            setTimeout(() => setPhotoUploadStatus("idle"), 3000);
        } catch (err) {
            console.error("Photo upload failed:", err);
            setPhotoUploadStatus("error");
            showSnackbar(t("photo_failed"), "error");
            setTimeout(() => setPhotoUploadStatus("idle"), 3000);
        }
    };

    const handleStep0Next = async () => {
        try {
            await api.patch("/user/profile", {
                ...(selections.birthday  && { birthday:   selections.birthday }),
                ...(selections.gender    && { gender:     selections.gender }),
                ...(selections.city      && { city:       selections.city }),
                ...(selections.school    && { schoolName: selections.school }),
                ...(selections.phone     && { phone:      selections.phone }),
            });
        } catch (e) {
            console.error("Failed to save personal info:", e);
        }
        setCurrentStep(1);
    };

    const handlePhotoStepNext = async () => {
        if (photoMode === "avatar" && selections.gender) {
            try {
                await api.patch("/user/profile", {
                    photoURL: `/avatars/${selections.gender}.webp`,
                });
            } catch (e) {
                console.error("Failed to save avatar:", e);
            }
        }
        setCurrentStep(2);
    };

    const handleSelect = (id: string) => {
        const stepId = stepMeta[currentStep].id;
        setSelections(prev => ({ ...prev, [`${stepId}Id`]: id }));
        // School + Level auto-advance. Guidance (last step) requires explicit confirm.
        if (currentStep < stepMeta.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            setTimeout(() => {
                confirmBtnRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 80);
        }
    };

    const handleFinish = async (final: typeof selections) => {
        try {
            const selectedSchool   = (await getSchools()).find(s => s.id === final.schoolId);
            const selectedLevel    = (await getLevels(final.schoolId)).find(l => l.id === final.levelId);
            const selectedGuidance = (await getGuidances(final.levelId)).find(g => g.id === final.guidanceId);
            // Path-only re-onboarding only touches selectedPath + level (display titles).
            // First-time onboarding additionally persists the personal fields collected in step 0.
            const payload: Record<string, any> = {
                selectedPath: { schoolId: final.schoolId, levelId: final.levelId, guidanceId: final.guidanceId },
                level: {
                    school:   selectedSchool?.title   || "",
                    level:    selectedLevel?.title    || "",
                    guidance: selectedGuidance?.title || "",
                },
            };
            if (!pathOnly) {
                payload.birthday = final.birthday;
                payload.gender   = final.gender;
                payload.city       = final.city   || undefined;
                payload.schoolName = final.school || undefined;
                payload.phone      = final.phone  || undefined;
            }
            await api.patch("/user/profile", payload);
            // Load the user into global state for the first time now that onboarding is done
            await forceRefreshUser();
            // Hierarchical pretty URL: /courses/<school>/<level>[/<guidance>] — guidance
            // segment is omitted when the level has only one guidance.
            const levelGuidances = await getGuidances(final.levelId);
            const implicit = levelGuidances.length === 1;
            const target = selectedSchool && selectedLevel && selectedGuidance
                ? curriculumPath({
                    school:   { _id: selectedSchool.id,   title: selectedSchool.title,   slug: subjectSlug(selectedSchool.title) },
                    level:    { _id: selectedLevel.id,    title: selectedLevel.title,    slug: subjectSlug(selectedLevel.title) },
                    guidance: { _id: selectedGuidance.id, title: selectedGuidance.title, slug: subjectSlug(selectedGuidance.title), implicit },
                })
                : "/courses";
            router.push(target);
        } catch (e) {
            console.error("Failed to save profile:", e);
            showSnackbar(t("save_error"), "error");
        }
    };

    if (alreadyOnboarded && !pathOnly) return null;

    const age = selections.birthday ? calculateAge(selections.birthday) : null;
    const MIN_AGE = 7;
    const maxBirthday = (() => {
        const d = new Date();
        d.setFullYear(d.getFullYear() - MIN_AGE);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })();
    const isoToDMY = (iso: string) => {
        const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
    };
    const handleBirthdayTextChange = (raw: string) => {
        const digits = raw.replace(/\D/g, "").slice(0, 8);
        let formatted = digits;
        if (digits.length > 4) formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
        else if (digits.length > 2) formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        setBirthdayInput(formatted);

        if (digits.length === 0) {
            setBirthdayError(null);
            setSelections(prev => ({ ...prev, birthday: "" }));
            return;
        }
        if (digits.length < 8) {
            setBirthdayError(null);
            setSelections(prev => ({ ...prev, birthday: "" }));
            return;
        }
        const dd = parseInt(digits.slice(0, 2), 10);
        const mm = parseInt(digits.slice(2, 4), 10);
        const yyyy = parseInt(digits.slice(4, 8), 10);
        const currentYear = new Date().getFullYear();
        const candidate = new Date(yyyy, mm - 1, dd);
        const validDate =
            mm >= 1 && mm <= 12 &&
            dd >= 1 && dd <= 31 &&
            yyyy >= 1900 && yyyy <= currentYear &&
            candidate.getFullYear() === yyyy &&
            candidate.getMonth() === mm - 1 &&
            candidate.getDate() === dd;

        if (!validDate) {
            setBirthdayError("Use valid DD/MM/YYYY");
            setSelections(prev => ({ ...prev, birthday: "" }));
            return;
        }
        const iso = `${yyyy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
        const computedAge = calculateAge(iso);
        if (computedAge < MIN_AGE) {
            setBirthdayError(`Must be at least ${MIN_AGE} years old`);
            setSelections(prev => ({ ...prev, birthday: iso }));
            return;
        }
        setBirthdayError(null);
        setSelections(prev => ({ ...prev, birthday: iso }));
    };

    const tooYoung = age !== null && age < MIN_AGE;
    const labelClass = "font-semibold text-[13.5px] text-[#17261F] flex items-center gap-2" as const;
    const inputClass = "auth-input pl-9 pr-3 placeholder:text-[#7C8C82]/70" as const;
    const optionalBadge = (
        <span className="ml-auto text-[11px] font-medium text-[#7C8C82]">
            {t("optional")}
        </span>
    );

    return (
        <>
        <AuthWaveShell
            title={stepMeta[currentStep]?.title || t("personal_info_title")}
            subtitle={stepMeta[currentStep]?.desc || t("personal_info_desc")}
            allowOverflow
            maxWidthClass="max-w-[460px]"
            hideBack
        >
                {/* Global progress bar */}
                <div className="flex gap-1 mb-1">
                    {stepMeta.map((_, i) => (
                        <div
                            key={i}
                            className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= currentStep ? "bg-green" : "bg-green/15"}`}
                        />
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                    >

                        {/* ════════════════════════════════
                            STEP 0 — Personal Information
                        ════════════════════════════════ */}
                        {currentStep === 0 && (
                            <div className="space-y-3.5">
                                    {/* Row 1: Birthday | City */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className={labelClass}>
                                                {t("birthday")}
                                                {age !== null && !birthdayError && (
                                                    <span
                                                        className="ml-auto text-[10px] font-bold rounded-full px-2 py-0.5"
                                                        style={tooYoung
                                                            ? { background: "rgba(220,38,38,0.10)", color: "#dc2626" }
                                                            : { background: "rgba(31,92,67,0.10)", color: "#1F5C43" }}
                                                    >
                                                        {age}y
                                                    </span>
                                                )}
                                            </label>
                                            <div className="auth-input-wrap group">
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    value={birthdayInput || isoToDMY(selections.birthday)}
                                                    onChange={e => handleBirthdayTextChange(e.target.value)}
                                                    placeholder="DD/MM/YYYY"
                                                    maxLength={10}
                                                    className={`auth-input pl-3 pr-9 placeholder:text-[#7C8C82]/70 ${birthdayError ? "!border-red-500" : ""}`}
                                                />
                                                <input
                                                    ref={nativeDateRef}
                                                    type="date"
                                                    tabIndex={-1}
                                                    aria-hidden="true"
                                                    max={maxBirthday}
                                                    value={selections.birthday}
                                                    onChange={e => {
                                                        const val = e.target.value;
                                                        if (!val) return;
                                                        setSelections(prev => ({ ...prev, birthday: val }));
                                                        setBirthdayInput(isoToDMY(val));
                                                        setBirthdayError(null);
                                                    }}
                                                    className="sr-only"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const el = nativeDateRef.current;
                                                        if (!el) return;
                                                        if (typeof el.showPicker === "function") el.showPicker();
                                                        else el.click();
                                                    }}
                                                    aria-label="Open calendar"
                                                    className="absolute right-2.5 text-[#4E5F55] hover:text-[#1F5C43] transition-colors cursor-pointer"
                                                >
                                                    <CalendarDays size={16} />
                                                </button>
                                            </div>
                                            {birthdayError && (
                                                <p className="text-[11px] font-medium text-red-600">{birthdayError}</p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className={labelClass}>{t("city")}{optionalBadge}</label>
                                            <div className="relative">
                                                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-green/60 pointer-events-none" />
                                                <input
                                                    type="text"
                                                    value={selections.city}
                                                    onChange={e => { setSelections(p => ({ ...p, city: e.target.value })); setShowCitySuggestions(true); }}
                                                    onFocus={() => setShowCitySuggestions(true)}
                                                    onBlur={() => setTimeout(() => setShowCitySuggestions(false), 150)}
                                                    placeholder="City…"
                                                    autoComplete="off"
                                                    className="w-full pl-10 pr-3 py-3 rounded-[10px] border border-transparent bg-green/5 focus:border-green focus:bg-white focus:ring-4 focus:ring-green/5 outline-none transition-all text-sm font-medium text-dark placeholder:text-dark/30"
                                                />
                                                {showCitySuggestions && selections.city && moroccanCities.filter(c => c.toLowerCase().includes(selections.city.toLowerCase())).length > 0 && (
                                                    <div className="absolute z-50 left-0 right-0 top-full mt-1.5 bg-white border border-green/10 rounded-[10px] max-h-44 overflow-y-auto p-1.5" style={{ boxShadow: "0 16px 40px rgba(58,170,106,0.12), 0 4px 12px rgba(0,0,0,0.06)" }}>
                                                        {moroccanCities
                                                            .filter(c => c.toLowerCase().includes(selections.city.toLowerCase()))
                                                            .map(city => (
                                                                <button
                                                                    key={city}
                                                                    type="button"
                                                                    onMouseDown={e => e.preventDefault()}
                                                                    onClick={() => { setSelections(p => ({ ...p, city })); setShowCitySuggestions(false); }}
                                                                    className={`w-full px-3.5 py-2.5 text-left text-xs font-bold rounded-[10px] transition-all flex items-center justify-between ${selections.city === city ? "text-green bg-green/5" : "text-dark/70 hover:text-green hover:bg-green/5"}`}
                                                                >
                                                                    <span className="flex items-center gap-2">
                                                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${selections.city === city ? "bg-green" : "bg-green/20"}`} />
                                                                        {city}
                                                                    </span>
                                                                    {selections.city === city && <Check size={12} className="text-green" />}
                                                                </button>
                                                            ))
                                                        }
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Row 2: Gender | Phone */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5" ref={genderRef}>
                                            <label className={labelClass}>{t("gender")}</label>
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowGenderDropdown(v => !v)}
                                                    className={`auth-input px-3 text-left flex items-center justify-between ${showGenderDropdown ? "!border-[#1F5C43] ring-[3px] ring-[#1F5C43]/15" : ""} ${!selections.gender ? "text-[#7C8C82]/70" : "text-[#17261F]"}`}
                                                >
                                                    <span className="flex items-center gap-2.5">
                                                        {selections.gender ? (
                                                            <>
                                                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg shrink-0" style={{ background: "rgba(58,170,106,0.10)", color: "#3aaa6a" }}>
                                                                    {selections.gender === "male" ? (
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="10" cy="14" r="5"/><path d="M19 5l-5.4 5.4"/><path d="M15 5h4v4"/></svg>
                                                                    ) : (
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="9" r="5"/><path d="M12 14v7"/><path d="M9 18h6"/></svg>
                                                                    )}
                                                                </span>
                                                                <span className="font-bold">{selections.gender === "male" ? "Male" : "Female"}</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <User size={15} className="text-green/40 shrink-0" />
                                                                <span>Gender…</span>
                                                            </>
                                                        )}
                                                    </span>
                                                    <ChevronDown size={14} className={`shrink-0 transition-transform ${showGenderDropdown ? "rotate-180 text-green" : "text-dark/20"}`} />
                                                </button>

                                                <AnimatePresence>
                                                    {showGenderDropdown && (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 6, scale: 0.97 }}
                                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                                            exit={{ opacity: 0, y: 4, scale: 0.97 }}
                                                            transition={{ duration: 0.16, ease: [0.34, 1.4, 0.64, 1] }}
                                                            className="absolute z-50 left-0 right-0 top-full mt-1.5 bg-white border border-green/10 rounded-[10px] overflow-hidden p-1.5"
                                                            style={{ boxShadow: "0 16px 40px rgba(58,170,106,0.12), 0 4px 12px rgba(0,0,0,0.06)" }}
                                                        >
                                                            {["male", "female"].map(g => (
                                                                <button
                                                                    key={g}
                                                                    type="button"
                                                                    onClick={() => { setSelections(p => ({ ...p, gender: g })); setShowGenderDropdown(false); }}
                                                                    className="w-full px-3.5 py-2.5 text-left text-xs font-bold text-dark/70 hover:text-green hover:bg-green/5 rounded-[10px] transition-all flex items-center gap-2.5"
                                                                >
                                                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg shrink-0" style={{ background: "rgba(58,170,106,0.08)", color: "#3aaa6a" }}>
                                                                        {g === "male" ? (
                                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="10" cy="14" r="5"/><path d="M19 5l-5.4 5.4"/><path d="M15 5h4v4"/></svg>
                                                                        ) : (
                                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="9" r="5"/><path d="M12 14v7"/><path d="M9 18h6"/></svg>
                                                                        )}
                                                                    </span>
                                                                    {g === "male" ? "Male" : "Female"}
                                                                    {selections.gender === g && <Check size={12} className="text-green ml-auto" />}
                                                                </button>
                                                            ))}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className={labelClass}>{t("phone")}{optionalBadge}</label>
                                            <div className="relative">
                                                <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-green/50" />
                                                <input
                                                    type="tel"
                                                    value={selections.phone}
                                                    onChange={e => setSelections(p => ({ ...p, phone: e.target.value }))}
                                                    className={inputClass}
                                                    placeholder="06…"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className={`${labelClass} text-dark/40`}>{t("school_name")}{optionalBadge}</label>
                                        <div className="relative">
                                            <School size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-green/50" />
                                            <input
                                                type="text"
                                                value={selections.school}
                                                onChange={e => setSelections(p => ({ ...p, school: e.target.value }))}
                                                className={inputClass}
                                                placeholder="e.g. Lycée Hassan II"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 mt-1">
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                // If the user hasn't finished registering/onboarding, cancel and delete the incomplete account.
                                                if (!pathOnly && !alreadyOnboarded) {
                                                    try {
                                                        await api.delete("/user/profile");
                                                    } catch (e) {
                                                        console.error("Failed to cancel incomplete registration:", e);
                                                    }
                                                }
                                                await logout();
                                                router.replace("/");
                                            }}
                                            className="py-2.5 px-5 rounded-[10px] border border-[#7C8C82]/60 text-[#17261F] font-bold text-sm hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all flex items-center justify-center gap-1.5 active:scale-95"
                                        >
                                            <ChevronLeft size={16} />
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleStep0Next}
                                            disabled={!selections.birthday || !selections.gender || tooYoung}
                                            className="py-2.5 px-6 bg-green text-white font-bold rounded-[10px] hover:shadow-xl hover:shadow-green/20 transition-all flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-40 text-sm"
                                        >
                                            Next
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                            </div>
                        )}

                        {/* ════════════════════════════════
                            STEP 1 — Profile Picture
                        ════════════════════════════════ */}
                        {currentStep === 1 && (
                                <div className="space-y-4">
                                    {/* Mode tabs */}
                                    <div className="flex gap-2 p-1 bg-green/5 rounded-[10px]">
                                        {(["avatar", "upload"] as const).map((mode) => (
                                            <button
                                                key={mode}
                                                type="button"
                                                onClick={() => setPhotoMode(mode)}
                                                className={`flex-1 py-2.5 rounded-[10px] text-sm font-bold transition-all ${
                                                    photoMode === mode
                                                        ? "bg-white text-green shadow-sm shadow-green/10"
                                                        : "text-dark/40 hover:text-dark/60"
                                                }`}
                                            >
                                                {mode === "avatar" ? "Avatar" : "Upload Photo"}
                                            </button>
                                        ))}
                                    </div>

                                    <AnimatePresence mode="wait">
                                        {photoMode === "avatar" ? (
                                            <motion.div
                                                key="avatar"
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -6 }}
                                                transition={{ duration: 0.22 }}
                                                className="flex flex-col items-center gap-4 py-2"
                                            >
                                                {selections.gender ? (
                                                    <>
                                                        <div className="relative">
                                                            <div className="absolute inset-x-1 -inset-y-2 bg-gradient-to-tr from-green/20 to-emerald-400/20 rounded-[2.5rem] -z-10 blur-2xl" />
                                                            <div className="w-36 h-36 rounded-[2rem] overflow-hidden border-[3px] border-green shadow-xl relative">
                                                                <Image
                                                                    src={`/avatars/${selections.gender}.webp`}
                                                                    alt={`${selections.gender} avatar`}
                                                                    fill
                                                                    className="object-cover"
                                                                    unoptimized
                                                                />
                                                            </div>
                                                        </div>
                                                        <p className="text-sm font-bold text-dark/50">
                                                            {selections.gender === "male" ? "Male" : "Female"} avatar selected
                                                        </p>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div className="w-36 h-36 rounded-[2rem] border-2 border-dashed border-green/20 bg-green/[0.02] flex items-center justify-center">
                                                            <User size={48} className="text-green/20" />
                                                        </div>
                                                        <p className="text-sm text-dark/40 font-medium text-center">
                                                            Go back to select your gender first
                                                        </p>
                                                    </>
                                                )}
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="upload"
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -6 }}
                                                transition={{ duration: 0.22 }}
                                                className="flex flex-col items-center gap-4 py-2"
                                            >
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/jpeg,image/jpg,image/png,image/gif"
                                                    className="hidden"
                                                    onChange={handlePhotoChange}
                                                />
                                                <div
                                                    className="relative group cursor-pointer"
                                                    onClick={() => fileInputRef.current?.click()}
                                                >
                                                    <div className="absolute inset-x-1 -inset-y-2 bg-gradient-to-tr from-green/20 to-emerald-400/20 rounded-[2.5rem] -z-10 blur-2xl group-hover:blur-3xl transition-all duration-500" />
                                                    {photoPreview ? (
                                                        <div className="w-36 h-36 rounded-[2rem] overflow-hidden border-[3px] border-green shadow-xl relative">
                                                            <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                                                            <div className="absolute inset-0 bg-dark/0 group-hover:bg-dark/30 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                                                                <Camera size={28} className="text-white" />
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="w-36 h-36 rounded-[2rem] border-2 border-dashed border-green/30 bg-green/[0.03] group-hover:border-green group-hover:bg-green/5 transition-all flex flex-col items-center justify-center gap-2">
                                                            <Upload size={32} className="text-green/40 group-hover:text-green transition-colors" />
                                                            <span className="text-xs font-bold text-green/40 group-hover:text-green transition-colors">Choose photo</span>
                                                        </div>
                                                    )}
                                                    {photoPreview && (
                                                        <div className="absolute -bottom-1 -right-1 bg-green text-white p-1.5 rounded-full border-2 border-white shadow-md group-hover:scale-110 transition-transform">
                                                            <Camera size={14} />
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-xs font-bold text-green/50 uppercase tracking-widest">
                                                    {photoUploadStatus === "uploading" ? "Uploading..." :
                                                     photoUploadStatus === "success" ? "✓ Uploaded" :
                                                     photoPreview ? "Tap to change" : "Profile Photo"}
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Next */}
                                    <button
                                        onClick={handlePhotoStepNext}
                                        disabled={photoMode === "avatar" && !selections.gender}
                                        className="w-full py-3 bg-green text-white font-bold rounded-[10px] hover:shadow-xl hover:shadow-green/20 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-40 text-sm"
                                    >
                                        {t("next")} <ChevronRight size={18} />
                                    </button>

                                    <button
                                        onClick={() => setCurrentStep(0)}
                                        className="btn-back w-full justify-center"
                                    >
                                        <ChevronLeft size={14} className="btn-back-arrow" />
                                        {t("back")}
                                    </button>
                                </div>
                        )}

                        {/* ════════════════════════════════
                            STEPS 2-4 — School / Level / Guidance
                        ════════════════════════════════ */}
                        {currentStep > 1 && (
                            <div className="space-y-3">
                                <div className="animate-slide-up">
                                    <div className="mb-3 flex items-center justify-between gap-3">
                                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            Step {wizardStep} of 3
                                        </p>

                                        {/* Step dots (1-3 for school/level/guidance) */}
                                        <div className="flex items-center gap-2">
                                            {[1, 2, 3].map(s => (
                                                <div key={s} className="flex items-center gap-2">
                                                    <div className={`step-dot ${s < wizardStep ? "step-dot-past" : s === wizardStep ? "step-dot-active" : "step-dot-future"}`}>
                                                        {s < wizardStep ? "✓" : s}
                                                    </div>
                                                    {s < 3 && (
                                                        <div className={`step-line ${s < wizardStep ? "step-line-done" : "step-line-pending"}`} />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                                        {loading ? (
                                            Array(3).fill(0).map((_, i) => (
                                                <div key={i} className="selection-skeleton" style={{ animationDelay: `${i * 70}ms` }} />
                                            ))
                                        ) : options.length === 0 ? (
                                            <div className="py-8 text-center text-sm text-green/40 font-medium">
                                                Nothing found — check your connection.
                                            </div>
                                        ) : (
                                            options.map((item, index) => {
                                                const currentSelectionId =
                                                    currentStep === 2 ? selections.schoolId :
                                                    currentStep === 3 ? selections.levelId :
                                                    selections.guidanceId;
                                                const isSelected = item.id === currentSelectionId;
                                                return (
                                                    <button
                                                        key={item.id}
                                                        onClick={() => handleSelect(item.id)}
                                                        className="selection-card"
                                                        style={{
                                                            animationDelay: `${index * 40}ms`,
                                                            ...(isSelected ? {
                                                                borderColor: "rgba(58,170,106,0.5)",
                                                                background: "rgba(58,170,106,0.04)",
                                                                boxShadow: "0 0 0 3px rgba(58,170,106,0.08)",
                                                            } : {})
                                                        }}
                                                    >
                                                        <div className="selection-card-row">
                                                            <span className="selection-card-num" style={isSelected ? { background: "rgba(58,170,106,0.18)", color: "#3aaa6a" } : {}}>
                                                                {isSelected ? "✓" : String(index + 1).padStart(2, "0")}
                                                            </span>
                                                            <span className="selection-card-label" style={isSelected ? { color: "#3aaa6a" } : {}}>{item.title}</span>
                                                            <ChevronRight size={15} className="selection-card-chevron" style={isSelected ? { color: "#3aaa6a" } : {}} />
                                                        </div>
                                                    </button>
                                                );
                                            })
                                        )}
                                    </div>

                                    {/* Confirm button — only on the final (guidance) step, after a selection */}
                                    {currentStep === stepMeta.length - 1 && selections.guidanceId && (
                                        <button
                                            ref={confirmBtnRef}
                                            onClick={() => handleFinish(selections)}
                                            className="w-full mt-4 py-3 bg-green text-white font-bold rounded-[10px] hover:shadow-xl hover:shadow-green/20 transition-all flex items-center justify-center gap-2 active:scale-95 text-sm"
                                        >
                                            <Check size={18} />
                                            {t("confirm")}
                                        </button>
                                    )}

                                    {/* In path-only mode the user has no personal/photo steps to return to. */}
                                    {!(pathOnly && currentStep <= 2) && (
                                        <div className="pt-3">
                                            <button onClick={() => setCurrentStep(currentStep - 1)} className="btn-back">
                                                <ChevronLeft size={14} className="btn-back-arrow" />
                                                {t("back")}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                    </motion.div>
                </AnimatePresence>
        </AuthWaveShell>

            <AnimatePresence>
                {isCropping && cropImage && (
                    <ImageCropper
                        image={cropImage}
                        onClose={() => setIsCropping(false)}
                        onCropSave={handleCropSave}
                    />
                )}
            </AnimatePresence>
        </>
    );
}
