"use client";

import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { MapPin, CalendarPlus, Package } from "lucide-react";

interface Material {
  id: string;
  name: string;
  description: string | null;
  category: string;
  status: string;
  location: string | null;
  quantity: number;
  availableQuantity: number;
}

interface MaterialCardProps {
  material: Material;
}

const categoryLabels: Record<string, string> = {
  ROBOTIK: "Robotik",
  SOLAR: "Solar",
  INDUSTRIE_4_0: "Industrie 4.0",
  SMART_HOME: "Smart Home",
  VR: "Virtual Reality",
  SONSTIGE: "Sonstige",
};

export function MaterialCard({ material }: MaterialCardProps) {
  const isAvailable = material.status === "AVAILABLE" && material.availableQuantity > 0;

  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-base line-clamp-2">{material.name}</h3>
          <StatusBadge status={material.status} />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-xs">
            {categoryLabels[material.category] || material.category}
          </Badge>
          <Badge
            variant={material.availableQuantity > 0 ? "secondary" : "destructive"}
            className="text-xs"
          >
            <Package className="h-3 w-3 mr-1" />
            {material.availableQuantity} von {material.quantity} verfügbar
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-2">
        {material.description && (
          <p className="text-sm text-gray-600 line-clamp-2">
            {material.description}
          </p>
        )}
        {material.location && (
          <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
            <MapPin className="h-3 w-3" />
            {material.location}
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-2">
        <Link href={`/dashboard/materials/${material.id}/book`} className="w-full">
          <Button
            className="w-full"
            size="sm"
            disabled={!isAvailable}
          >
            <CalendarPlus className="h-4 w-4 mr-2" />
            {isAvailable ? "Buchen" : "Nicht verfügbar"}
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
