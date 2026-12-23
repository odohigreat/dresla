import App from "../App";
export const dynamicParams = false;
export function generateStaticParams() {
  return ["men", "women", "saved", "stylist"].map((section) => ({ section }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return <App route={(await params).section} />;
}
