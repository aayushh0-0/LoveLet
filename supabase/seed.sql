-- Aesthetic Letters — Seed Initial Templates (exactly 2 templates)
INSERT INTO public.templates (
  id,
  name,
  category,
  description,
  primary_color,
  accent_color,
  default_envelope_config,
  default_environmental_effect,
  default_background_config,
  default_font_family,
  default_italic,
  preview_image_url,
  is_active
)
VALUES
  (
    'birthday',
    'Birthday Surprise',
    'Birthday',
    'Make their special day unforgettable with a heartfelt letter, warm memories, and delightful surprises.',
    '#FF3EA5',
    '#FFF6D0',
    '{"envelopeColor":"#FFF9E8","waxSealColor":"#FF3EA5","waxSealType":"flower"}'::jsonb,
    'both',
    '{"color":"#FFF9E8","texture":"paper-dots"}'::jsonb,
    'body',
    false,
    '/assets/templates/birthday-preview.svg',
    true
  ),
  (
    'apology',
    'A Heartfelt Apology',
    'Apology',
    'Some feelings deserve more than a simple sorry. Create a thoughtful letter that expresses what words sometimes cannot.',
    '#2D5A27',
    '#F5E9D5',
    '{"envelopeColor":"#F5E9D5","waxSealColor":"#2D5A27","waxSealType":"heart"}'::jsonb,
    'petals',
    '{"color":"#F5E9D5","texture":"parchment"}'::jsonb,
    'display',
    true,
    '/assets/templates/apology-preview.svg',
    true
  )
ON CONFLICT (id) DO UPDATE
  SET name = EXCLUDED.name,
      category = EXCLUDED.category,
      description = EXCLUDED.description,
      primary_color = EXCLUDED.primary_color,
      accent_color = EXCLUDED.accent_color,
      default_envelope_config = EXCLUDED.default_envelope_config,
      default_environmental_effect = EXCLUDED.default_environmental_effect,
      default_background_config = EXCLUDED.default_background_config,
      default_font_family = EXCLUDED.default_font_family,
      default_italic = EXCLUDED.default_italic,
      preview_image_url = EXCLUDED.preview_image_url,
      is_active = EXCLUDED.is_active,
      updated_at = now();
