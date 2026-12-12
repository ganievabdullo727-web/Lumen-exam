import TicketForm from "@/components/TicketForm";

export default async function EditTicket({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TicketForm id={id} />;
}