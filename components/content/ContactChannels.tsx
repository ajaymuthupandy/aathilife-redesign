import { site } from '@/content/site';
import { Icon, type IconName } from '@/components/ui/Icon';

export function ContactChannels() {
  const channels: { icon: IconName; title: string; value: string; href: string; note: string; external?: boolean }[] = [
    { icon: 'phone', title: 'Call us', value: site.phone, href: site.phoneHref, note: site.hours.phone },
    { icon: 'mail', title: 'Email us', value: site.email, href: `mailto:${site.email}`, note: site.hours.email },
    { icon: 'whatsapp', title: 'WhatsApp', value: site.whatsappLabel, href: site.whatsapp, note: site.hours.whatsapp, external: true },
    { icon: 'pin', title: 'Visit us', value: site.address.slice(0, 3).join(', '), href: site.mapQuery, note: 'Tamil Nadu, India', external: true },
  ];
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" data-stagger>
      {channels.map((c) => (
        <li key={c.title}>
          <a
            href={c.href}
            {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="flex h-full flex-col gap-2 rounded-panel border border-line-strong p-7 transition-[border-color,background-color,translate] duration-500 ease-silk hover:-translate-y-1 hover:border-forest hover:bg-paper-2"
          >
            <Icon name={c.icon} width={24} className="mb-3.5 text-gold-ink" />
            <span className="text-xs font-semibold tracking-label text-muted uppercase">{c.title}</span>
            <span className="font-display text-[1.45rem] leading-tight font-semibold [overflow-wrap:anywhere]">{c.value}</span>
            <span className="text-sm text-ink-2">{c.note}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
