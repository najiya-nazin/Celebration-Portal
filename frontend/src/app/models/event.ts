export interface Event {

    id?: number;

    title: string;

    category: string;

    description: string;

    image?: string | null;

    venue: string;

    event_date: string;

    start_time: string;

    end_time: string;

    max_participants: number;

    registration_deadline: string;

    status: string;

    created_at?: string;

    updated_at?: string;

    is_registered?: boolean;

    registered_count?: number;

}
