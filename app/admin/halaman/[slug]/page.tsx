import { HalamanEditor } from '@/components/admin/HalamanEditor';

export default function AdminHalamanDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  return <HalamanEditor initialSlug={params.slug} />;
}
