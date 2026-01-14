import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline"; className: string }
> = {
  // Material Status
  AVAILABLE: {
    label: "Verfügbar",
    variant: "default",
    className: "bg-green-100 text-green-800 hover:bg-green-100",
  },
  UNAVAILABLE: {
    label: "Nicht verfügbar",
    variant: "secondary",
    className: "bg-red-100 text-red-800 hover:bg-red-100",
  },
  MAINTENANCE: {
    label: "Wartung",
    variant: "secondary",
    className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
  },
  // Booking Status
  REQUESTED: {
    label: "Angefragt",
    variant: "secondary",
    className: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  },
  APPROVED: {
    label: "Genehmigt",
    variant: "default",
    className: "bg-green-100 text-green-800 hover:bg-green-100",
  },
  REJECTED: {
    label: "Abgelehnt",
    variant: "destructive",
    className: "bg-red-100 text-red-800 hover:bg-red-100",
  },
  CANCELLED: {
    label: "Storniert",
    variant: "outline",
    className: "bg-gray-100 text-gray-800 hover:bg-gray-100",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    variant: "outline" as const,
    className: "",
  };

  return (
    <Badge
      variant={config.variant}
      className={cn(config.className, "font-medium", className)}
    >
      {config.label}
    </Badge>
  );
}
