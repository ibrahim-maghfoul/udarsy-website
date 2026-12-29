"use client";

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X, Check, RotateCcw, Loader2 } from 'lucide-react';

interface ImageCropperProps {
    image: string;
    onClose: () => void;
    onCropSave: (croppedImage: Blob) => void;
}

interface Rect { x: number; y: number; w: number; h: number }
interface Size { w: number; h: number }

type DragMode = 'move' | 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';

const MIN_CROP = 56;

function clamp(v: number, lo: number, hi: number) {
    return Math.max(lo, Math.min(hi, v));
}

async function exportCrop(
    imgEl: HTMLImageElement,
    imgRect: Rect,
    cropRect: Rect,
    rotation: number,
): Promise<Blob | null> {
    const nW = imgEl.naturalWidth;
    const nH = imgEl.naturalHeight;
    const sx = nW / imgRect.w;
    const sy = nH / imgRect.h;

    const outW = Math.max(1, Math.round(cropRect.w * sx));
    const outH = Math.max(1, Math.round(cropRect.h * sy));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, outW, outH);
    ctx.save();

    ctx.scale(sx, sy);
    ctx.translate(-cropRect.x, -cropRect.y);

    const cx = imgRect.x + imgRect.w / 2;
    const cy = imgRect.y + imgRect.h / 2;
    ctx.translate(cx, cy);
    if (rotation !== 0) ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(imgEl, -imgRect.w / 2, -imgRect.h / 2, imgRect.w, imgRect.h);

    ctx.restore();

    return new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.92);
    });
}

