"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { useCallback, useState, useEffect } from "react";

interface Category {
  value: string;
  label: string;
}

interface MaterialFilterProps {
  categories: Category[];
  basePath?: string;
}

export function MaterialFilter({ categories, basePath = "/dashboard/materials" }: MaterialFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");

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

  useEffect(() => {
    const timer = setTimeout(() => {
      const queryString = createQueryString("search", search);
      router.push(`${basePath}${queryString ? `?${queryString}` : ""}`);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, createQueryString, router, basePath]);

  const handleCategoryChange = (value: string) => {
    const queryString = createQueryString("category", value);
    router.push(`${basePath}${queryString ? `?${queryString}` : ""}`);
  };

  const handleStatusChange = (value: string) => {
    const queryString = createQueryString("status", value);
    router.push(`${basePath}${queryString ? `?${queryString}` : ""}`);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Material suchen..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      <Select
        defaultValue={searchParams.get("category") || "ALL"}
        onValueChange={handleCategoryChange}
      >
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="Kategorie" />
        </SelectTrigger>
        <SelectContent>
          {categories.map((category) => (
            <SelectItem key={category.value} value={category.value}>
              {category.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        defaultValue={searchParams.get("status") || "ALL"}
        onValueChange={handleStatusChange}
      >
        <SelectTrigger className="w-full sm:w-40">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Alle Status</SelectItem>
          <SelectItem value="AVAILABLE">Verfügbar</SelectItem>
          <SelectItem value="UNAVAILABLE">Nicht verfügbar</SelectItem>
          <SelectItem value="MAINTENANCE">Wartung</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
