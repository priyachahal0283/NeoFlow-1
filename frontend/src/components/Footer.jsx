const product = ['Features', 'Pricing', 'How It Works'];
const company = ['About Us', 'Careers', 'Testimonials'];
const support = ['Help Center', 'Contact Us', 'FAQs', 'Community'];

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-2 md:col-span-1">
            <a href="#home" className="flex items-center gap-2 text-white font-bold text-xl mb-4">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-400 to-blue-500 flex items-center justify-center text-slate-900 text-sm">N</span>
              Neoflow
            </a>
            <p className="text-slate-500 text-sm">
              One platform for tasks, docs, and goals. Built for teams that ship.
            </p>
            <div className="flex gap-4 mt-6">
              {[0, 1, 2, 3].map((i) => (
                <a
                  key={i}
                  href="#"
                  className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-500/50 transition-colors"
                  aria-label="Social"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                  </svg>
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-3">
              {product.map((link) => (
                <li key={link}>
                  <a href="#" className="text-slate-500 hover:text-cyan-400 text-sm transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-3">
              {company.map((link) => (
                <li key={link}>
                  <a href="#" className="text-slate-500 hover:text-cyan-400 text-sm transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-3">
              {support.map((link) => (
                <li key={link}>
                  <a href="#" className="text-slate-500 hover:text-cyan-400 text-sm transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t border-slate-800 text-center text-slate-600 text-sm">
          © {new Date().getFullYear()} Neoflow. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
