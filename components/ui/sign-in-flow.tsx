import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { X, MapPin, Phone, Mail, User, ChevronRight, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────

type Uniforms = {
  [key: string]: { value: number[] | number[][] | number; type: string };
};

interface ShaderProps {
  source: string;
  uniforms: Uniforms;
  maxFps?: number;
}

export type SignInIntent = "login" | "apply-fundi" | "book" | "contact";

interface SignInFlowProps {
  intent: SignInIntent;
  fundiName?: string;
  onSuccess: (user: { name: string; email: string; phone: string; location: string }) => void;
  onClose: () => void;
  className?: string;
}

// ── Canvas Reveal Effect ──────────────────────────────────────────────────────

export const CanvasRevealEffect = ({
  animationSpeed = 10,
  opacities = [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1],
  colors = [[0, 255, 255]],
  containerClassName,
  dotSize,
  showGradient = true,
  reverse = false,
}: {
  animationSpeed?: number;
  opacities?: number[];
  colors?: number[][];
  containerClassName?: string;
  dotSize?: number;
  showGradient?: boolean;
  reverse?: boolean;
}) => {
  return (
    <div className={cn("h-full relative w-full", containerClassName)}>
      <div className="h-full w-full">
        <DotMatrix
          colors={colors ?? [[0, 255, 255]]}
          dotSize={dotSize ?? 3}
          opacities={opacities ?? [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1]}
          shader={`
            ${reverse ? "u_reverse_active" : "false"}_;
            animation_speed_factor_${animationSpeed.toFixed(1)}_;
          `}
          center={["x", "y"]}
        />
      </div>
      {showGradient && (
        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
      )}
    </div>
  );
};

interface DotMatrixProps {
  colors?: number[][];
  opacities?: number[];
  totalSize?: number;
  dotSize?: number;
  shader?: string;
  center?: ("x" | "y")[];
}

const DotMatrix: React.FC<DotMatrixProps> = ({
  colors = [[0, 0, 0]],
  opacities = [0.04, 0.04, 0.04, 0.04, 0.04, 0.08, 0.08, 0.08, 0.08, 0.14],
  totalSize = 20,
  dotSize = 2,
  shader = "",
  center = ["x", "y"],
}) => {
  const uniforms = useMemo(() => {
    let colorsArray = [colors[0], colors[0], colors[0], colors[0], colors[0], colors[0]];
    if (colors.length === 2) colorsArray = [colors[0], colors[0], colors[0], colors[1], colors[1], colors[1]];
    else if (colors.length === 3) colorsArray = [colors[0], colors[0], colors[1], colors[1], colors[2], colors[2]];
    return {
      u_colors: { value: colorsArray.map((c) => [c[0] / 255, c[1] / 255, c[2] / 255]), type: "uniform3fv" },
      u_opacities: { value: opacities, type: "uniform1fv" },
      u_total_size: { value: totalSize, type: "uniform1f" },
      u_dot_size: { value: dotSize, type: "uniform1f" },
      u_reverse: { value: shader.includes("u_reverse_active") ? 1 : 0, type: "uniform1i" },
    };
  }, [colors, opacities, totalSize, dotSize, shader]);

  return (
    <Shader
      source={`
        precision mediump float;
        in vec2 fragCoord;
        uniform float u_time;
        uniform float u_opacities[10];
        uniform vec3 u_colors[6];
        uniform float u_total_size;
        uniform float u_dot_size;
        uniform vec2 u_resolution;
        uniform int u_reverse;
        out vec4 fragColor;
        float PHI = 1.61803398874989484820459;
        float random(vec2 xy) { return fract(tan(distance(xy * PHI, xy) * 0.5) * xy.x); }
        float map(float value, float min1, float max1, float min2, float max2) {
          return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
        }
        void main() {
          vec2 st = fragCoord.xy;
          ${center.includes("x") ? "st.x -= abs(floor((mod(u_resolution.x, u_total_size) - u_dot_size) * 0.5));" : ""}
          ${center.includes("y") ? "st.y -= abs(floor((mod(u_resolution.y, u_total_size) - u_dot_size) * 0.5));" : ""}
          float opacity = step(0.0, st.x);
          opacity *= step(0.0, st.y);
          vec2 st2 = vec2(int(st.x / u_total_size), int(st.y / u_total_size));
          float frequency = 5.0;
          float show_offset = random(st2);
          float rand = random(st2 * floor((u_time / frequency) + show_offset + frequency));
          opacity *= u_opacities[int(rand * 10.0)];
          opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.x / u_total_size));
          opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.y / u_total_size));
          vec3 color = u_colors[int(show_offset * 6.0)];
          float animation_speed_factor = 0.5;
          vec2 center_grid = u_resolution / 2.0 / u_total_size;
          float dist_from_center = distance(center_grid, st2);
          float timing_offset_intro = dist_from_center * 0.01 + (random(st2) * 0.15);
          float max_grid_dist = distance(center_grid, vec2(0.0, 0.0));
          float timing_offset_outro = (max_grid_dist - dist_from_center) * 0.02 + (random(st2 + 42.0) * 0.2);
          if (u_reverse == 1) {
            float current_timing_offset = timing_offset_outro;
            opacity *= 1.0 - step(current_timing_offset, u_time * animation_speed_factor);
            opacity *= clamp((step(current_timing_offset + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);
          } else {
            float current_timing_offset = timing_offset_intro;
            opacity *= step(current_timing_offset, u_time * animation_speed_factor);
            opacity *= clamp((1.0 - step(current_timing_offset + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);
          }
          fragColor = vec4(color, opacity);
          fragColor.rgb *= fragColor.a;
        }`}
      uniforms={uniforms}
      maxFps={60}
    />
  );
};

const ShaderMaterial = ({ source, uniforms, maxFps = 60 }: { source: string; maxFps?: number; uniforms: Uniforms }) => {
  const { size } = useThree();
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const material: any = ref.current.material;
    material.uniforms.u_time.value = clock.getElapsedTime();
  });

  const getUniforms = () => {
    const preparedUniforms: any = {};
    for (const uniformName in uniforms) {
      const uniform: any = uniforms[uniformName];
      switch (uniform.type) {
        case "uniform1f": preparedUniforms[uniformName] = { value: uniform.value, type: "1f" }; break;
        case "uniform1i": preparedUniforms[uniformName] = { value: uniform.value, type: "1i" }; break;
        case "uniform3f": preparedUniforms[uniformName] = { value: new THREE.Vector3().fromArray(uniform.value), type: "3f" }; break;
        case "uniform1fv": preparedUniforms[uniformName] = { value: uniform.value, type: "1fv" }; break;
        case "uniform3fv": preparedUniforms[uniformName] = { value: uniform.value.map((v: number[]) => new THREE.Vector3().fromArray(v)), type: "3fv" }; break;
        case "uniform2f": preparedUniforms[uniformName] = { value: new THREE.Vector2().fromArray(uniform.value), type: "2f" }; break;
      }
    }
    preparedUniforms["u_time"] = { value: 0, type: "1f" };
    preparedUniforms["u_resolution"] = { value: new THREE.Vector2(size.width * 2, size.height * 2) };
    return preparedUniforms;
  };

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: `
        precision mediump float;
        in vec2 coordinates;
        uniform vec2 u_resolution;
        out vec2 fragCoord;
        void main(){
          float x = position.x;
          float y = position.y;
          gl_Position = vec4(x, y, 0.0, 1.0);
          fragCoord = (position.xy + vec2(1.0)) * 0.5 * u_resolution;
          fragCoord.y = u_resolution.y - fragCoord.y;
        }`,
      fragmentShader: source,
      uniforms: getUniforms(),
      glslVersion: THREE.GLSL3,
      blending: THREE.CustomBlending,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneFactor,
    });
  }, [size.width, size.height, source]);

  return (
    <mesh ref={ref as any}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
};

