from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from .models import ContactMessage


class ContactMessageAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="user@example.com",
            password="Password123!",
            first_name="Arjun",
            last_name="Nair",
            role=User.Role.REGISTERED_USER,
        )
        self.other_user = User.objects.create_user(
            email="other@example.com",
            password="Password123!",
            first_name="Meera",
            last_name="Menon",
            role=User.Role.REGISTERED_USER,
        )
        self.admin = User.objects.create_user(
            email="admin@example.com",
            password="Password123!",
            first_name="Admin",
            last_name="User",
            role=User.Role.ADMIN,
        )
        self.url = reverse("contact-list-create")

    def test_requires_authentication(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_contact_message_and_list_own(self):
        self.client.force_authenticate(user=self.user)

        payload = {
            "category": "Registration",
            "subject": "Team slot issue",
            "message": "Unable to see my team registration confirmation.",
            "phone": "9876543210",
        }
        create_res = self.client.post(self.url, payload, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(create_res.data["success"])
        self.assertEqual(create_res.data["data"]["email"], "user@example.com")
        self.assertEqual(create_res.data["data"]["name"], "Arjun Nair")

        ContactMessage.objects.create(
            user=self.other_user,
            name="Meera Menon",
            email="other@example.com",
            subject="Other user inquiry",
            message="Some question from another user.",
        )

        list_res = self.client.get(self.url)
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(list_res.data["count"], 1)
        self.assertEqual(list_res.data["data"][0]["subject"], "Team slot issue")

    def test_validation_rejects_short_message(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(
            self.url,
            {"subject": "Help", "message": "Short"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data["success"])

    def test_admin_can_list_reply_and_delete(self):
        msg = ContactMessage.objects.create(
            user=self.user,
            name="Arjun Nair",
            email="user@example.com",
            category="Registration",
            subject="Need help with slot",
            message="Please check my game registration status.",
        )

        self.client.force_authenticate(user=self.admin)

        list_res = self.client.get(self.url)
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(list_res.data["count"], 1)

        detail_url = reverse("contact-detail", kwargs={"pk": msg.pk})
        patch_res = self.client.patch(
            detail_url,
            {"status": "Resolved", "admin_reply": "Slot confirmed!"},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["data"]["status"], "Resolved")
        self.assertEqual(patch_res.data["data"]["admin_reply"], "Slot confirmed!")

        del_res = self.client.delete(detail_url)
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertFalse(ContactMessage.objects.filter(pk=msg.pk).exists())
