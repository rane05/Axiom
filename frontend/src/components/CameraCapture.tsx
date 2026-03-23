import React, { useRef, useState, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { Camera, Upload, RefreshCcw, Check, Sparkles, Scan } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { detectFaceShape } from '../services/mediapipe';

interface CameraCaptureProps {
  onCapture: (imageSrc: string, faceShape?: string) => void;
  isAnalyzing: boolean;
}

export function CameraCapture({ onCapture, isAnalyzing }: CameraCaptureProps) {
  const webcamRef = useRef<Webcam>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [detectedShape, setDetectedShape] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const processImage = async (imageSrc: string) => {
    setIsProcessing(true);
    const img = new Image();
    img.src = imageSrc;
    await new Promise((resolve) => (img.onload = resolve));
    
    try {
      const shape = await detectFaceShape(img);
      setDetectedShape(shape);
    } catch (err) {
      console.error("Detection error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const capture = useCallback(async () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setImage(imageSrc);
      await processImage(imageSrc);
    }
  }, [webcamRef]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const src = reader.result as string;
        setImage(src);
        await processImage(src);
      };
      reader.readAsDataURL(file);
    }
  };

  const retake = () => {
    setImage(null);
    setDetectedShape(null);
  };

  const confirm = () => {
    if (image) {
      onCapture(image, detectedShape || undefined);
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === "user" ? "environment" : "user");
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
      <div className="p-6 sm:p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Capture Your Look</h2>
          <p className="text-zinc-400">Our AI will analyze your facial features in real-time.</p>
        </div>

        {!image ? (
          <div className="relative rounded-2xl overflow-hidden bg-zinc-900 aspect-[4/3] sm:aspect-video flex items-center justify-center border border-white/5 group">
            {/* @ts-ignore */}
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={{ facingMode, width: 1280, height: 720 }}
              className="w-full h-full object-cover"
            />
            
            {/* Overlay grid/scanner effect */}
            <div className="absolute inset-0 pointer-events-none border-2 border-emerald-500/20 m-8 rounded-xl">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-emerald-500"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-emerald-500"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-emerald-500"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-emerald-500"></div>
            </div>

            {/* Camera Controls */}
            <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-6 px-6 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all border border-white/10"
                title="Upload Photo"
              >
                <Upload className="w-6 h-6" />
              </button>
              
              <button
                onClick={capture}
                className="w-20 h-20 bg-white rounded-full border-[6px] border-zinc-900/50 shadow-2xl flex items-center justify-center hover:scale-105 transition-transform"
                title="Take Photo"
              >
                <div className="w-14 h-14 rounded-full border-2 border-zinc-200 bg-gradient-to-tr from-zinc-100 to-white"></div>
              </button>
              
              <button
                onClick={toggleCamera}
                className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all border border-white/10"
                title="Flip Camera"
              >
                <RefreshCcw className="w-6 h-6" />
              </button>
            </div>
            
            <div className="absolute top-6 left-6 flex items-center gap-2 px-3 py-1.5 bg-zinc-950/80 backdrop-blur-md border border-white/10 rounded-full text-xs font-medium text-emerald-400">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              Ready for Detection
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-2xl overflow-hidden bg-zinc-900 aspect-[4/3] sm:aspect-video border border-white/5"
          >
            <img src={image} alt="Captured" className="w-full h-full object-cover" />
            
            <AnimatePresence>
              {(isProcessing || detectedShape) && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-emerald-500/90 backdrop-blur-md rounded-xl text-white shadow-xl"
                >
                  <Scan className="w-5 h-5" />
                  <span className="font-semibold tracking-wide">
                    {isProcessing ? "Analyzing features..." : `Detected: ${detectedShape} Shape`}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Review Controls */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex items-end justify-center pb-8 gap-4">
              <button
                onClick={retake}
                disabled={isAnalyzing}
                className="px-8 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-full text-white font-semibold transition-all disabled:opacity-50"
              >
                Retake
              </button>
              <button
                onClick={confirm}
                disabled={isAnalyzing || isProcessing}
                className="px-10 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 rounded-full font-bold shadow-xl shadow-emerald-500/30 transition-all flex items-center gap-3 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCcw className="w-5 h-5 animate-spin" />
                    Deep Analysis...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Confirm & Analyze
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
        />
        
        <div className="mt-8 flex items-center justify-center gap-8 text-zinc-500">
             <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Step 1</span>
                <span className="text-sm">Capture Photo</span>
             </div>
             <div className="w-12 h-px bg-white/5"></div>
             <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Step 2</span>
                <span className="text-sm">AI Processing</span>
             </div>
             <div className="w-12 h-px bg-white/5"></div>
             <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Step 3</span>
                <span className="text-sm">Get Results</span>
             </div>
        </div>
      </div>
    </div>
  );
}
