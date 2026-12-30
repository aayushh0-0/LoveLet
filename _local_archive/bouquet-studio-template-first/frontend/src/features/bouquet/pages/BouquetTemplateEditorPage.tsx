import * as React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useReducedMotion } from '../../../hooks/useMedia';
import BouquetLoadingScreen from '../components/BouquetLoadingScreen';
import PauseMotionButton from '../components/template/PauseMotionButton';
import TemplateBouquet from '../components/template/TemplateBouquet';
import { getRibbonStyle, getWrappingStyle, TAG_STYLES } from '../data/templates/catalog';
import { getBouquetTemplate, isBouquetTemplateId, resolveTemplateDesign } from '../data/templates/registry';
import {
  clipGraphemes,
  countGraphemes,
  MESSAGE_CHAR_LIMIT,
  RECIPIENT_NAME_CHAR_LIMIT,
  SENDER_NAME_CHAR_LIMIT,
} from '../data/templates/textLimits';
import { useBouquetHydration } from '../hooks/useBouquetHydration';
import { useBouquetStore } from '../store/bouquetStore';
import '../styles/templateStudio.css';

type EditorStep = 'flowers' | 'wrap' | 'words' | 'preview';

const STEPS: { id: EditorStep; label: string }[] = [
  { id: 'flowers', label: 'Flowers' },
  { id: 'wrap', label: 'Wrap & Ribbon' },
  { id: 'words', label: 'Words' },
  { id: 'preview', label: 'Preview' },
];

function LimitedField({
  id,
  label,
  value,
  limit,
  multiline,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  limit: number;
  multiline?: boolean;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  const composing = React.useRef(false);
  const [draft, setDraft] = React.useState(value);

  React.useEffect(() => {
    if (!composing.current) setDraft(value);
  }, [value]);

  const commit = (next: string) => {
    const clipped = clipIfNeeded(next, limit);
    setDraft(clipped);
    onChange(clipped);
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text');
    const target = event.currentTarget;
    const start = target.selectionStart ?? draft.length;
    const end = target.selectionEnd ?? draft.length;
    commit(`${draft.slice(0, start)}${pasted}${draft.slice(end)}`);
  };

  const fieldProps = {
    id,
    value: draft,
    placeholder,
    onPaste: handlePaste,
    onCompositionStart: () => {
      composing.current = true;
    },
    onCompositionEnd: (event: React.CompositionEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      composing.current = false;
      commit(event.currentTarget.value);
    },
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = event.target.value;
      if (composing.current) {
        setDraft(next);
        return;
      }
      commit(next);
    },
  };

  return (
    <label className="template-field" htmlFor={id}>
      <span>{label}</span>
      {multiline ? <textarea {...fieldProps} rows={5} /> : <input {...fieldProps} />}
      <em>
        {countGraphemes(draft)} / {limit}
      </em>
    </label>
  );
}

function clipIfNeeded(value: string, limit: number): string {
  return clipGraphemes(value, limit);
}

function handleRadioGroupKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
  const direction =
    event.key === 'ArrowRight' || event.key === 'ArrowDown'
      ? 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
        ? -1
        : 0;
  if (!direction) return;

  const radios = [...event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  if (radios.length === 0) return;

  const currentIndex = radios.findIndex((radio) => radio === document.activeElement);
  const checkedIndex = radios.findIndex((radio) => radio.checked);
  const start = currentIndex >= 0 ? currentIndex : Math.max(checkedIndex, 0);
  const next = radios[(start + direction + radios.length) % radios.length];
  event.preventDefault();
  next.focus();
  next.click();
}

