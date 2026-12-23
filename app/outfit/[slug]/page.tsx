import App from "../../App";
import { looks } from "../../catalog";
export const dynamicParams = false;
export function generateStaticParams() {
  return looks.map((x) => ({ slug: x.id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <App route={(await params).slug} />;
}