const Shader: React.FC<ShaderProps> = ({ source, uniforms, maxFps = 60 }) => (
  <Canvas className="absolute inset-0 h-full w-full">
    <ShaderMaterial source={source} uniforms={uniforms} maxFps={maxFps} />
  </Canvas>
);

// ── Intent helpers ────────────────────────────────────────────────────────────

function getIntentCopy(intent: SignInIntent, fundiName?: string) {
  switch (intent) {
    case "apply-fundi": return { heading: "Join the Fundi Network", sub: "Set up your profile and start earning today." };
    case "book": return { heading: `Book ${fundiName ?? "a Fundi"}`, sub: "Sign in to confirm your booking and secure payment." };
    case "contact": return { heading: `Contact ${fundiName ?? "this Fundi"}`, sub: "Sign in to view contact details and message directly." };
    default: return { heading: "Welcome back", sub: "Enter the phone number you signed up with." };
  }
}

// ── Sign-In Flow Component ────────────────────────────────────────────────────

const INPUT_BASE =
  "w-full pr-4 py-3 bg-white/5 border border-white/15 rounded-2xl text-white placeholder:text-white/40 text-base sm:text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30 focus:bg-white/8 transition-all";
const INPUT_CLASS = `${INPUT_BASE} pl-10`;

type Step = "details" | "code" | "success";

