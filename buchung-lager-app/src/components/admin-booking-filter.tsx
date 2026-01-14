"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCallback } from "react";

export function AdminBookingFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value && value !== "ALL") {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      return params.toString();
    },
    [searchParams]
  );

  const handleStatusChange = (value: string) => {
    const queryString = createQueryString("status", value);
    router.push(`/dashboard/admin/bookings${queryString ? `?${queryString}` : ""}`);
  };

  const handleCategoryChange = (value: string) => {
    const queryString = createQueryString("category", value);
    router.push(`/dashboard/admin/bookings${queryString ? `?${queryString}` : ""}`);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <Select
        defaultValue={searchParams.get("status") || "ALL"}
        onValueChange={handleStatusChange}
      >
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="Status filtern" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Alle Status</SelectItem>
          <SelectItem value="REQUESTED">Angefragt</SelectItem>
          <SelectItem value="APPROVED">Genehmigt</SelectItem>
          <SelectItem value="REJECTED">Abgelehnt</SelectItem>
          <SelectItem value="CANCELLED">Storniert</SelectItem>
        </SelectContent>
      </Select>

      <Select
        defaultValue={searchParams.get("category") || "ALL"}
        onValueChange={handleCategoryChange}
      >
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="Kategorie filtern" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Alle Kategorien</SelectItem>
          <SelectItem value="ROBOTIK">Robotik</SelectItem>
          <SelectItem value="SOLAR">Solar</SelectItem>
          <SelectItem value="INDUSTRIE_4_0">Industrie 4.0</SelectItem>
          <SelectItem value="SMART_HOME">Smart Home</SelectItem>
          <SelectItem value="VR">Virtual Reality</SelectItem>
          <SelectItem value="SONSTIGE">Sonstige</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