const BouquetTemplateEditorPage: React.FC = () => {
  const { templateId = '' } = useParams();
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useBouquetHydration();
  const selectTemplate = useBouquetStore((state) => state.selectTemplate);
  const activeTemplateId = useBouquetStore((state) => state.activeTemplateId);
  const designs = useBouquetStore((state) => state.designs);
  const recipientName = useBouquetStore((state) => state.recipientName);
  const senderName = useBouquetStore((state) => state.senderName);
  const message = useBouquetStore((state) => state.message);
  const setFlowerColor = useBouquetStore((state) => state.setFlowerColor);
  const setWrappingId = useBouquetStore((state) => state.setWrappingId);
  const setRibbonId = useBouquetStore((state) => state.setRibbonId);
  const setTagStyle = useBouquetStore((state) => state.setTagStyle);
  const setRecipientName = useBouquetStore((state) => state.setRecipientName);
  const setSenderName = useBouquetStore((state) => state.setSenderName);
  const setMessage = useBouquetStore((state) => state.setMessage);
  const resetDesign = useBouquetStore((state) => state.resetDesign);
  const storageWarning = useBouquetStore((state) => state.storageWarning);
  const [step, setStep] = React.useState<EditorStep>('flowers');
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (hydrated && isBouquetTemplateId(templateId)) {
      selectTemplate(templateId);
    }
  }, [hydrated, selectTemplate, templateId]);

  if (!hydrated) return <BouquetLoadingScreen />;
  if (!isBouquetTemplateId(templateId)) return <Navigate to="/bouquet/studio" replace />;

  const template = getBouquetTemplate(templateId);
  const design = resolveTemplateDesign(template, designs[template.id] ?? template.defaults);
  const stepIndex = STEPS.findIndex((item) => item.id === step);

  return (
    <section
      className="template-studio template-editor"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-paused={paused ? 'true' : 'false'}
    >
      <header className="template-editor-header">
        <div>
          <h1 className="font-cormorant text-[32px] font-semibold text-[#FFF1D6] sm:text-[40px]">{template.name}</h1>
          <p className="mt-1 font-headline text-[15px] text-[#F3E9D5]">{template.description}</p>
        </div>
        <div className="template-editor-actions">
          <button type="button" className="template-secondary-btn" onClick={resetDesign}>
            Reset design
          </button>
          <Link to="/bouquet/studio" className="template-secondary-btn">
            All bouquets
          </Link>
          {!prefersReducedMotion && (
            <PauseMotionButton paused={paused} onToggle={() => setPaused((value) => !value)} />
          )}
        </div>
      </header>

      {storageWarning && (
        <p className="template-studio-warning" role="status">
          {storageWarning}
        </p>
      )}

      <div className="template-stepper" aria-label="Bouquet steps">
        {STEPS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={step === item.id}
            className={step === item.id ? 'is-active' : ''}
            onClick={() => setStep(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="template-editor-shell">
        <div className={`template-editor-preview template-editor-stage template-gallery-${template.id}`}>
          <TemplateBouquet
            templateId={template.id}
            flowerColor={design.flowerColor}
            wrappingId={design.wrappingId}
            ribbonId={design.ribbonId}
            tagStyle={design.tagStyle}
            recipientName={recipientName}
            senderName={senderName}
            message={step === 'preview' ? message : ''}
            showTag={step === 'preview' || Boolean(recipientName || senderName)}
            title={`${template.name} live preview`}
            motionLevel="gentle"
            paused={paused}
            playEntrance={step !== 'preview'}
          />
        </div>

        <div className="template-editor-controls">
          <div key={step} className="template-step-fade">
          <section className={`template-step-panel ${step === 'flowers' ? 'is-current' : ''}`} hidden={false}>
            <h2 className="font-cormorant text-[24px] text-[#FFF1D6]">Flowers</h2>
            {template.allowedFlowerColors.length > 0 ? (
              <div
                role="radiogroup"
                aria-label="Flower colour"
                className="template-choice-grid"
                onKeyDown={handleRadioGroupKeyDown}
              >
                {template.allowedFlowerColors.map((color) => (
                  <label key={color} className={`template-choice template-swatch ${design.flowerColor === color ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="flower-colour"
                      checked={design.flowerColor === color}
                      onChange={() => setFlowerColor(color)}
                    />
                    <span className="template-swatch-petal" style={{ background: undefined }} data-color={color} aria-hidden="true" />
                    <span>{color.replace(/-/g, ' ')}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="font-headline text-[15px] text-[#F3E9D5]">This bouquet keeps its composed flower colours.</p>
            )}
          </section>

          <section className={`template-step-panel ${step === 'wrap' ? 'is-current' : ''}`}>
            <h2 className="font-cormorant text-[24px] text-[#FFF1D6]">Wrap & Ribbon</h2>
            <div
              role="radiogroup"
              aria-label="Wrapping"
              className="template-choice-grid"
              onKeyDown={handleRadioGroupKeyDown}
            >
              {template.allowedWrappingIds.map((wrappingId) => {
                const style = getWrappingStyle(wrappingId);
                return (
                  <label key={wrappingId} className={`template-choice ${design.wrappingId === wrappingId ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="wrapping"
                      aria-label={`Use ${wrappingId} wrapping`}
                      checked={design.wrappingId === wrappingId}
                      onChange={() => setWrappingId(wrappingId)}
                    />
                    <span
                      className="template-swatch-wrap"
                      data-wrap={wrappingId}
                      style={{ backgroundColor: style.paper, borderColor: style.edge }}
                      aria-hidden="true"
                    />
                    <span>{style.name}</span>
                  </label>
                );
              })}
            </div>
            <div
              role="radiogroup"
              aria-label="Ribbon colour"
              className="template-choice-grid"
              onKeyDown={handleRadioGroupKeyDown}
            >
              {template.allowedRibbonIds.map((ribbonId) => {
                const style = getRibbonStyle(ribbonId);
                return (
                  <label key={ribbonId} className={`template-choice ${design.ribbonId === ribbonId ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="ribbon"
                      checked={design.ribbonId === ribbonId}
                      onChange={() => setRibbonId(ribbonId)}
                    />
                    <span
                      className="template-swatch-ribbon"
                      style={{ background: style.palette.base, borderColor: style.palette.edge }}
                      aria-hidden="true"
                    />
                    <span>{style.name}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className={`template-step-panel ${step === 'words' ? 'is-current' : ''}`}>
            <h2 className="font-cormorant text-[24px] text-[#FFF1D6]">Words</h2>
            <LimitedField
              id="recipient-name"
              label="Recipient name"
              value={recipientName}
              limit={RECIPIENT_NAME_CHAR_LIMIT}
              placeholder="Who is this for?"
              onChange={setRecipientName}
            />
            <LimitedField
              id="sender-name"
              label="Sender name"
              value={senderName}
              limit={SENDER_NAME_CHAR_LIMIT}
              placeholder="From"
              onChange={setSenderName}
            />
            <LimitedField
              id="personal-message"
              label="Personal message"
              value={message}
              limit={MESSAGE_CHAR_LIMIT}
              multiline
              placeholder="Write a note to travel with the bouquet."
              onChange={setMessage}
            />
            <div
              role="radiogroup"
              aria-label="Gift tag style"
              className="template-choice-grid"
              onKeyDown={handleRadioGroupKeyDown}
            >
              {TAG_STYLES.map((style) => (
                <label key={style.id} className={`template-choice ${design.tagStyle === style.id ? 'is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="tag-style"
                    checked={design.tagStyle === style.id}
                    onChange={() => setTagStyle(style.id)}
                  />
                  <span>{style.name}</span>
                </label>
              ))}
            </div>
          </section>

          {step === 'preview' && (
            <section className="template-final-preview is-current" data-testid="bouquet-final-preview">
              <h2 className="font-cormorant text-[24px] text-[#FFF1D6]">As they will see it</h2>
              {recipientName && <p className="font-cormorant text-[22px] text-[#FFF1D6]">{recipientName}</p>}
              {!recipientName && !message && (
                <p className="font-headline text-[15px] text-[#F3E9D5]">The bouquet is ready, even without a name or note.</p>
              )}
              <div className="template-preview-actions">
                <button type="button" className="template-secondary-btn" onClick={() => setStep('words')}>
                  Edit
                </button>
                <Link to="/bouquet/reveal" className="template-customise-btn">
                  Continue to reveal
                </Link>
              </div>
            </section>
          )}
          </div>
        </div>
      </div>

      <div className="template-mobile-nav">
        <button
          type="button"
          className="template-secondary-btn"
          disabled={stepIndex === 0}
          onClick={() => setStep(STEPS[Math.max(0, stepIndex - 1)].id)}
        >
          Back
        </button>
        <button
          type="button"
          className="template-customise-btn"
          disabled={stepIndex === STEPS.length - 1}
          onClick={() => setStep(STEPS[Math.min(STEPS.length - 1, stepIndex + 1)].id)}
        >
          Next
        </button>
      </div>
      <span className="sr-only">{activeTemplateId}</span>
    </section>
  );
};

export default BouquetTemplateEditorPage;
