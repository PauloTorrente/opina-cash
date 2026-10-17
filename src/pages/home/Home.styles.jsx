import styled from 'styled-components';
import { motion } from 'framer-motion';

// Main page wrapper — content scrolls inside it; the hero below handles
// its own background so this just needs the neutral page bg as a base.
export const Container = styled.div`
  background-color: var(--bg);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: 'Manrope', sans-serif;
  position: relative;
`;

// ── Hero ─────────────────────────────────────────────────────────────────
// Same treatment as the reference mockup's .hero: forest gradient + a soft
// accent glow in the corner, rounded bottom. Replaces the old flat
// light-green header — that read as a placeholder, not a product.
export const Hero = styled(motion.header)`
  width: 100%;
  background:
    radial-gradient(120% 120% at 88% -10%, rgba(245, 133, 31, 0.22), transparent 55%),
    linear-gradient(160deg, var(--forest), var(--forest-2));
  border-radius: 0 0 28px 28px;
  padding: 2.5rem 1.25rem 2.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  position: relative;
  overflow: hidden;

  @media (min-width: 768px) {
    padding: 4rem 1.5rem 4.5rem;
  }
`;

export const Logo = styled.img`
  width: 180px;
  height: auto;
  margin-bottom: 1.5rem;
  object-fit: contain;
`;

export const Eyebrow = styled.p`
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--on-forest-muted);
  margin: 0 0 0.9rem 0;
`;

// Solid heading, one emphasized word via <Pay> — no gradient-clip-text
// (that was a generic "AI landing page" gradient effect, and the actual
// reference design doesn't do it either: solid white with one accent word).
export const MainTitle = styled(motion.h1)`
  font-family: 'Archivo', sans-serif;
  font-size: clamp(2.1rem, 7vw, 3.4rem);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.02em;
  color: #fff;
  margin: 0;
  max-width: 18ch;
`;

export const Pay = styled.span`
  color: var(--accent);
`;

export const SubTitle = styled.p`
  font-size: 1.05rem;
  color: var(--on-forest);
  opacity: 0.92;
  margin: 1.1rem 0 0 0;
  max-width: 38ch;
  line-height: 1.5;
`;

export const HeroActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1.5rem;
`;

export const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1.5rem;
`;

export const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--on-forest);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  padding: 0.5em 0.85em;
  border-radius: 999px;

  svg { color: var(--money); flex-shrink: 0; }
`;

// ── Body sections (below the hero, on the plain page bg) ───────────────────
export const Section = styled.section`
  width: 100%;
  max-width: 640px;
  padding: 2.5rem 1.25rem 0;
`;

export const SectionEyebrow = styled.p`
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--brand);
  margin: 0 0 0.5rem 0;
  text-align: center;
`;

export const SectionTitle = styled.h2`
  font-family: 'Archivo', sans-serif;
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--ink);
  text-align: center;
  margin: 0;
`;

export const Steps = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  margin-top: 1.5rem;

  @media (min-width: 600px) {
    flex-direction: row;
  }
`;

export const Step = styled.div`
  flex: 1;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r);
  padding: 1.3rem 1.1rem;
  box-shadow: var(--shadow);
`;

export const StepNumber = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--brand);
  color: #fff;
  font-family: 'Archivo', sans-serif;
  font-weight: 800;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const StepTitle = styled.h3`
  font-size: 1rem;
  font-weight: 700;
  color: var(--ink);
  margin: 0.8rem 0 0.3rem 0;
`;

export const StepText = styled.p`
  font-size: 0.88rem;
  color: var(--muted);
  margin: 0;
  line-height: 1.5;
`;

// Account-choice card, shown after tapping the hero CTA.
export const SurveyInfoSection = styled.section`
  width: 100%;
  max-width: 480px;
  padding: 1.75rem;
  background-color: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  margin-top: 1.5rem;
  border-radius: var(--r);
  text-align: center;

  p {
    color: var(--ink);
    font-weight: 600;
  }
`;

// Variants for framer-motion entrance animation
export const headerVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      staggerChildren: 0.2
    }
  },
};

// Title entrance animation config
export const titleVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.6, -0.05, 0.01, 0.99]
    }
  },
};
