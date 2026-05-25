import { Logo } from '@/components/ui/Logo';

export function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-4">
        <div>
          <div className="mb-4">
            <Logo size={24} />
          </div>
          <p className="text-sm text-ink-muted">Learn anything. Teach what you know. No payments, ever.</p>
        </div>
        <Col title="Product" items={['How it works', 'Browse skills', 'Featured teachers']} />
        <Col title="Community" items={['Code of conduct', 'Safety', 'Support']} />
        <Col title="Company" items={['About', 'Contact', 'Privacy']} />
      </div>
      <div className="border-t border-line py-6">
        <div className="container-page flex items-center justify-between text-xs text-ink-muted">
          <span>© {new Date().getFullYear()} SkillSwap</span>
          <span>Made with care · Free forever</span>
        </div>
      </div>
    </footer>
  );
}

function Col({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="mb-3 text-sm font-semibold text-ink">{title}</h4>
      <ul className="space-y-2 text-sm text-ink-muted">
        {items.map((i) => (
          <li key={i}><a href="#" className="hover:text-ink">{i}</a></li>
        ))}
      </ul>
    </div>
  );
}
