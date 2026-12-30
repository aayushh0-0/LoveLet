import { Link } from 'react-router-dom';

const BouquetGalleryCard = () => {
  return (
    <Link
      to="/bouquet"
      id="bouquet-studio-card"
      aria-label="Create a Bouquet"
      className="group relative block overflow-hidden rounded-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_24px_50px_rgba(116,27,32,0.3),0_0_28px_rgba(201,168,106,0.28)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F8E8D0]"
    >
      <div className="airmail-burgundy card-border-shimmer relative overflow-hidden p-[9px] sm:p-[11px] rounded-sm">
        <div className="relative overflow-hidden rounded-sm border border-[#C5A16A]/50 bg-[#F8E8D0]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply"
            style={{
              backgroundImage: 'url("/assets/textures/parchment.svg")',
              backgroundSize: 'cover',
            }}
          />
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] items-stretch">
            <div className="relative min-h-[210px] sm:min-h-[240px] overflow-hidden border-b md:border-b-0 md:border-r border-[#C5A16A]/35 bg-[#FFF4E2]/55">
              <img
                src="/assets/elements/botanical/rose-bouquet-with-bow.png"
                alt=""
                className="absolute left-[8%] bottom-[-8%] w-[58%] max-w-[220px] drop-shadow-[0_10px_18px_rgba(73,49,38,0.22)]"
              />
              <img
                src="/assets/templates/birthday-tulips-sticker.png"
                alt=""
                className="absolute right-[6%] top-[10%] w-[38%] max-w-[140px] rotate-[8deg] drop-shadow-[0_8px_14px_rgba(73,49,38,0.18)]"
              />
            </div>
            <div className="relative flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-10 text-center md:text-left">
              <p className="font-label text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.22em] text-[#7A1C24]/80">
                A new LoveLet keepsake
              </p>
              <h2 className="mt-2 font-serif-editorial text-[28px] sm:text-[34px] font-semibold text-[#741B20] leading-tight">
                Pick Your Blooms
              </h2>
              <div className="mt-3 mb-4 h-px w-28 bg-[#C5A16A]/75 mx-auto md:mx-0" />
              <p className="font-headline italic text-[17px] sm:text-[19px] text-[#493126] leading-relaxed max-w-md mx-auto md:mx-0">
                Choose six to ten blooms, arrange them, write a card, and send the bouquet as a link.
              </p>
              <div className="mt-6 flex justify-center md:justify-start">
                <span className="btn-vintage-primary inline-flex items-center gap-2 px-5 py-2.5 text-[16px] sm:text-[17px]">
                  Create a Bouquet
                  <span aria-hidden="true" className="text-[#C9A86A]">
                    →
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BouquetGalleryCard;
