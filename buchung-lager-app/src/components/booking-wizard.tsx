"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, isWithinInterval, parseISO } from "date-fns";
import { de } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import {
  CalendarIcon,
  CheckCircle,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Package,
  Calendar as CalendarIconSolid,
  ClipboardCheck,
  FileText,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";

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

interface ExistingBooking {
  startDate: string;
  endDate: string;
  status: string;
  quantity: number;
}

interface BookingWizardProps {
  material: Material;
  existingBookings: ExistingBooking[];
}

const steps = [
  { id: 1, name: "Material", icon: Package },
  { id: 2, name: "Zeitraum", icon: CalendarIconSolid },
  { id: 3, name: "Verfügbarkeit", icon: ClipboardCheck },
  { id: 4, name: "Details", icon: FileText },
  { id: 5, name: "Absenden", icon: Send },
];

export function BookingWizard({ material, existingBookings }: BookingWizardProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [bookingQuantity, setBookingQuantity] = useState(1);
  const [purpose, setPurpose] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Calculate available quantity for the selected date range
  const getAvailableQuantityForPeriod = (): number => {
    if (!startDate || !endDate) return material.availableQuantity;

    // Sum quantities of overlapping bookings
    let bookedInPeriod = 0;
    for (const booking of existingBookings) {
      const bookingStart = parseISO(booking.startDate);
      const bookingEnd = parseISO(booking.endDate);

      // Check if dates overlap
      if (
        isWithinInterval(startDate, { start: bookingStart, end: bookingEnd }) ||
        isWithinInterval(endDate, { start: bookingStart, end: bookingEnd }) ||
        isWithinInterval(bookingStart, { start: startDate, end: endDate })
      ) {
        bookedInPeriod += booking.quantity;
      }
    }
    return Math.max(0, material.quantity - bookedInPeriod);
  };

  const availableInPeriod = getAvailableQuantityForPeriod();

  // Check availability
  const checkAvailability = (): "available" | "conflict" | "unknown" => {
    if (!startDate || !endDate) return "unknown";
    if (availableInPeriod < bookingQuantity) return "conflict";
    return "available";
  };

  const availability = checkAvailability();

  const handleSubmit = async () => {
    if (!startDate || !endDate || !purpose) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialId: material.id,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          quantity: bookingQuantity,
          purpose,
          notes,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Fehler beim Erstellen der Buchung");
      }

      router.push("/dashboard/bookings?success=true");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ein Fehler ist aufgetreten");
    } finally {
      setIsLoading(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return true;
      case 2:
        return startDate && endDate && startDate < endDate;
      case 3:
        return availability === "available";
      case 4:
        return purpose.trim().length > 0;
      default:
        return true;
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors",
                currentStep >= step.id
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "border-gray-300 text-gray-400"
              )}
            >
              <step.icon className="w-5 h-5" />
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "w-12 h-1 mx-2",
                  currentStep > step.id ? "bg-blue-600" : "bg-gray-200"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>
            Schritt {currentStep}: {steps[currentStep - 1].name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Step 1: Material Info & Quantity Selection */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-lg">{material.name}</h3>
                {material.description && (
                  <p className="text-gray-600 mt-1">{material.description}</p>
                )}
                <div className="flex gap-2 mt-3 flex-wrap">
                  <Badge variant="outline">{material.category.replace("_", " ")}</Badge>
                  {material.location && (
                    <Badge variant="secondary">{material.location}</Badge>
                  )}
                  <Badge variant="default">
                    {material.availableQuantity} von {material.quantity} verfügbar
                  </Badge>
                </div>
              </div>

              {/* Quantity Selection */}
              <div className="p-4 bg-blue-50 rounded-lg">
                <Label htmlFor="quantity" className="text-blue-800 font-medium">
                  Anzahl auswählen
                </Label>
                <div className="flex items-center gap-3 mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setBookingQuantity(Math.max(1, bookingQuantity - 1))}
                    disabled={bookingQuantity <= 1}
                  >
                    -
                  </Button>
                  <Input
                    id="quantity"
                    type="number"
                    min={1}
                    max={material.availableQuantity}
                    value={bookingQuantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setBookingQuantity(Math.min(material.availableQuantity, Math.max(1, val)));
                    }}
                    className="w-20 text-center"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setBookingQuantity(Math.min(material.availableQuantity, bookingQuantity + 1))}
                    disabled={bookingQuantity >= material.availableQuantity}
                  >
                    +
                  </Button>
                  <span className="text-sm text-blue-700">
                    von {material.availableQuantity} verfügbar
                  </span>
                </div>
              </div>

              <p className="text-sm text-gray-500">
                Wählen Sie die gewünschte Anzahl und klicken Sie auf
                &quot;Weiter&quot;, um den Zeitraum auszuwählen.
              </p>
            </div>
          )}

          {/* Step 2: Date Selection */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Startdatum</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !startDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate
                          ? format(startDate, "PPP", { locale: de })
                          : "Datum wählen"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>Enddatum</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !endDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate
                          ? format(endDate, "PPP", { locale: de })
                          : "Datum wählen"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        disabled={(date) =>
                          date < new Date() || (startDate ? date < startDate : false)
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              {startDate && endDate && startDate >= endDate && (
                <p className="text-sm text-red-500">
                  Das Enddatum muss nach dem Startdatum liegen.
                </p>
              )}
            </div>
          )}

          {/* Step 3: Availability Check */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div
                className={cn(
                  "p-6 rounded-lg text-center",
                  availability === "available"
                    ? "bg-green-50"
                    : availability === "conflict"
                    ? "bg-red-50"
                    : "bg-gray-50"
                )}
              >
                {availability === "available" ? (
                  <>
                    <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-lg text-green-800">
                      Verfügbar!
                    </h3>
                    <p className="text-green-600 mt-1">
                      {bookingQuantity} Stück verfügbar im gewählten Zeitraum.
                      <br />
                      (Insgesamt {availableInPeriod} von {material.quantity} verfügbar)
                    </p>
                  </>
                ) : availability === "conflict" ? (
                  <>
                    <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-lg text-red-800">
                      Nicht genug verfügbar!
                    </h3>
                    <p className="text-red-600 mt-1">
                      Sie möchten {bookingQuantity} Stück buchen, aber nur {availableInPeriod} sind im Zeitraum verfügbar.
                      <br />
                      Bitte reduzieren Sie die Menge oder wählen Sie einen anderen Zeitraum.
                    </p>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">
                      Bitte wählen Sie zuerst einen Zeitraum aus.
                    </p>
                  </>
                )}
              </div>

              {startDate && endDate && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Gewählter Zeitraum:</strong>
                    <br />
                    {format(startDate, "PPP", { locale: de })} bis{" "}
                    {format(endDate, "PPP", { locale: de })}
                  </p>
                  <p className="text-sm text-blue-800 mt-2">
                    <strong>Anzahl:</strong> {bookingQuantity} Stück
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Booking Details */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="purpose">Verwendungszweck *</Label>
                <Input
                  id="purpose"
                  placeholder="z.B. Workshop für Schulklasse"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Anmerkungen (optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Weitere Informationen zur Buchung..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}

          {/* Step 5: Confirmation */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg space-y-3">
                <div>
                  <p className="text-sm text-gray-500">Material</p>
                  <p className="font-medium">{material.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Anzahl</p>
                  <p className="font-medium">{bookingQuantity} Stück</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Zeitraum</p>
                  <p className="font-medium">
                    {startDate && format(startDate, "PPP", { locale: de })} -{" "}
                    {endDate && format(endDate, "PPP", { locale: de })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Verwendungszweck</p>
                  <p className="font-medium">{purpose}</p>
                </div>
                {notes && (
                  <div>
                    <p className="text-sm text-gray-500">Anmerkungen</p>
                    <p className="font-medium">{notes}</p>
                  </div>
                )}
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  Nach dem Absenden wird Ihre Buchungsanfrage von einem
                  Administrator geprüft. Sie erhalten eine Benachrichtigung,
                  sobald die Buchung genehmigt oder abgelehnt wurde.
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-50 rounded-lg">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() =>
            currentStep === 1
              ? router.back()
              : setCurrentStep((prev) => prev - 1)
          }
          disabled={isLoading}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {currentStep === 1 ? "Abbrechen" : "Zurück"}
        </Button>

        {currentStep < 5 ? (
          <Button
            onClick={() => setCurrentStep((prev) => prev + 1)}
            disabled={!canProceed()}
          >
            Weiter
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Wird gesendet...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Buchung absenden
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
