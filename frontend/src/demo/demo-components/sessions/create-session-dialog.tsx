"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CreateSessionPayload = {
  title?: string;
  startsAt?: string; // ISO
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (payload: CreateSessionPayload) => void;
  error?: string;
  loading?: boolean;
};

function buildTimeSlots() {
  return Array.from({ length: 37 }, (_, i) => {
    const totalMinutes = i * 15;
    const hour = Math.floor(totalMinutes / 60) + 9;
    const minute = totalMinutes % 60;
    return `${hour.toString().padStart(2, "0")}:${minute
      .toString()
      .padStart(2, "0")}`;
  });
}

function combineDateAndTime(date: Date, time: string) {
  const [hh, mm] = time.split(":").map(Number);
  const d = new Date(date);
  d.setHours(hh, mm, 0, 0);
  return d;
}

export function CreateSessionDialog({ open, onOpenChange, onCreate }: Props) {
  const [title, setTitle] = React.useState("");
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = React.useState<string | null>(null);

  const timeSlots = React.useMemo(() => buildTimeSlots(), []);
  const canCreate = Boolean(date && selectedTime);

  React.useEffect(() => {
    if (!open) {
      setTitle("");
      setDate(undefined);
      setSelectedTime(null);
    }
  }, [open]);

  function handleCreate() {
    const payload: CreateSessionPayload = {};

    if (title.trim()) payload.title = title.trim();
    if (date && selectedTime) {
      payload.startsAt = combineDateAndTime(date, selectedTime).toISOString();
    }

    onCreate(payload);
    onOpenChange(false);
  }

  // Demo-only: disable a few dates like the template
  const bookedDates = React.useMemo(
    () => Array.from({ length: 3 }, (_, i) => new Date(2025, 5, 17 + i)),
    []
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-200 p-0">
        <div className="p-6 pb-0">
          <DialogHeader>
            <DialogTitle>Criar sessão</DialogTitle>
            <DialogDescription>
              Escolhe uma data e hora. Esta será a hora de início agendada.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 grid gap-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              placeholder="Sessão de mentoria"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
        </div>

        <div className="p-6 pt-4">
          <Card className="gap-0 p-0">
            <CardContent className="relative p-0 md:pr-48">
              <div className="p-6">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  defaultMonth={date}
                  disabled={bookedDates}
                  showOutsideDays={false}
                  modifiers={{ booked: bookedDates }}
                  modifiersClassNames={{
                    booked: "[&>button]:line-through opacity-100",
                  }}
                  className="bg-transparent p-0 [--cell-size:--spacing(10)] md:[--cell-size:--spacing(12)]"
                  formatters={{
                    formatWeekdayName: (d) =>
                      d.toLocaleString("en-US", { weekday: "short" }),
                  }}
                />
              </div>

              <div className="no-scrollbar inset-y-0 right-0 flex max-h-72 w-full scroll-pb-6 flex-col gap-4 overflow-y-auto border-t p-6 md:absolute md:max-h-none md:w-48 md:border-t-0 md:border-l">
                <div className="grid gap-2">
                  {timeSlots.map((time) => (
                    <Button
                      key={time}
                      type="button"
                      variant={selectedTime === time ? "default" : "outline"}
                      onClick={() => setSelectedTime(time)}
                      className="w-full shadow-none"
                    >
                      {time}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4 border-t px-6 !py-5 md:flex-row">
              <div className="text-sm">
                {date && selectedTime ? (
                  <>
                    Agendada para{" "}
                    <span className="font-medium">
                      {date.toLocaleDateString("en-US", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </span>{" "}
                    às <span className="font-medium">{selectedTime}</span>.
                  </>
                ) : (
                  <>Seleciona uma data e hora.</>
                )}
              </div>
              <div className="md:ml-auto gap-2">
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full md:w-auto"
                  >
                    Cancelar
                  </Button>
                </DialogClose>
                <Button
                  type="button"
                  disabled={!canCreate}
                  className="w-full md:w-auto md:ml-2"
                  variant="outline"
                  onClick={handleCreate}
                >
                  Criar
                </Button>
              </div>
            </CardFooter>
          </Card>
        </div>

        {/* <DialogFooter className="px-1 pb-1"></DialogFooter> */}
      </DialogContent>
    </Dialog>
  );
}
