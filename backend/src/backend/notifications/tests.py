from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from .models import Notification, RecipientType


class CustomerNotificationsAPITests(APITestCase):

    def setUp(self):
        self.admin = User.objects.create_user(
            email="admin@example.com",
            password="Password123!",
            first_name="Admin",
            last_name="User",
            role=User.Role.ADMIN,
        )
        self.customer = User.objects.create_user(
            email="customer@example.com",
            password="Password123!",
            first_name="Ananya",
            last_name="Menon",
            role=User.Role.REGISTERED_USER,
        )
        self.n_all = Notification.objects.create(
            title="Onam Schedule Published",
            message="Check the updated Onam events schedule in your dashboard.",
            recipient=RecipientType.ALL,
            created_by=self.admin,
        )
        self.n_user = Notification.objects.create(
            title="Registration Reminder",
            message="Team registration closes tomorrow at 5 PM.",
            recipient=RecipientType.REGISTERED_USER,
            created_by=self.admin,
        )
        self.n_admin = Notification.objects.create(
            title="Admin Only Memo",
            message="Internal organizer review meeting at 4 PM.",
            recipient=RecipientType.ADMIN,
            created_by=self.admin,
        )

    def test_customer_sees_only_all_and_registered_user_notifications_with_read_status(self):
        self.client.force_authenticate(user=self.customer)

        count_res = self.client.get(reverse("notification-unread-count"))
        self.assertEqual(count_res.status_code, status.HTTP_200_OK)
        self.assertEqual(count_res.data["count"], 2)

        list_res = self.client.get(reverse("notification-list-create"))
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(list_res.data["count"], 2)
        self.assertTrue(all(item["is_read"] is False for item in list_res.data["data"]))

        read_res = self.client.post(
            reverse("notification-read", kwargs={"pk": self.n_all.pk})
        )
        self.assertEqual(read_res.status_code, status.HTTP_200_OK)

        count_after = self.client.get(reverse("notification-unread-count"))
        self.assertEqual(count_after.data["count"], 1)

        read_all_res = self.client.post(reverse("notification-read-all"))
        self.assertEqual(read_all_res.status_code, status.HTTP_200_OK)
        self.assertEqual(read_all_res.data["marked_count"], 1)

        count_final = self.client.get(reverse("notification-unread-count"))
        self.assertEqual(count_final.data["count"], 0)
