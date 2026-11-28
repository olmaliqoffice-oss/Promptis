import { NotificationsScreen } from '../../../../components/notifications/NotificationsScreen';
import { PageTitle } from '../../../../components/home/PageTitle';

export default function Page() {
  return (
    <>
      <PageTitle titleKey="home.notifications.title" />
      <NotificationsScreen />
    </>
  );
}
