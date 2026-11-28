import { SearchScreen } from '../../../../components/home/SearchScreen';
import { PageTitle } from '../../../../components/home/PageTitle';

export default function Page() {
  return (
    <>
      <PageTitle titleKey="home.search.title" />
      <SearchScreen />
    </>
  );
}
