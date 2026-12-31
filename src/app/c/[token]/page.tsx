import { ClientApprovalFlow } from "@/components/client-approval-flow";

interface ClientPageProps {
  params: Promise<{ token: string }>;
}

export default async function ClientPage({ params }: ClientPageProps) {
  const { token } = await params;
  return <ClientApprovalFlow token={token} />;
}
