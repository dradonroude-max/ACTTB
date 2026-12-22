import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useReducedMotion,
} from "framer-motion";

interface VisionOSHeroLogoMotionProps {
  src: string;
  alt?: string;
}

export default function VisionOSHeroLogoMotion({
  src,
  alt = "Logo ACTT",
}: VisionOSHeroLogoMotionProps) {
  const prefersReduced = useReducedMotion();
  const [spinCount, setSpinCount] = useState(0);

    // 4. Profondeur au scroll (net sur mobile jusqu'au passage en haut de l'écran)
  const stageRef = useRef<HTMLDivElement>(null);
  const [blurStart, setBlurStart] = useState(0);

  useEffect(() => {
    const updateBlurStart = () => {
      if (window.innerWidth >= 1024 || !stageRef.current) {
        setBlurStart(0);
        return;
      }
      let top = 0;
      let node: HTMLElement | null = stageRef.current;
      while (node) {
        top += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      setBlurStart(Math.max(0, top - 120));
    };
    updateBlurStart();
    window.addEventListener("resize", updateBlurStart);
    return () => window.removeEventListener("resize", updateBlurStart);
  }, []);

  const { scrollY } = useScroll();
  const scrollScale = useTransform(scrollY, [blurStart, blurStart + 480], [1, 0.84]);
  const scrollYShift = useTransform(scrollY, [blurStart, blurStart + 480], [0, 42]);
  const scrollOpacity = useTransform(scrollY, [blurStart, blurStart + 480], [1, 0.25]);
  const scrollFilter = useTransform(
    scrollY,
    [blurStart, blurStart + 480],
    ["blur(0px)", "blur(6px)"]
  );

  // 1. Magnétisme 3D au survol
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, -15]), {
    stiffness: 180,
    damping: 18,
    mass: 0.7,
  });
  const smoothRotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-15, 15]), {
    stiffness: 180,
    damping: 18,
    mass: 0.7,
  });
  const haloX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-26, 26]), {
    stiffness: 140,
    damping: 20,
  });
  const haloY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-26, 26]), {
    stiffness: 140,
    damping: 20,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleSpinClick = () => {
    if (prefersReduced) return;
    setSpinCount((c) => c + 1);
  };

  return (
    <motion.div
      ref={stageRef} className="vhlm-stage"
      style={
        prefersReduced
          ? undefined
          : {
              scale: scrollScale,
              y: scrollYShift,
              opacity: scrollOpacity,
              filter: scrollFilter,
            }
      }
    >
      {/* 2. Entrée Impact (défloutage + spring net) */}
      <motion.div
        className="vhlm-entrance"
        initial={
          prefersReduced
            ? { opacity: 1 }
            : { opacity: 1, scale: 0.92 }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: 210,
          damping: 20,
          mass: 0.9,
        }}
      >
        {/* 1. Lévitation spatiale en apesanteur */}
        <motion.div
          className="vhlm-float"
          animate={prefersReduced ? undefined : { y: [-7, 7, -7] }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Halo lumineux réactif cyan/vert en arrière-plan */}
          <motion.div
            className="vhlm-halo"
            aria-hidden="true"
            style={prefersReduced ? undefined : { x: haloX, y: haloY }}
            animate={
              prefersReduced
                ? undefined
                : { scale: [0.96, 1.07, 0.96], opacity: [0.55, 0.85, 0.55] }
            }
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Zone interactive 3D + Spin au clic */}
          <motion.div
            className="vhlm-perspective"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleSpinClick}
            role="button"
            tabIndex={0}
            aria-label="Animer le logo ACTT"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSpinClick();
              }
            }}
          >
            <motion.div
              className="vhlm-tilt-card"
              style={
                prefersReduced
                  ? undefined
                  : {
                      rotateX: smoothRotateX,
                      rotateY: smoothRotateY,
                      transformStyle: "preserve-3d",
                    }
              }
              whileHover={prefersReduced ? undefined : { scale: 1.045 }}
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              transition={{ type: "spring", stiffness: 360, damping: 20 }}
            >
              {/* 3. Médaillon holographique + bordure lumineuse rotative */}
              <div className="vhlm-medallion">
                <div className="vhlm-ring-spin" aria-hidden="true" />
                <div className="vhlm-glass-core">
                  {/* Rebond physique type spin de balle de ping-pong */}
                  <motion.div
                    key={spinCount}
                    className="vhlm-logo-spin-wrap"
                    initial={false}
                    animate={
                      spinCount > 0 && !prefersReduced
                        ? {
                            rotateY: [0, 360],
                            scale: [1, 1.12, 0.95, 1.03, 1],
                          }
                        : { rotateY: 0, scale: 1 }
                    }
                    transition={{
                      duration: 0.72,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <img
                      src={String(src).replace(/logoactt\.png$/i, "logoactt.webp")}
                      srcSet={/logoactt\.(png|webp)$/i.test(String(src)) ? "/images/logo/logoactt-280.webp 280w, /images/logo/logoactt.webp 560w" : undefined}
                      sizes={/logoactt\.(png|webp)$/i.test(String(src)) ? "(max-width: 767px) 160px, 220px" : undefined}
                      width={560}
                      height={424}
                      alt={alt}
                      className="vhlm-logo-img"
                      fetchPriority="high"
                      loading="eager"
                      decoding="sync"
                      draggable={false}
                    />
                  </motion.div>

                  {/* 2. Reflet métallique périodique (sheen diagonal toutes les ~5.5s) */}
                  {!prefersReduced && (
                    <motion.div
                      className="vhlm-sheen"
                      aria-hidden="true"
                      initial={{ x: "-145%", opacity: 0 }}
                      animate={{
                        x: ["-145%", "145%"],
                        opacity: [0, 0.85, 0],
                      }}
                      transition={{
                        duration: 1.15,
                        repeat: Infinity,
                        repeatDelay: 4.5,
                        ease: "easeInOut",
                      }}
                    />
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      <style>{`
        .vhlm-stage {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          will-change: transform, opacity, filter;
        }

        .vhlm-entrance,
        .vhlm-float {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .vhlm-halo {
          position: absolute;
          inset: -26px;
          border-radius: 9999px;
          background: radial-gradient(
            circle at 35% 35%,
            rgba(56, 189, 248, 0.42) 0%,
            rgba(34, 197, 94, 0.34) 48%,
            rgba(14, 30, 58, 0) 74%
          );
          filter: blur(28px);
          pointer-events: none;
          z-index: 0;
        }

        .vhlm-perspective {
          perspective: 1000px;
          cursor: pointer;
          position: relative;
          z-index: 1;
          outline: none;
          -webkit-tap-highlight-color: transparent;
        }

        .vhlm-perspective:focus-visible .vhlm-medallion {
          box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.75);
        }

        .vhlm-tilt-card {
          position: relative;
          border-radius: 9999px;
        }

        .vhlm-medallion {
          position: relative;
          width: clamp(230px, 28vw, 330px);
          height: clamp(230px, 28vw, 330px);
          border-radius: 9999px;
          padding: 3px;
          overflow: hidden;
          box-shadow:
            0 24px 60px rgba(2, 8, 23, 0.65),
            0 0 34px rgba(56, 189, 248, 0.18),
            inset 0 1px 1px rgba(255, 255, 255, 0.25);
        }

        .vhlm-ring-spin {
          position: absolute;
          inset: -40%;
          background: conic-gradient(
            from 0deg,
            rgba(56, 189, 248, 0.15) 0deg,
            rgba(56, 189, 248, 0.95) 65deg,
            rgba(255, 255, 255, 0.95) 110deg,
            rgba(34, 197, 94, 0.95) 165deg,
            rgba(34, 197, 94, 0.12) 235deg,
            rgba(56, 189, 248, 0.15) 360deg
          );
          animation: vhlmRotateBorder 9s linear infinite;
          pointer-events: none;
        }

        .vhlm-glass-core {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(22px, 3vw, 34px);
          background: radial-gradient(
            circle at 30% 22%,
            rgba(30, 58, 108, 0.72) 0%,
            rgba(10, 22, 46, 0.86) 65%,
            rgba(6, 15, 34, 0.94) 100%
          );
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow:
            inset 0 1px 2px rgba(255, 255, 255, 0.28),
            inset 0 -12px 24px rgba(2, 8, 23, 0.45);
          overflow: hidden;
          z-index: 1;
        }

        .vhlm-logo-spin-wrap {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          transform: translateZ(26px);
        }

        .vhlm-logo-img {
          width: 86%;
          height: 86%;
          object-fit: contain;
          filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.48));
          user-select: none;
          pointer-events: none;
        }

        .vhlm-sheen {
          position: absolute;
          top: -30%;
          left: 0;
          width: 48%;
          height: 160%;
          background: linear-gradient(
            115deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.08) 38%,
            rgba(255, 255, 255, 0.46) 50%,
            rgba(186, 230, 253, 0.14) 62%,
            rgba(255, 255, 255, 0) 100%
          );
          transform: skewX(-24deg);
          pointer-events: none;
          z-index: 3;
          mix-blend-mode: screen;
        }

        @keyframes vhlmRotateBorder {
          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .vhlm-ring-spin {
            animation: none;
          }
        }
      `}</style>
    </motion.div>
  );
}