const ImageCropper: React.FC<ImageCropperProps> = ({ image, onClose, onCropSave }) => {
    const stageRef = useRef<HTMLDivElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);

    const [natural, setNatural] = useState<Size>({ w: 1, h: 1 });
    const [stageSize, setStageSize] = useState<Size>({ w: 0, h: 0 });
    const [imageLoaded, setImageLoaded] = useState(false);
    const [crop, setCrop] = useState<Rect>({ x: 0, y: 0, w: 0, h: 0 });
    const [rotation, setRotation] = useState(0);
    const [isSaving, setIsSaving] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    useEffect(() => {
        const el = stageRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) setStageSize({ w: rect.width, h: rect.height });
        const ro = new ResizeObserver(([e]) => {
            setStageSize({ w: e.contentRect.width, h: e.contentRect.height });
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, [mounted]);

    // Fit full image cleanly inside the stage (contain mode) so you see dark outside & light inside the crop rectangle
    const imgRect: Rect = (() => {
        if (!imageLoaded || stageSize.w === 0 || stageSize.h === 0) {
            return { x: 0, y: 0, w: 0, h: 0 };
        }
        const pad = 16;
        const availW = Math.max(10, stageSize.w - pad * 2);
        const availH = Math.max(10, stageSize.h - pad * 2);
        const scale = Math.min(availW / natural.w, availH / natural.h);
        const w = natural.w * scale;
        const h = natural.h * scale;
        return {
            x: (stageSize.w - w) / 2,
            y: (stageSize.h - h) / 2,
            w,
            h,
        };
    })();

    // Initialize default crop rectangle to 80% of the fitted image (centered)
    useEffect(() => {
        if (imgRect.w === 0 || imgRect.h === 0) return;
        const side = Math.min(imgRect.w, imgRect.h) * 0.85;
        setCrop({
            x: imgRect.x + (imgRect.w - side) / 2,
            y: imgRect.y + (imgRect.h - side) / 2,
            w: side,
            h: side,
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [imageLoaded, stageSize.w, stageSize.h, natural.w, natural.h]);

    const onImgLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
        const el = e.currentTarget;
        setNatural({ w: el.naturalWidth, h: el.naturalHeight });
        setImageLoaded(true);
        setRotation(0);
    }, []);

    // Drag state for moving or resizing any edge/corner of the crop rectangle
    const dragRef = useRef<{
        mode: DragMode;
        x0: number;
        y0: number;
        crop0: Rect;
    } | null>(null);

    const startDrag = (mode: DragMode) => (e: React.PointerEvent) => {
        e.preventDefault();
        e.stopPropagation();
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        dragRef.current = {
            mode,
            x0: e.clientX,
            y0: e.clientY,
            crop0: { ...crop },
        };
    };

    const onPtrMove = (e: React.PointerEvent) => {
        const d = dragRef.current;
        if (!d || imgRect.w === 0) return;
        e.preventDefault();

        const dx = e.clientX - d.x0;
        const dy = e.clientY - d.y0;
        const minX = imgRect.x;
        const minY = imgRect.y;
        const maxX = imgRect.x + imgRect.w;
        const maxY = imgRect.y + imgRect.h;

        let { x, y, w, h } = d.crop0;

        if (d.mode === 'move') {
            x = clamp(x + dx, minX, maxX - w);
            y = clamp(y + dy, minY, maxY - h);
        } else {
            const left0 = x;
            const top0 = y;
            const right0 = x + w;
            const bottom0 = y + h;

            let left = left0;
            let top = top0;
            let right = right0;
            let bottom = bottom0;

            if (d.mode.includes('w')) left = clamp(left0 + dx, minX, right0 - MIN_CROP);
            if (d.mode.includes('e')) right = clamp(right0 + dx, left0 + MIN_CROP, maxX);
            if (d.mode.includes('n')) top = clamp(top0 + dy, minY, bottom0 - MIN_CROP);
            if (d.mode.includes('s')) bottom = clamp(bottom0 + dy, top0 + MIN_CROP, maxY);

            x = left;
            y = top;
            w = right - left;
            h = bottom - top;
        }

        setCrop({ x, y, w, h });
    };

    const onPtrUp = () => {
        dragRef.current = null;
    };

    const handleReset = () => {
        setRotation(0);
        if (imgRect.w === 0) return;
        const side = Math.min(imgRect.w, imgRect.h) * 0.85;
        setCrop({
            x: imgRect.x + (imgRect.w - side) / 2,
            y: imgRect.y + (imgRect.h - side) / 2,
            w: side,
            h: side,
        });
    };

    const handleSave = async () => {
        if (isSaving || !imgRef.current || !imageLoaded || crop.w === 0) return;
        setIsSaving(true);
        try {
            const blob = await exportCrop(imgRef.current, imgRect, crop, rotation);
            if (blob) onCropSave(blob);
            else alert('فشل في قص الصورة.\nFailed to crop image.');
        } catch {
            alert('وقع خطأ.\nSomething went wrong.');
        } finally {
            setIsSaving(false);
        }
    };

    const ready = imageLoaded && imgRect.w > 0 && crop.w > 0;

    if (!mounted) return null;

    return createPortal(
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto"
            style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)' }}
            onClick={onClose}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className="bg-[#141715] rounded-[14px] w-full max-w-lg my-auto shadow-2xl border border-white/10 relative overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="px-5 py-3.5 flex items-center justify-between border-b border-white/10">
                    <h3 className="text-sm font-bold text-white tracking-tight">قص الصورة</h3>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setRotation((r) => (r + 90) % 360)}
                            aria-label="تدوير 90°"
                            title="تدوير 90°"
                            className="h-8 px-2.5 rounded-full bg-white/10 text-white/90 hover:bg-white/20 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                        >
                            <RotateCcw size={13} />
                            90°
                        </button>
                        <button
                            type="button"
                            onClick={handleReset}
                            className="h-8 px-2.5 rounded-full bg-white/10 text-white/80 hover:bg-white/20 transition-colors text-xs font-semibold"
                        >
                            إعادة
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="إغلاق"
                            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-white/20 transition-colors"
                        >
                            <X size={15} />
                        </button>
                    </div>
                </div>

                {/* Mobile-style crop stage: dark outside, bright inside, draggable edges & corners */}
                <div
                    ref={stageRef}
                    className="relative w-full h-[360px] sm:h-[400px] bg-black select-none overflow-hidden"
                    style={{ touchAction: 'none' }}
                    onPointerMove={onPtrMove}
                    onPointerUp={onPtrUp}
                    onPointerCancel={onPtrUp}
                >
                    <img
                        ref={imgRef}
                        src={image}
                        alt=""
                        onLoad={onImgLoad}
                        crossOrigin="anonymous"
                        draggable={false}
                        style={{
                            position: 'absolute',
                            left: imgRect.x,
                            top: imgRect.y,
                            width: imgRect.w,
                            height: imgRect.h,
                            maxWidth: 'none',
                            maxHeight: 'none',
                            transform: rotation !== 0 ? `rotate(${rotation}deg)` : undefined,
                            transformOrigin: 'center center',
                            pointerEvents: 'none',
                            userSelect: 'none',
                        }}
                    />

                    {/* Darkened outer area + bright inner crop rectangle */}
                    {ready && (
                        <div
                            onPointerDown={startDrag('move')}
                            style={{
                                position: 'absolute',
                                left: crop.x,
                                top: crop.y,
                                width: crop.w,
                                height: crop.h,
                                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.58)',
                                border: '1.5px solid rgba(255, 255, 255, 0.92)',
                                cursor: 'move',
                                boxSizing: 'border-box',
                            }}
                        >
                            {/* Rule of thirds grid */}
                            <div style={{ position: 'absolute', left: '33.33%', top: 0, width: 1, height: '100%', background: 'rgba(255,255,255,0.28)', pointerEvents: 'none' }} />
                            <div style={{ position: 'absolute', left: '66.66%', top: 0, width: 1, height: '100%', background: 'rgba(255,255,255,0.28)', pointerEvents: 'none' }} />
                            <div style={{ position: 'absolute', top: '33.33%', left: 0, width: '100%', height: 1, background: 'rgba(255,255,255,0.28)', pointerEvents: 'none' }} />
                            <div style={{ position: 'absolute', top: '66.66%', left: 0, width: '100%', height: 1, background: 'rgba(255,255,255,0.28)', pointerEvents: 'none' }} />

                            {/* Edge drag zones */}
                            <div onPointerDown={startDrag('n')} style={{ position: 'absolute', left: 16, right: 16, top: -6, height: 12, cursor: 'ns-resize' }} />
                            <div onPointerDown={startDrag('s')} style={{ position: 'absolute', left: 16, right: 16, bottom: -6, height: 12, cursor: 'ns-resize' }} />
                            <div onPointerDown={startDrag('w')} style={{ position: 'absolute', top: 16, bottom: 16, left: -6, width: 12, cursor: 'ew-resize' }} />
                            <div onPointerDown={startDrag('e')} style={{ position: 'absolute', top: 16, bottom: 16, right: -6, width: 12, cursor: 'ew-resize' }} />

                            {/* Visible edge pills */}
                            <div style={{ position: 'absolute', left: '50%', top: -2, transform: 'translateX(-50%)', width: 28, height: 4, borderRadius: 2, background: '#ffffff', pointerEvents: 'none' }} />
                            <div style={{ position: 'absolute', left: '50%', bottom: -2, transform: 'translateX(-50%)', width: 28, height: 4, borderRadius: 2, background: '#ffffff', pointerEvents: 'none' }} />
                            <div style={{ position: 'absolute', top: '50%', left: -2, transform: 'translateY(-50%)', width: 4, height: 28, borderRadius: 2, background: '#ffffff', pointerEvents: 'none' }} />
                            <div style={{ position: 'absolute', top: '50%', right: -2, transform: 'translateY(-50%)', width: 4, height: 28, borderRadius: 2, background: '#ffffff', pointerEvents: 'none' }} />

                            {/* Bold corner L-brackets */}
                            <div onPointerDown={startDrag('nw')} style={{ position: 'absolute', left: -3, top: -3, width: 22, height: 22, borderTop: '4px solid #3aaa6a', borderLeft: '4px solid #3aaa6a', cursor: 'nwse-resize', boxSizing: 'border-box' }} />
                            <div onPointerDown={startDrag('ne')} style={{ position: 'absolute', right: -3, top: -3, width: 22, height: 22, borderTop: '4px solid #3aaa6a', borderRight: '4px solid #3aaa6a', cursor: 'nesw-resize', boxSizing: 'border-box' }} />
                            <div onPointerDown={startDrag('sw')} style={{ position: 'absolute', left: -3, bottom: -3, width: 22, height: 22, borderBottom: '4px solid #3aaa6a', borderLeft: '4px solid #3aaa6a', cursor: 'nesw-resize', boxSizing: 'border-box' }} />
                            <div onPointerDown={startDrag('se')} style={{ position: 'absolute', right: -3, bottom: -3, width: 22, height: 22, borderBottom: '4px solid #3aaa6a', borderRight: '4px solid #3aaa6a', cursor: 'nwse-resize', boxSizing: 'border-box' }} />
                        </div>
                    )}
                </div>

                {/* Hint + actions */}
                <div className="px-5 py-3.5 border-t border-white/10 space-y-3">
                    <p className="text-[11px] text-white/55 text-center">
                        اسحب حواف أو زوايا المربع لتحديد الجزء المطلوب، أو اسحب المربع لتحريكه
                    </p>
                    <div className="flex gap-2.5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2.5 bg-white/10 text-white/85 font-bold rounded-[10px] hover:bg-white/15 transition-colors text-sm"
                        >
                            إلغاء
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={isSaving || !ready}
                            className="flex-1 py-2.5 bg-green text-white font-bold rounded-[10px] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                        >
                            {isSaving ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />}
                            {isSaving ? '...' : 'حفظ'}
                        </button>
                    </div>
                </div>
            </motion.div>
        </motion.div>,
        document.body,
    );
};

export default ImageCropper;
