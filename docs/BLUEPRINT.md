# ASTRALIS by CodePhrex
Discover Your Celestial Blueprint.

## Approved scope
Guest-first responsive PWA. Users enter birth name (optional for astrology), date, local time and birthplace; resolve coordinates and historical timezone; generate interactive natal blueprint. Never fabricate coordinates or house cusps. Unknown birth time disables time-dependent placements. Interpretations are symbolic, not scientific predictions.

## Modules
Celestial Blueprint; Western Astrology; Vedic Astrology; Numerology; Astral Identity; Planetary Intelligence; House Explorer; Aspect Intelligence; Celestial Timeline; Compatibility; Astrocartography; Chinese Astrology; Consciousness; Astral AI; Celestial Calendar; Report Studio; Personal Vault; Social Sharing.

## Design
Sovereign default: #050508 #0D1424 #D4AF37 #E9CF8A #F5F2E9. Other themes: Nebula, Ancient Wisdom, Quantum, Inferno, Lunar. Responsive, accessible SVG wheel, keyboard interaction, reduced motion, animated landing and generation experience.

## Architecture
Next.js/TypeScript frontend, FastAPI calculation API, PostgreSQL for opt-in persistence, SVG/D3 visualization, Docker and GitHub Actions. Evaluate commercial ephemeris license before integration or deployment; validate against independent reference cases. Use historical IANA timezone data, explicitly resolve ambiguous/nonexistent local times. Tropical Placidus and Lahiri sidereal with explicitly labeled house systems. Pythagorean numerology with documented reduction conventions. Keep deterministic calculations separate from AI. Guest data ephemeral by default; no birth data in logs or public commits. Account deletion and consent required for persistent profiles.

## Roadmap
1. Foundation and branding
2. Verified calculation engine
3. Interactive blueprint
4. Numerology and interpretations
5. Transits, compatibility and AI
6. Accounts, payments and reports
7. Security, performance and launch

## Commercial
Proposed free guest blueprint, $9.99/month premium and $99.99 core lifetime tier; pricing subject to launch validation. Do not promise unlimited recurring-cost AI with lifetime purchase. Domain astralis.codephrex.com proposed; trademark, domain and commercial licensing unverified.

## Acceptance
CI must pass; validate numerical reference fixtures, DST edge cases, polar house limitations, keyboard accessibility, mobile layouts and privacy. Do not label approximate or unverified placements as accurate. No production deployment before license and security review.
