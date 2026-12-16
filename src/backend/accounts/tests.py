from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import User


class AuthFlowTests(APITestCase):
    def test_multiple_registrations_with_blank_phone_succeed_and_login_returns_customer_role(self):
        register_url = reverse("register")
        login_url = reverse("login")

        first = self.client.post(
            register_url,
            {
                "first_name": "Anu",
                "last_name": "Nair",
                "email": "anu@example.com",
                "phone_number": "",
                "password": "password123",
                "confirm_password": "password123",
            },
        )
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)

        second = self.client.post(
            register_url,
            {
                "first_name": "Meera",
                "last_name": "Menon",
                "email": "meera@example.com ",
                "phone_number": "   ",
                "password": "password123",
                "confirm_password": "password123",
            },
        )
        self.assertEqual(second.status_code, status.HTTP_201_CREATED)

        meera = User.objects.get(email="meera@example.com")
        self.assertIsNone(meera.phone_number)
        self.assertEqual(meera.role, "REGISTERED_USER")

        login_res = self.client.post(
            login_url,
            {
                "email": "Meera@example.com ",
                "password": "password123",
            },
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertEqual(login_res.data["user"]["role"], "REGISTERED_USER")
        self.assertIn("access", login_res.data)
