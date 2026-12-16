from django.urls import path
from .views import (
    EventListCreateAPIView,
    EventDetailAPIView,
    RegisterEventAPIView, MyRegistrationsAPIView, CalendarAPIView, MonthlyCalendarAPIView, WeeklyCalendarAPIView,
    UpcomingEventsAPIView,
)

urlpatterns = [

    path(
        "",
        EventListCreateAPIView.as_view(),
        name="event-list-create"
    ),

    path(
        "<int:pk>/",
        EventDetailAPIView.as_view(),
        name="event-detail"
    ),

    path(
        "<int:event_id>/register/",
        RegisterEventAPIView.as_view(),
        name="event-register"
    ),

    path("my-registrations/", MyRegistrationsAPIView.as_view(), name="my-registrations"),

    path("calendar/", CalendarAPIView.as_view(), name="calendar-events"),

    path("calendar/month/", MonthlyCalendarAPIView.as_view(), name="calendar-month"),

    path("calendar/week/", WeeklyCalendarAPIView.as_view(), name="calendar-week"),

    path("calendar/upcoming/", UpcomingEventsAPIView.as_view(), name="calendar-upcoming"),

]
