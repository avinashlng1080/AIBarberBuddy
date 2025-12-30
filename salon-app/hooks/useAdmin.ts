import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";

export function useAdminDashboard() {
  const todayAppointments = useQuery(api.appointments.queries.getTodaysAppointments, {});
  const stats = useQuery(api.appointments.queries.getStats, {});
  const clients = useQuery(api.users.queries.getAllClients);

  return {
    todayAppointments,
    stats,
    clients,
    isLoading: todayAppointments === undefined || stats === undefined,
  };
}

export function useAdminAppointments(
  startDate?: number,
  endDate?: number,
  stylistId?: Id<"stylists">
) {
  const appointments = useQuery(
    api.appointments.queries.getByDateRange,
    startDate && endDate
      ? { startDate, endDate, stylistId }
      : "skip"
  );

  const updateStatus = useMutation(api.appointments.mutations.updateStatus);
  const markOnTime = useMutation(api.appointments.mutations.markOnTime);

  return {
    appointments,
    isLoading: appointments === undefined,
    updateStatus: async (
      appointmentId: Id<"appointments">,
      status: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled" | "no_show",
      notes?: string
    ) => {
      await updateStatus({ appointmentId, status, stylistNotes: notes });
    },
    markOnTime: async (appointmentId: Id<"appointments">, wasOnTime: boolean) => {
      await markOnTime({ appointmentId, wasOnTime });
    },
  };
}

export function useAdminStaff() {
  const stylists = useQuery(api.stylists.queries.getAll);
  const createStylist = useMutation(api.stylists.mutations.create);
  const updateStylist = useMutation(api.stylists.mutations.update);
  const toggleActive = useMutation(api.stylists.mutations.toggleActive);

  return {
    stylists,
    isLoading: stylists === undefined,
    createStylist,
    updateStylist,
    toggleActive: async (stylistId: Id<"stylists">) => {
      await toggleActive({ stylistId });
    },
  };
}

export function useAdminServices() {
  const services = useQuery(api.services.queries.getAll);
  const createService = useMutation(api.services.mutations.create);
  const updateService = useMutation(api.services.mutations.update);
  const toggleActive = useMutation(api.services.mutations.toggleActive);

  return {
    services,
    isLoading: services === undefined,
    createService,
    updateService,
    toggleActive: async (serviceId: Id<"services">) => {
      await toggleActive({ serviceId });
    },
  };
}

export function useAdminClients() {
  const clients = useQuery(api.users.queries.getAllClients);
  const searchClients = useMutation(api.users.queries.searchClients as any);

  return {
    clients,
    isLoading: clients === undefined,
    search: async (query: string) => {
      // Use the query
      return clients?.filter(
        (c) =>
          c.firstName.toLowerCase().includes(query.toLowerCase()) ||
          c.lastName.toLowerCase().includes(query.toLowerCase()) ||
          c.email.toLowerCase().includes(query.toLowerCase())
      );
    },
  };
}

export function useAdminReports(startDate: number, endDate: number) {
  const revenueStats = useQuery(api.payments.queries.getRevenueStats, {
    startDate,
    endDate,
  });

  const appointmentStats = useQuery(api.appointments.queries.getStats, {
    startDate,
    endDate,
  });

  return {
    revenueStats,
    appointmentStats,
    isLoading: revenueStats === undefined || appointmentStats === undefined,
  };
}
