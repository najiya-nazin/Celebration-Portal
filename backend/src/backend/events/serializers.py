from rest_framework import serializers
from .models import Event, Registration


class EventSerializer(serializers.ModelSerializer):

    is_registered = serializers.SerializerMethodField()
    registered_count = serializers.SerializerMethodField()   # NEW

    class Meta:
        model = Event
        fields = "__all__"
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )

    def get_is_registered(self, obj):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            return False

        return Registration.objects.filter(
            user=request.user,
            event=obj
        ).exists()

    def get_registered_count(self, obj):   # NEW
        return obj.registrations.count()


class RegistrationSerializer(serializers.ModelSerializer):

    user_email = serializers.ReadOnlyField(source="user.email")
    event_title = serializers.ReadOnlyField(source="event.title")
    event_date = serializers.ReadOnlyField(source="event.event_date")
    start_time = serializers.ReadOnlyField(source="event.start_time")
    end_time = serializers.ReadOnlyField(source="event.end_time")
    venue = serializers.ReadOnlyField(source="event.venue")
    category = serializers.ReadOnlyField(source="event.category")
    event_status = serializers.ReadOnlyField(source="event.status")
    event_image = serializers.SerializerMethodField()

    class Meta:
        model = Registration
        fields = (
            "id",
            "user",
            "user_email",
            "event",
            "event_title",
            "event_date",
            "start_time",
            "end_time",
            "venue",
            "category",
            "event_status",
            "event_image",
            "registered_at",
            "attended",
            "remarks",
        )

        read_only_fields = (
            "id",
            "registered_at",
            "user_email",
            "event_title",
            "event_date",
            "start_time",
            "end_time",
            "venue",
            "category",
            "event_status",
            "event_image",
        )

    def get_event_image(self, obj):
        if not obj.event.image:
            return None
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.event.image.url)
        return obj.event.image.url