export const SignInFlow = ({ intent, fundiName, onSuccess, onClose, className }: SignInFlowProps) => {
  const [step, setStep] = useState<Step>("details");

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [formError, setFormError] = useState("");

  // OTP state
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const codeRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Canvas state
  const [initialCanvasVisible, setInitialCanvasVisible] = useState(true);
  const [reverseCanvasVisible, setReverseCanvasVisible] = useState(false);

  const { heading, sub } = getIntentCopy(intent, fundiName);

  // Escape closes the sheet, like any other dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Focus first OTP input when we reach that step
  useEffect(() => {
    if (step === "code") {
      setTimeout(() => { codeRefs.current[0]?.focus(); }, 450);
    }
  }, [step]);

  // Returning users only need their phone number; everyone else is signing up.
  const isLogin = intent === "login";

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLogin && !name.trim()) { setFormError("Please enter your name."); return; }
    if (!isLogin && (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) { setFormError("Please enter a valid email."); return; }
    if (!/^0?7\d{8}$|^0?1\d{8}$/.test(phone)) { setFormError("Please enter a valid Kenyan mobile number, e.g. 712 345 678."); return; }
    if (!isLogin && !location.trim()) { setFormError("Please enter your neighbourhood."); return; }
    setFormError("");
    setStep("code");
  };

  // No SMS is sent yet (see the "code" step copy) — any 6 digits continue.
  const verifying = useRef(false);
  const completeCode = () => {
    if (verifying.current) return;
    verifying.current = true;
    setReverseCanvasVisible(true);
    setTimeout(() => setInitialCanvasVisible(false), 50);
    setTimeout(() => setStep("success"), 1800);
  };

  const handleCodeChange = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    // A pasted or autofilled code arrives as several digits at once.
    if (digits.length > 1) {
      const next = [...code];
      digits.slice(0, 6 - index).split("").forEach((d, i) => { next[index + i] = d; });
      setCode(next);
      const filled = Math.min(index + digits.length, 6);
      codeRefs.current[Math.min(filled, 5)]?.focus();
      if (next.every((d) => d.length === 1)) completeCode();
      return;
    }
    const next = [...code];
    next[index] = digits;
    setCode(next);
    if (digits && index < 5) codeRefs.current[index + 1]?.focus();
    if (next.every((d) => d.length === 1)) completeCode();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) codeRefs.current[index - 1]?.focus();
  };

  const handleBack = () => {
    verifying.current = false;
    setStep("details");
    setCode(["", "", "", "", "", ""]);
    setReverseCanvasVisible(false);
    setInitialCanvasVisible(true);
  };

  const handleSuccess = () => {
    onSuccess({ name, email, phone, location });
  };

  const displayPhone = phone ? `+254 ${phone.replace(/^0/, "").slice(0, 3)} ${phone.slice(-6, -3)} ${phone.slice(-3)}` : "+254 …";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={cn("fixed inset-0 z-[100] flex flex-col bg-black", className)}
    >
      {/* Background canvas */}
      <div className="absolute inset-0 z-0">
        {initialCanvasVisible && (
          <div className="absolute inset-0">
            <CanvasRevealEffect
              animationSpeed={3}
              containerClassName="bg-black"
              colors={[[16, 185, 129], [16, 185, 129]]}
              dotSize={5}
              reverse={false}
            />
          </div>
        )}
        {reverseCanvasVisible && (
          <div className="absolute inset-0">
            <CanvasRevealEffect
              animationSpeed={4}
              containerClassName="bg-black"
              colors={[[16, 185, 129], [255, 255, 255]]}
              dotSize={5}
              reverse={true}
            />
          </div>
        )}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(0,0,0,0.85)_0%,_rgba(0,0,0,0.95)_70%)]" />
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-black/80 to-transparent" />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-6 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full border-2 border-emerald-400 flex items-center justify-center text-emerald-400 font-black text-sm">
            F
          </div>
          <span className="text-white font-bold tracking-tight">Fundi</span>
        </div>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Form area */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-8">
        <div className="w-full max-w-sm">
          <AnimatePresence mode="wait">

            {/* ── Step 1: Details ── */}
            {step === "details" && (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="space-y-6"
              >
                <div className="space-y-1.5">
                  <h1 className="text-[2rem] font-bold leading-tight tracking-tight text-white">{heading}</h1>
                  <p className="text-white/50 text-base font-light leading-snug">{sub}</p>
                </div>

                <form onSubmit={handleDetailsSubmit} className="space-y-3">
                  {!isLogin && (
                    <>
                      {/* Name */}
                      <div className="relative">
                        <label htmlFor="signin-name" className="sr-only">Full name</label>
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60 pointer-events-none" />
                        <input
                          id="signin-name"
                          type="text"
                          autoComplete="name"
                          placeholder="Full name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      {/* Email */}
                      <div className="relative">
                        <label htmlFor="signin-email" className="sr-only">Email address</label>
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60 pointer-events-none" />
                        <input
                          id="signin-email"
                          type="email"
                          autoComplete="email"
                          placeholder="Email address"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </>
                  )}
                  {/* Phone */}
                  <div className="relative">
                    <label htmlFor="signin-phone" className="sr-only">Mobile number</label>
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60 pointer-events-none" />
                    <div className="absolute left-10 top-1/2 -translate-y-1/2 text-white/50 text-sm select-none" aria-hidden>+254</div>
                    <input
                      id="signin-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder="7XX XXX XXX"
                      value={phone}
                      maxLength={10}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                      className={`${INPUT_BASE} pl-[84px]`}
                    />
                  </div>
                  {!isLogin && (
                    /* Location */
                    <div className="relative">
                      <label htmlFor="signin-location" className="sr-only">Your neighbourhood</label>
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60 pointer-events-none" />
                      <input
                        id="signin-location"
                        type="text"
                        autoComplete="address-level3"
                        placeholder="Your neighbourhood (e.g. Kilimani)"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  )}

                  {formError && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-xs px-1"
                    >
                      {formError}
                    </motion.p>
                  )}

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
                  >
                    Continue <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </form>

                <p className="text-center text-[11px] text-white/50 leading-relaxed">
                  By continuing, you agree to our{" "}
                  <a href="https://fundi-website-taupe.vercel.app/terms" target="_blank" rel="noopener" className="underline hover:text-white/80 transition-colors">Terms</a>,{" "}
                  <a href="https://fundi-website-taupe.vercel.app/privacy" target="_blank" rel="noopener" className="underline hover:text-white/80 transition-colors">Privacy Notice</a>, and{" "}
                  <a href="https://fundi-website-taupe.vercel.app/privacy#cookies" target="_blank" rel="noopener" className="underline hover:text-white/80 transition-colors">Cookie Notice</a>.
                </p>
              </motion.div>
            )}

            {/* ── Step 2: OTP Code ── */}
            {step === "code" && (
              <motion.div
                key="code"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="space-y-6 text-center"
              >
                <div className="space-y-1.5">
                  <h1 className="text-[2rem] font-bold leading-tight tracking-tight text-white">Confirm your number</h1>
                  <p className="text-white/60 text-base font-light">
                    Continuing as <span className="text-white font-medium">{displayPhone}</span>
                  </p>
                </div>

                <p className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-200">
                  Enter any 6 digits — SMS verification is coming soon.
                </p>

                {/* OTP input */}
                <div className="relative rounded-2xl py-4 px-5 border border-white/10 bg-white/3 backdrop-blur-sm">
                  <div className="flex items-center justify-center">
                    {code.map((digit, i) => (
                      <div key={i} className="flex items-center">
                        <div className="relative">
                          <input
                            ref={(el) => { codeRefs.current[i] = el; }}
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete={i === 0 ? "one-time-code" : "off"}
                            aria-label={`Digit ${i + 1} of 6`}
                            maxLength={6}
                            value={digit}
                            onChange={(e) => handleCodeChange(i, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(i, e)}
                            className="w-8 text-center text-xl bg-transparent text-white border-none focus:outline-none focus:ring-0 appearance-none"
                            style={{ caretColor: "transparent" }}
                          />
                          {!digit && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <span className="text-xl text-white/50">0</span>
                            </div>
                          )}
                        </div>
                        {i < 5 && <span className="text-white/15 text-xl mx-0.5">|</span>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <motion.button
                    onClick={handleBack}
                    whileTap={{ scale: 0.97 }}
                    className="h-12 px-6 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-medium text-sm transition-all flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={completeCode}
                    disabled={!code.every((d) => d !== "")}
                    className={cn(
                      "flex-1 h-12 rounded-full font-bold text-sm transition-all",
                      code.every((d) => d !== "")
                        ? "bg-emerald-500 hover:bg-emerald-400 text-white shadow-md shadow-emerald-500/25"
                        : "bg-white/5 border border-white/10 text-white/50 cursor-not-allowed"
                    )}
                  >
                    Verify
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* ── Step 3: Success ── */}
            {step === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut", delay: 0.2 }}
                className="space-y-6 text-center"
              >
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.3, type: "spring", stiffness: 200 }}
                  className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-xl shadow-emerald-500/40"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </motion.div>

                <div className="space-y-1.5">
                  <motion.h1
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-[2.5rem] font-bold tracking-tight text-white"
                  >
                    You're in, {name.split(" ")[0]}!
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.65 }}
                    className="text-white/50 text-base"
                  >
                    {intent === "apply-fundi"
                      ? "Your Fundi profile is being set up."
                      : "Welcome to the Fundi community."}
                  </motion.p>
                </div>

                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.85 }}
                  onClick={handleSuccess}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full h-12 rounded-full bg-white text-black font-bold text-sm hover:bg-white/90 transition-all shadow-lg"
                >
                  {intent === "apply-fundi" ? "Set Up My Profile" :
                   intent === "book" ? `Confirm Booking with ${fundiName ?? "Fundi"}` :
                   intent === "contact" ? `Go to ${fundiName ?? "Fundi"}'s Contact` :
                   "Continue to Dashboard"}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default SignInFlow;
