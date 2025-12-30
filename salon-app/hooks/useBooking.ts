import { useState, useCallback } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import { useAuth } from "./useAuth";
import type { Id } from "../convex/_generated/dataModel";
import type { BookingState } from "../types";

export function useBooking() {
  const { convexUser } = useAuth();
  const [bookingState, setBookingState] = useState<BookingState>({});

  const bookAppointment = useAction(api.appointments.actions.bookAppointment);

  const setService = useCallback((serviceId: Id<"services">) => {
    setBookingState((prev) => ({
      ...prev,
      serviceId,
      stylistId: undefined,
      selectedDate: undefined,
      selectedTime: undefined,
    }));
  }, []);

  const setStylist = useCallback((stylistId: Id<"stylists">) => {
    setBookingState((prev) => ({
      ...prev,
      stylistId,
      selectedDate: undefined,
      selectedTime: undefined,
    }));
  }, []);

  const setDateTime = useCallback((date: string, time: string) => {
    setBookingState((prev) => ({
      ...prev,
      selectedDate: date,
      selectedTime: time,
    }));
  }, []);

  const setNotes = useCallback((notes: string) => {
    setBookingState((prev) => ({
      ...prev,
      notes,
    }));
  }, []);

  const setReward = useCallback((rewardId: Id<"userRewards"> | undefined) => {
    setBookingState((prev) => ({
      ...prev,
      rewardId,
    }));
  }, []);

  const resetBooking = useCallback(() => {
    setBookingState({});
  }, []);

  const confirmBooking = async () => {
    if (!convexUser) throw new Error("User not found");
    if (!bookingState.serviceId) throw new Error("Service not selected");
    if (!bookingState.stylistId) throw new Error("Stylist not selected");
    if (!bookingState.selectedDate) throw new Error("Date not selected");
    if (!bookingState.selectedTime) throw new Error("Time not selected");

    const [year, month, day] = bookingState.selectedDate.split("-").map(Number);
    const [hour, minute] = bookingState.selectedTime.split(":").map(Number);
    const startTime = new Date(year, month - 1, day, hour, minute).getTime();

    const result = await bookAppointment({
      userId: convexUser._id,
      stylistId: bookingState.stylistId,
      serviceId: bookingState.serviceId,
      startTime,
      clientNotes: bookingState.notes,
      userRewardId: bookingState.rewardId,
    });

    resetBooking();
    return result;
  };

  return {
    bookingState,
    setService,
    setStylist,
    setDateTime,
    setNotes,
    setReward,
    resetBooking,
    confirmBooking,
    isComplete:
      !!bookingState.serviceId &&
      !!bookingState.stylistId &&
      !!bookingState.selectedDate &&
      !!bookingState.selectedTime,
  };
}

export function useServices() {
  const services = useQuery(api.services.queries.getAll);
  const categories = useQuery(api.services.queries.getCategories);

  return {
    services,
    categories,
    isLoading: services === undefined,
  };
}

export function useServiceById(serviceId: Id<"services"> | undefined) {
  return useQuery(
    api.services.queries.getById,
    serviceId ? { serviceId } : "skip"
  );
}

export function useStylists() {
  const stylists = useQuery(api.stylists.queries.getAll);
  const featured = useQuery(api.stylists.queries.getFeatured, { limit: 5 });

  return {
    stylists,
    featured,
    isLoading: stylists === undefined,
  };
}

export function useStylistById(stylistId: Id<"stylists"> | undefined) {
  return useQuery(
    api.stylists.queries.getById,
    stylistId ? { stylistId } : "skip"
  );
}

export function useStylistAvailability(
  stylistId: Id<"stylists"> | undefined,
  date: string | undefined,
  serviceDuration: number = 30
) {
  return useQuery(
    api.stylists.queries.getAvailability,
    stylistId && date ? { stylistId, date, serviceDuration } : "skip"
  );
}

export function useStylistsForService(serviceId: Id<"services"> | undefined) {
  return useQuery(
    api.services.queries.getStylistsForService,
    serviceId ? { serviceId } : "skip"
  );
}

export function useAppointments() {
  const { convexUser } = useAuth();

  const upcoming = useQuery(
    api.appointments.queries.getUpcoming,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  const all = useQuery(
    api.appointments.queries.getByUser,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  const cancelAppointment = useMutation(api.appointments.mutations.cancel);
  const rescheduleAppointment = useMutation(api.appointments.mutations.reschedule);

  return {
    upcoming,
    all,
    isLoading: upcoming === undefined,
    cancel: async (appointmentId: Id<"appointments">, reason?: string) => {
      await cancelAppointment({ appointmentId, reason });
    },
    reschedule: async (
      appointmentId: Id<"appointments">,
      newStartTime: number,
      newEndTime: number
    ) => {
      await rescheduleAppointment({ appointmentId, newStartTime, newEndTime });
    },
  };
}

export function useAppointmentById(appointmentId: Id<"appointments"> | undefined) {
  return useQuery(
    api.appointments.queries.getById,
    appointmentId ? { appointmentId } : "skip"
  );
}
