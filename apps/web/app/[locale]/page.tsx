import { PlaceholderPage } from '../../components/shell/PlaceholderPage';

// Home content arrives in Task 6.
export default function Page(props: { params: Promise<{ locale: string }> }) {
  return <PlaceholderPage params={props.params} tab="home" />;
}
