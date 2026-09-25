import { buildMetadata } from '@/lib/seo';
import { AccountPage, ACCOUNT_TITLES } from '@/components/account/AccountPage';

export const metadata = buildMetadata({ title: ACCOUNT_TITLES.dashboard, path: '/account', noindex: true });

export default function Page() {
  return <AccountPage view="dashboard" />;
}
