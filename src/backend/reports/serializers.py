from rest_framework import serializers


class SummaryReportSerializer(serializers.Serializer):
    total_users = serializers.IntegerField()
    registered_users = serializers.IntegerField()
    admin_users = serializers.IntegerField()

    total_events = serializers.IntegerField()
    total_registrations = serializers.IntegerField()
    total_volunteers = serializers.IntegerField()
    total_sponsors = serializers.IntegerField()
    total_feedback = serializers.IntegerField()

    average_rating = serializers.FloatField()


class UsersReportSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    registered = serializers.IntegerField()
    admins = serializers.IntegerField()


class EventsReportSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    upcoming = serializers.IntegerField()
    ongoing = serializers.IntegerField()
    completed = serializers.IntegerField()
    cancelled = serializers.IntegerField()

    categories = serializers.DictField()


class RegistrationsReportSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    attended = serializers.IntegerField()
    not_attended = serializers.IntegerField()


class VolunteersReportSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    pending = serializers.IntegerField()
    approved = serializers.IntegerField()
    rejected = serializers.IntegerField()

    roles = serializers.DictField()


class SponsorsReportSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    active = serializers.IntegerField()
    inactive = serializers.IntegerField()

    levels = serializers.DictField()


class FeedbackReportSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    average_rating = serializers.FloatField()
    positive = serializers.IntegerField()
    needs_improvement = serializers.IntegerField()

    ratings = serializers.DictField()


class ReportsSerializer(serializers.Serializer):

    summary = SummaryReportSerializer()

    users = UsersReportSerializer()

    events = EventsReportSerializer()

    registrations = RegistrationsReportSerializer()

    volunteers = VolunteersReportSerializer()

    sponsors = SponsorsReportSerializer()

    feedback = FeedbackReportSerializer()
