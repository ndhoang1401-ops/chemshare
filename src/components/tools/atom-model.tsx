"use client";

import { useEffect, useRef, useState } from "react";
import type { ChemicalElement } from "@/lib/chemistry/elements";

type CloudParticle = {
  x: number;
  y: number;
  z: number;
  shell: number;
  size: number;
  alpha: number;
};

type Rotation = {
  yaw: number;
  pitch: number;
  dragYaw: number;
  dragPitch: number;
  hoverYaw: number;
  hoverPitch: number;
  dragging: boolean;
  lastX: number;
  lastY: number;
};

const SHELL_COLORS = [
  "#54e1d0",
  "#72b7ff",
  "#c39aff",
  "#ffc879",
  "#ff8ba7",
  "#83e0a5",
  "#64d6ed",
];

function pseudoRandom(shell: number, index: number): number {
  const value =
    Math.sin((shell + 1) * 127.1 + (index + 1) * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function createCloud(shells: number[]): CloudParticle[] {
  const particles: CloudParticle[] = [];

  shells.forEach((electrons, shell) => {
    const count = Math.min(300, 88 + electrons * 5);
    const shellRadius = 0.27 + shell * 0.07;

    for (let index = 0; index < count; index++) {
      const vertical = 1 - ((index + 0.5) / count) * 2;
      const circleRadius = Math.sqrt(Math.max(0, 1 - vertical * vertical));
      const angle = index * 2.399963229728653 + shell * 0.73;
      const spread = 0.78 + pseudoRandom(shell, index) * 0.44;
      const radius = shellRadius * spread;

      particles.push({
        x: Math.cos(angle) * circleRadius * radius,
        y: vertical * radius,
        z: Math.sin(angle) * circleRadius * radius,
        shell,
        size: 1.1 + pseudoRandom(index, shell) * 1.7,
        alpha: 0.12 + pseudoRandom(shell + 10, index) * 0.18,
      });
    }
  });

  return particles;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function AtomModel({ element }: { element: ChemicalElement }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasUnavailable, setCanvasUnavailable] = useState(false);

  useEffect(() => {
    const canvasRefValue = canvasRef.current;
    if (canvasRefValue === null) return;
    const canvas: HTMLCanvasElement = canvasRefValue;
    const contextValue = canvas.getContext("2d");
    if (contextValue === null) {
      setCanvasUnavailable(true);
      return;
    }
    setCanvasUnavailable(false);
    const context: CanvasRenderingContext2D = contextValue;

    const particles = createCloud(element.shells);
    const rotation: Rotation = {
      yaw: 0,
      pitch: 0,
      dragYaw: 0,
      dragPitch: 0,
      hoverYaw: 0,
      hoverPitch: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
    };
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let reducedMotion = motionPreference.matches;
    let visible = true;
    let animationFrame: number | null = null;
    const pointScale = Math.min(2, window.devicePixelRatio || 1);

    function draw(time: number) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;

      context.clearRect(0, 0, width, height);
      const centerX = width / 2;
      const centerY = height / 2;
      const size = Math.min(width, height);
      const unit = size * 0.52;
      const coreRadius = Math.max(12, size * 0.045);
      const automaticTurn = reducedMotion ? 0 : time * 0.000045;

      const targetYaw = rotation.dragYaw + rotation.hoverYaw;
      const targetPitch = rotation.dragPitch + rotation.hoverPitch;
      const easing = reducedMotion ? 1 : 0.085;
      rotation.yaw += (targetYaw - rotation.yaw) * easing;
      rotation.pitch += (targetPitch - rotation.pitch) * easing;

      const cosPitch = Math.cos(rotation.pitch);
      const sinPitch = Math.sin(rotation.pitch);
      const shellTurns = Array.from(
        { length: element.shells.length },
        (_, shell) => {
          const shellTurn =
            automaticTurn * (1 + shell * 0.12) + rotation.yaw + shell * 0.23;
          return { cosYaw: Math.cos(shellTurn), sinYaw: Math.sin(shellTurn) };
        },
      );
      const projected = particles.map((particle) => {
        const { cosYaw, sinYaw } = shellTurns[particle.shell];
        const turnedX = particle.x * cosYaw + particle.z * sinYaw;
        const turnedZ = particle.z * cosYaw - particle.x * sinYaw;
        const turnedY = particle.y * cosPitch - turnedZ * sinPitch;
        const depth = particle.y * sinPitch + turnedZ * cosPitch;
        const perspective = 1 / (1 + depth * 0.24);

        return {
          x: centerX + turnedX * unit * perspective,
          y: centerY + turnedY * unit * perspective,
          depth,
          radius: particle.size * perspective,
          alpha: particle.alpha * (0.78 + (depth + 1) * 0.18),
          color: SHELL_COLORS[particle.shell % SHELL_COLORS.length],
        };
      });

      projected.sort((first, second) => first.depth - second.depth);
      context.globalCompositeOperation = "lighter";
      for (const particle of projected) {
        context.globalAlpha = particle.alpha;
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      }

      const glow = context.createRadialGradient(
        centerX,
        centerY,
        coreRadius * 0.5,
        centerX,
        centerY,
        size * 0.28,
      );
      glow.addColorStop(0, "rgba(73, 190, 255, 0.16)");
      glow.addColorStop(1, "rgba(73, 190, 255, 0)");
      context.globalAlpha = 1;
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      context.globalCompositeOperation = "source-over";
      context.shadowColor = "rgba(255, 132, 93, 0.75)";
      context.shadowBlur = size * 0.055;
      const nucleus = context.createRadialGradient(
        centerX - coreRadius * 0.34,
        centerY - coreRadius * 0.38,
        coreRadius * 0.06,
        centerX,
        centerY,
        coreRadius,
      );
      nucleus.addColorStop(0, "#fff4d8");
      nucleus.addColorStop(0.35, "#ffb27b");
      nucleus.addColorStop(1, "#e65d62");
      context.fillStyle = nucleus;
      context.beginPath();
      context.arc(centerX, centerY, coreRadius, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    }

    function animate(time: number) {
      animationFrame = null;
      if (!visible) return;
      draw(time);
      if (!reducedMotion) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    }

    function startAnimation() {
      if (!visible || reducedMotion || animationFrame !== null) {
        if (visible) draw(performance.now());
        return;
      }
      animationFrame = window.requestAnimationFrame(animate);
    }

    function stopAnimation() {
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    }

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * pointScale));
      canvas.height = Math.max(1, Math.round(rect.height * pointScale));
      context.setTransform(pointScale, 0, 0, pointScale, 0, 0);
      draw(performance.now());
    }

    function handlePointerDown(event: PointerEvent) {
      rotation.dragging = true;
      rotation.hoverYaw = 0;
      rotation.hoverPitch = 0;
      rotation.lastX = event.clientX;
      rotation.lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    }

    function handlePointerMove(event: PointerEvent) {
      if (rotation.dragging) {
        const deltaX = event.clientX - rotation.lastX;
        const deltaY = event.clientY - rotation.lastY;
        rotation.dragYaw += deltaX * 0.008;
        rotation.dragPitch = clamp(
          rotation.dragPitch + deltaY * 0.008,
          -0.9,
          0.9,
        );
        rotation.lastX = event.clientX;
        rotation.lastY = event.clientY;
      } else {
        const rect = canvas.getBoundingClientRect();
        rotation.hoverYaw =
          ((event.clientX - rect.left) / rect.width - 0.5) * 0.95;
        rotation.hoverPitch =
          ((event.clientY - rect.top) / rect.height - 0.5) * 0.62;
      }

      if (reducedMotion) draw(performance.now());
    }

    function handlePointerEnd() {
      rotation.dragging = false;
      rotation.hoverYaw = 0;
      rotation.hoverPitch = 0;
      if (reducedMotion) draw(performance.now());
    }

    function handlePointerLeave() {
      if (rotation.dragging) return;
      rotation.hoverYaw = 0;
      rotation.hoverPitch = 0;
      if (reducedMotion) draw(performance.now());
    }

    function handleKeyDown(event: KeyboardEvent) {
      const step = 0.12;
      switch (event.key) {
        case "ArrowLeft":
          rotation.dragYaw -= step;
          break;
        case "ArrowRight":
          rotation.dragYaw += step;
          break;
        case "ArrowUp":
          rotation.dragPitch = clamp(rotation.dragPitch - step, -0.9, 0.9);
          break;
        case "ArrowDown":
          rotation.dragPitch = clamp(rotation.dragPitch + step, -0.9, 0.9);
          break;
        default:
          return;
      }
      event.preventDefault();
      if (reducedMotion) draw(performance.now());
    }

    function handleMotionPreferenceChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches;
      stopAnimation();
      draw(performance.now());
      if (!reducedMotion) startAnimation();
    }

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(resizeCanvas);
    if (resizeObserver) resizeObserver.observe(canvas);
    else window.addEventListener("resize", resizeCanvas);

    const visibilityObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            visible = entry.isIntersecting;
            if (visible) startAnimation();
            else stopAnimation();
          });
    visibilityObserver?.observe(canvas);

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerEnd);
    canvas.addEventListener("pointercancel", handlePointerEnd);
    canvas.addEventListener("pointerleave", handlePointerLeave);
    canvas.addEventListener("keydown", handleKeyDown);
    motionPreference.addEventListener("change", handleMotionPreferenceChange);

    resizeCanvas();
    startAnimation();

    return () => {
      stopAnimation();
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      window.removeEventListener("resize", resizeCanvas);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerEnd);
      canvas.removeEventListener("pointercancel", handlePointerEnd);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("keydown", handleKeyDown);
      motionPreference.removeEventListener(
        "change",
        handleMotionPreferenceChange,
      );
    };
  }, [element]);

  const electronCount = element.shells.reduce((sum, count) => sum + count, 0);

  return (
    <section className="min-w-0">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h4 className="text-ink text-sm font-semibold">
            Mô hình nguyên tử 3D
          </h4>
          <p className="text-ink-soft mt-0.5 text-xs">
            {element.shells.length} lớp electron · {electronCount} electron
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {element.shells.map((count, index) => (
            <span
              key={`${element.number}-shell-${index}`}
              className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-200"
              title={`Lớp electron ${index + 1}: ${count} electron`}
            >
              {count}
            </span>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[var(--radius-tile)] border border-slate-700/80 bg-[#071523]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Mô hình 3D minh họa đám mây electron của ${element.nameVi}`}
          aria-describedby={`atom-model-hint-${element.number}`}
          aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
          tabIndex={0}
          className="focus-visible:ring-flame h-[300px] w-full cursor-grab touch-none outline-none focus-visible:ring-2 focus-visible:ring-inset active:cursor-grabbing sm:h-[340px]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 46%, rgba(32, 72, 111, .55), rgba(7, 21, 35, .98) 72%)",
          }}
        />
        {canvasUnavailable && (
          <p
            role="status"
            className="absolute inset-x-4 top-1/2 -translate-y-1/2 rounded-[var(--radius-tile)] bg-slate-950/85 px-4 py-3 text-center text-sm text-slate-100"
          >
            Trình duyệt không hỗ trợ canvas 2D để hiển thị mô hình nguyên tử.
          </p>
        )}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-white/10 bg-slate-950/60 px-2.5 py-1 font-mono text-[10px] text-slate-200 backdrop-blur">
            Z = {element.number}
          </span>
          <span className="rounded-full border border-white/10 bg-slate-950/60 px-2.5 py-1 font-mono text-[10px] text-slate-200 backdrop-blur">
            p⁺ {element.number}
          </span>
        </div>
        <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 text-[10px] text-slate-300/80">
          <span>Đám mây xác suất electron</span>
          <span>Di chuột · kéo để xoay</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px]">
        <span className="text-ink-soft flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff9978] shadow-[0_0_8px_#ff9978]" />
          Hạt nhân
        </span>
        {element.shells.map((_, index) => (
          <span
            key={`${element.number}-legend-${index}`}
            className="text-ink-soft flex items-center gap-1.5"
          >
            <span
              className="h-2 w-2 rounded-full shadow-[0_0_7px_currentColor]"
              style={{
                backgroundColor: SHELL_COLORS[index % SHELL_COLORS.length],
              }}
            />
            Lớp {index + 1}
          </span>
        ))}
      </div>

      <p
        id={`atom-model-hint-${element.number}`}
        className="text-ink-soft mt-3 text-xs leading-relaxed"
      >
        Rê chuột để đổi góc nhìn, kéo để xoay giữ góc; có thể dùng các phím mũi
        tên khi mô hình được chọn. Đây là minh họa theo lớp electron: trong thực
        tế electron là phân bố xác suất, không chạy trên quỹ đạo cố định.
      </p>
    </section>
  );
}
