export default function AuthSplitLayout({ title, quote, children }) {
  return (
    <div className="grid min-h-[calc(100vh-10rem)] lg:grid-cols-2">
      <aside className="relative hidden min-h-full overflow-hidden bg-[#1B1B1B] lg:block">
        <img
          src="/media/login.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-50"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-black/35" />
        <div className="relative flex h-full items-end p-16 text-white">
          <blockquote className="max-w-lg">
            <p className="editorial-title text-6xl leading-tight">“{quote}”</p>
            <footer className="mt-7 text-[0.6875rem] font-semibold tracking-[0.15em] uppercase">
              MAISON ÉLARA
            </footer>
          </blockquote>
        </div>
      </aside>

      <section className="flex items-center justify-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-md">
          <p className="eyebrow">MAISON ÉLARA</p>
          <h1 className="editorial-title mt-4 text-6xl">{title}</h1>
          {children}
        </div>
      </section>
    </div>
  );
}