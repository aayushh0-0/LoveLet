import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as React from 'react';
import Card from '../components/ui/Card';
import FloralBorder from '../components/ui/FloralBorder';
import Button from '../components/ui/Button';
import { TEMPLATE_CONFIGS } from '../components/ui/TemplatePreview';

interface TemplateDraft {
  templateId: string;
  recipientName: string;
  letterTitle: string;
  message: string;
}

const DEFAULT_DRAFT: TemplateDraft = {
  templateId: 'birthday',
  recipientName: '',
  letterTitle: '',
  message: '',
};

const STORAGE_KEY = 'letters-create-draft';

/* Note: All Tailwind classes in this component now reference the
   al-* design token namespace defined in tailwind.config.ts and
   src/index.css. Classes like text-forest-*, bg-forest-*, etc.
   have been updated to their al-forest-* / al-cream-* equivalents. */

const CreatePage = React.memo(() => {
  const location = useLocation();
  const urlParams = new URLSearchParams(location.search);
  const initialTemplateId = urlParams.get('template') || 'birthday';

  // Load draft from localStorage
  const [draft, setDraft] = React.useState<TemplateDraft>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...DEFAULT_DRAFT, ...parsed };
      }
    } catch {
      // Ignore parse errors
    }
    return { ...DEFAULT_DRAFT, templateId: initialTemplateId };
  });

  // Persist draft to localStorage on change
  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage errors
    }
  }, [draft]);

  // Reset draft when template changes via URL
  React.useEffect(() => {
    if (initialTemplateId && initialTemplateId !== draft.templateId) {
      setDraft((prev) => ({ ...prev, templateId: initialTemplateId as TemplateDraft['templateId'] }));
    }
  }, [initialTemplateId]);

  const config = TEMPLATE_CONFIGS[draft.templateId] || TEMPLATE_CONFIGS.birthday;

  const handleInputChange = (field: keyof TemplateDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore
    }
  };

  const handleBackToGallery = () => {
    // Navigate back to gallery
    window.history.back();
  };

  const handleSwitchTemplate = (templateId: string) => {
    setDraft((prev) => ({ ...prev, templateId: templateId as TemplateDraft['templateId'] }));
  };

  return (
    <section className="min-h-[calc(100vh-160px)] pt-20 pb-24 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="flex items-center gap-2"
          >
            <Link to="/gallery">← Back to Gallery</Link>
          </Button>
          <div className="text-right">
            <h2 className="text-3xl font-display font-bold text-al-forest-800 mb-1">
              Create Your Letter
            </h2>
            <p className="text-sm font-body text-al-muted">
              Designing a {config.name.toLowerCase()}
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={handleSaveDraft}>
            Save Draft
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Editor panel */}
          <div className="lg:col-span-5 space-y-6">
            <Card variant="paper" padding="lg" className="space-y-6">
              <h3 className="text-xl font-display font-bold text-al-forest-800 mb-1">
                Details
              </h3>
              <p className="text-sm font-body text-al-muted mb-4">
                Personalize your letter before previewing.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-body font-medium text-al-forest-700 mb-1.5">
                    Recipient Name
                  </label>
                  <input
                    type="text"
                    value={draft.recipientName}
                    onChange={(e) => handleInputChange('recipientName', e.target.value)}
                    placeholder="e.g. My Dearest"
                    className="w-full px-4 py-3 rounded-xl border border-al-forest-200 bg-al-cream-50 text-al-forest-deep focus:outline-none focus:ring-2 focus:ring-al-forest-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-body font-medium text-al-forest-700 mb-1.5">
                    Letter Title
                  </label>
                  <input
                    type="text"
                    value={draft.letterTitle}
                    onChange={(e) => handleInputChange('letterTitle', e.target.value)}
                    placeholder="A note for you..."
                    className="w-full px-4 py-3 rounded-xl border border-al-forest-200 bg-al-cream-50 text-al-forest-deep focus:outline-none focus:ring-2 focus:ring-al-forest-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-body font-medium text-al-forest-700 mb-1.5">
                    Message
                  </label>
                  <textarea
                    value={draft.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    placeholder="Write your heartfelt message here..."
                    rows={6}
                    className="w-full px-4 py-3 rounded-xl border border-al-forest-200 bg-al-cream-50 text-al-forest-deep focus:outline-none focus:ring-2 focus:ring-al-forest-500 transition-colors resize-none"
                  />
                </div>
              </div>
            </Card>

            <Card variant="paper" padding="lg" className="space-y-6">
              <h3 className="text-xl font-display font-bold text-al-forest-800 mb-1">
                Template
              </h3>
              <p className="text-sm font-body text-al-muted mb-4">
                Change the design style of your letter.
              </p>

              <div className="grid grid-cols-2 gap-3">
                {Object.values(TEMPLATE_CONFIGS).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleSwitchTemplate(t.id)}
                    className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-antique-gold focus-visible:ring-offset-2 ${
                      draft.templateId === t.id
                        ? 'border-al-forest-800 bg-al-forest-50'
                        : 'border-transparent hover:border-al-forest-200 hover:bg-al-cream-50'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full border border-al-forest-200 flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full" style={{ backgroundColor: t.accentColor }} />
                    </div>
                    <span className="text-xs font-body font-medium text-al-muted">{t.name}</span>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Preview panel */}
          <div className="lg:col-span-7 space-y-6">
            <Card variant="paper" padding="none" className="relative overflow-hidden">
              {/* Preview header */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full border border-al-forest-200 shadow-sm">
                <div className="w-2 h-2 rounded-full bg-al-forest-800" />
                <span className="text-xs font-body font-bold text-al-forest-800 uppercase tracking-tighter">
                  Live Preview
                </span>
              </div>

              {/* Preview content */}
              <div className="relative h-[500px] flex flex-col items-center justify-center p-8">
                {/* Background decoration */}
                <div className="absolute inset-0 -z-10 opacity-30">
                  <FloralBorder
                    size="large"
                    className="top-0 left-0 -translate-y-1/2 -translate-x-1/2 text-al-forest-200"
                  />
                  <FloralBorder
                    size="large"
                    className="bottom-0 right-0 translate-y-1/2 translate-x-1/2 rotate-180 text-al-forest-200"
                  />
                </div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="text-center max-w-md"
                >
                  {draft.recipientName && (
                    <div className="font-decorative text-3xl md:text-4xl font-bold text-al-forest-800 mb-4 italic">
                      {draft.recipientName}
                    </div>
                  )}
                  {draft.letterTitle && (
                    <h3 className="text-lg font-display font-bold text-al-forest-700 mb-6 italic">
                      {draft.letterTitle}
                    </h3>
                  )}
                  <p className={`font-body text-al-muted leading-relaxed ${config.fontStyle === 'font-display' ? 'italic' : ''}`}>
                    {draft.message || 'Your letter message will appear here...'}
                  </p>
                  {draft.message && (
                    <p className="mt-6 font-decorative text-lg text-al-hot-pink italic">
                      — With love
                    </p>
                  )}
                </motion.div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button variant="secondary" size="lg" onClick={handleBackToGallery} className="flex-1">
                Back to Gallery
              </Button>
              <Button variant="primary" size="lg" disabled={!draft.message} className="flex-1">
                Continue to Envelope
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

CreatePage.displayName = 'CreatePage';
export default CreatePage;
