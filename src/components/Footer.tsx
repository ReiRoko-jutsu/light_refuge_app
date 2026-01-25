export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-amber-600 to-orange-600 text-white py-8 px-4">
      <div className="max-w-7xl mx-auto text-center">
        <p className="text-lg font-serif">
          Light still exists, even in darkness. God is with you always.
        </p>
        <p className="text-sm mt-2 opacity-90">
          © {new Date().getFullYear()} Light & Refuge. Bringing hope through Scripture.
        </p>
      </div>
    </footer>
  );
}
