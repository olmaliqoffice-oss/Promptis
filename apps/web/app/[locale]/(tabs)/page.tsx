import { AppHeader } from '../../../components/ui/AppHeader';
import { HomeScreen } from '../../../components/home/HomeScreen';

export default function Page() {
  return (
    <>
      <AppHeader variant="home" />
      <HomeScreen />
    </>
  );
}
