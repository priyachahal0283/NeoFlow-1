import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInView } from '../hooks/useInView';

const plans = [
  {
    name: 'Starter',
    description: 'For small teams getting started',
    price: 10,
    cta: 'Start Free Trial',
    popular: false,
    features: [
      'Up to 50 projects',
      'Task management & assignments',
      'Basic reporting',
      '5 GB storage',
      'Email support',
      'Up to 5 members',
    ],
  },
  {
    name: 'Growth',
    description: 'For growing teams that need more',
    price: 25,
    cta: 'Get Started',
    popular: true,
    features: [
      'Everything in Starter',
      'Up to 250 projects',
      'Advanced workflows',
      '50 GB storage',
      'Priority support',
      'Unlimited members',
    ],
  },
  {
    name: 'Enterprise',
    description: 'For large organizations',
    price: 50,
    cta: 'Start with Full Access',
    popular: false,
    features: [
      'Everything in Growth',
      'Unlimited projects',
      'Custom integrations',
      'Unlimited storage',
      'Dedicated success manager',
      'SSO & advanced security',
    ],
  },
];

export default function Pricing() {
  const [ref, inView] = useInView({ threshold: 0.1 });
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCTA = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <section ref={ref} id="pricing" className={`py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
      <div className="text-center mb-16">
        <div className="inline-block px-4 py-2 rounded-full bg-slate-800 text-slate-400 text-sm font-medium mb-6">
          Pricing Plans
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Plans that grow with your team
        </h2>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          Choose a plan that fits your team size, pace, and ambition—whether you're just starting or scaling fast.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative rounded-2xl p-8 border transition-all duration-300 hover:shadow-xl ${plan.popular
                ? 'border-cyan-500/60 bg-slate-800/80 shadow-lg shadow-cyan-500/10 scale-[1.02]'
                : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
              }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-semibold">
                Most Popular
              </div>
            )}
            <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
            <p className="text-slate-400 text-sm mb-6">{plan.description}</p>
            <p className="text-4xl font-bold text-white mb-6">
              ${plan.price}
              <span className="text-lg font-normal text-slate-400"> /mo</span>
            </p>
            <button
              type="button"
              onClick={handleCTA}
              className={`w-full py-3.5 rounded-xl font-semibold transition-all ${plan.popular
                  ? 'bg-gradient-to-r from-indigo-500 to-blue-500 text-white hover:from-indigo-400 hover:to-blue-400'
                  : 'border-2 border-slate-600 text-cyan-400 hover:border-cyan-500 hover:bg-cyan-500/10'
                }`}
            >
              {plan.cta}
            </button>
            <ul className="mt-8 space-y-4">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-slate-300 text-sm">
                  <span className="text-cyan-400 shrink-0">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={handleCTA}
              className="inline-flex items-center gap-1 mt-6 text-cyan-400 hover:text-cyan-300 text-sm font-medium"
            >
              Learn More
              <span>→</span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
