import { PlaceholderPage } from '../../../components/shell/PlaceholderPage';

export default function Page(props: { params: Promise<{ locale: string }> }) {
  return <PlaceholderPage params={props.params} tab="assistant" />;
}
