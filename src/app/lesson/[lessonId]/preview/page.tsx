"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Pause, Play, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { updateResourceProgress, markResourceComplete } from "@/services/progress";
import { useTranslations } from "next-intl";

export default function PreviewPage() {
    const searchParams = useSearchParams();
    const params = useParams();
    const router = useRouter();
    const { user, getResourceURL } = useAuth();
    const t = useTranslations("Lesson");
    const tc = useTranslations("Common");

    const lessonId = params.lessonId as string;
    const url = searchParams.get("url");
    const type = searchParams.get("type") || "pdf";
    const title = searchParams.get("title") || "Preview";
    const docId = searchParams.get("docId");

    const [timer, setTimer] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(true);
    const [isCompleted, setIsCompleted] = useState(false);
    const timerRef = useRef(0);
    const lastSavedTimerRef = useRef(0);

    useEffect(() => {
        timerRef.current = timer;
    }, [timer]);

    useEffect(() => {
        let interval: any;
        if (isTimerRunning) {
            interval = setInterval(() => {
                setTimer(prev => prev + 1);
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
            // Save progress
            if (timerRef.current > lastSavedTimerRef.current && user && url) {
                const safeResourceId = docId || (typeof btoa !== 'undefined' ? btoa(encodeURIComponent(url)) : encodeURIComponent(url));
                updateResourceProgress({
                    lessonId,
                    resourceId: safeResourceId,
                    additionalTimeSpent: timerRef.current - lastSavedTimerRef.current,
                    completionPercentage: 0
                });
            }
        };
    }, [isTimerRunning, lessonId, user, url, docId]);

    const handleMarkComplete = async () => {
        if (!url || !user) return;
        const safeResourceId = docId || (typeof btoa !== 'undefined' ? btoa(encodeURIComponent(url)) : encodeURIComponent(url));
        try {
            await markResourceComplete({
                lessonId,
                subjectId: "", // Not strictly needed for the API call if it handles it
                resourceId: safeResourceId,
                resourceType: type,
                isCompleted: true
            });
            setIsCompleted(true);
        } catch (error) {
            console.error("Failed to mark complete:", error);
        }
    };

    if (!url) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>No preview URL provided.</p>
            </div>
        );
    }

    const fullUrl = getResourceURL(url) || url;

    return (
        <div className="fixed inset-0 bg-white z-[500] flex flex-col">
            {/* Header */}
            <div className="bg-white/95 backdrop-blur-md border-b border-black/[0.06] px-4 py-3 flex items-center justify-between gap-3">
                <button
                    onClick={() => router.back()}
                    className="w-9 h-9 flex items-center justify-center bg-[#f5f5f7] hover:bg-black/[0.07] rounded-full transition-colors shrink-0 text-[#1d1d1f]"
                >
                    <ArrowLeft size={18} />
                </button>
                <div className="flex-1 min-w-0">
                    <h1 className="font-semibold text-[14px] text-[#1d1d1f] truncate">{title}</h1>
                </div>
                <div className="bg-[#f5f5f7] text-[#1d1d1f] px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shrink-0">
                    <Clock size={13} className="text-green" />
                    {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 bg-[#f5f5f7] relative">
                <iframe 
                    src={fullUrl}
                    className="w-full h-full border-none bg-white"
                    allowFullScreen
                />
            </div>

            {/* Footer Actions */}
            <div className="px-4 py-3 bg-white border-t border-black/[0.06] flex items-center justify-between gap-3">
                <button
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${isTimerRunning ? 'bg-[#f5f5f7] text-[#1d1d1f]' : 'bg-green text-white'}`}
                >
                    {isTimerRunning ? <Pause size={15} /> : <Play size={15} />}
                    {isTimerRunning ? "Pause" : "Resume"}
                </button>

                <button
                    onClick={handleMarkComplete}
                    disabled={isCompleted}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl font-bold transition-all ${isCompleted ? 'bg-green text-white' : 'bg-green/10 text-green active:scale-95'}`}
                >
                    <CheckCircle2 size={18} />
                    {isCompleted ? "Completed" : "Mark as Done"}
                </button>
            </div>
        </div>
    );
}
