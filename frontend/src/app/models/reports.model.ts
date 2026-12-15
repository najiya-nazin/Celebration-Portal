export interface SummaryReport {

  total_users: number;
  registered_users: number;
  admin_users: number;

  total_events: number;
  total_registrations: number;
  total_volunteers: number;
  total_sponsors: number;
  total_feedback: number;

  average_rating: number;
}


export interface UsersReport {

  total: number;
  registered: number;
  admins: number;

}


export interface EventsReport {

  total: number;
  upcoming: number;
  ongoing: number;
  completed: number;
  cancelled: number;

  categories: {
    [key: string]: number;
  };

}


export interface RegistrationsReport {

  total: number;
  attended: number;
  not_attended: number;

}


export interface VolunteersReport {

  total: number;
  pending: number;
  approved: number;
  rejected: number;

  roles: {
    [key: string]: number;
  };

}


export interface SponsorsReport {

  total: number;
  active: number;
  inactive: number;

  levels: {
    [key: string]: number;
  };

}


export interface FeedbackReport {

  total: number;
  average_rating: number;
  positive: number;
  needs_improvement: number;

  ratings: {
    [key: string]: number;
  };

}


export interface ReportsData {

  summary: SummaryReport;

  users: UsersReport;

  events: EventsReport;

  registrations: RegistrationsReport;

  volunteers: VolunteersReport;

  sponsors: SponsorsReport;

  feedback: FeedbackReport;

}


export interface ReportsResponse {

  success: boolean;
  message: string;
  data: ReportsData;

}
