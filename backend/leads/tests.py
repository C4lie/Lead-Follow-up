from datetime import timedelta
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Lead


class LeadApiTests(APITestCase):
    def test_create_lead_requires_name_and_contact(self):
        url = reverse("lead-list-create")

        res_blank_name = self.client.post(url, {"name": "   ", "email": "a@example.com"}, format="json")
        self.assertEqual(res_blank_name.status_code, status.HTTP_400_BAD_REQUEST)

        res_no_contact = self.client.post(url, {"name": "Alice"}, format="json")
        self.assertEqual(res_no_contact.status_code, status.HTTP_400_BAD_REQUEST)

        res_ok = self.client.post(
            url,
            {"name": "  Alice  ", "phone": "0123456789"},
            format="json",
        )
        self.assertEqual(res_ok.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res_ok.data["name"], "Alice")
        self.assertEqual(res_ok.data["phone"], "0123456789")
        self.assertEqual(res_ok.data["status"], Lead.Status.NEW)

    def test_filter_by_search_and_status(self):
        Lead.objects.create(name="Alice Smith", email="alice@example.com", status=Lead.Status.NEW)
        Lead.objects.create(name="Bob Jones", phone="5551234", status=Lead.Status.CONTACTED)
        Lead.objects.create(name="Alice Brown", phone="5559999", status=Lead.Status.WON)

        url = reverse("lead-list-create")
        res = self.client.get(url, {"search": "alice", "status": "New"})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]["name"], "Alice Smith")

        res_all = self.client.get(url, {"status": "All"})
        self.assertEqual(len(res_all.data), 3)

    def test_update_lead_put_patch_and_404(self):
        lead = Lead.objects.create(
            name="Initial Name",
            email="init@example.com",
            phone="0987654321",
            status=Lead.Status.NEW,
            follow_up_date=timezone.localdate(),
        )
        detail_url = reverse("lead-detail", args=[lead.id])

        res_put = self.client.put(
            detail_url,
            {
                "name": "Updated Name",
                "email": None,
                "phone": "0987654321",
                "status": Lead.Status.CONTACTED,
                "follow_up_date": None,
            },
            format="json",
        )
        self.assertEqual(res_put.status_code, status.HTTP_200_OK)
        self.assertEqual(res_put.data["name"], "Updated Name")
        self.assertIsNone(res_put.data["email"])
        self.assertIsNone(res_put.data["follow_up_date"])
        self.assertEqual(Lead.objects.count(), 1)

        res_patch = self.client.patch(
            detail_url,
            {"status": Lead.Status.WON},
            format="json",
        )
        self.assertEqual(res_patch.status_code, status.HTTP_200_OK)
        self.assertEqual(res_patch.data["status"], Lead.Status.WON)

        res_invalid_status = self.client.patch(
            detail_url,
            {"status": "InvalidStatus"},
            format="json",
        )
        self.assertEqual(res_invalid_status.status_code, status.HTTP_400_BAD_REQUEST)

        res_not_found = self.client.get(reverse("lead-detail", args=[99999]))
        self.assertEqual(res_not_found.status_code, status.HTTP_404_NOT_FOUND)

    def test_stats_overdue_logic(self):
        today = timezone.localdate()
        yesterday = today - timedelta(days=1)
        tomorrow = today + timedelta(days=1)

        Lead.objects.create(name="Overdue New", email="1@x.com", status=Lead.Status.NEW, follow_up_date=yesterday)
        Lead.objects.create(name="Overdue Contacted", email="2@x.com", status=Lead.Status.CONTACTED, follow_up_date=yesterday)
        Lead.objects.create(name="Due Today", email="3@x.com", status=Lead.Status.NEW, follow_up_date=today)
        Lead.objects.create(name="Future", email="4@x.com", status=Lead.Status.NEW, follow_up_date=tomorrow)
        Lead.objects.create(name="Won Past", email="5@x.com", status=Lead.Status.WON, follow_up_date=yesterday)
        Lead.objects.create(name="Lost Past", email="6@x.com", status=Lead.Status.LOST, follow_up_date=yesterday)

        res = self.client.get(reverse("lead-stats"))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["total"], 6)
        self.assertEqual(res.data["new"], 3)
        self.assertEqual(res.data["contacted"], 1)
        self.assertEqual(res.data["won"], 1)
        self.assertEqual(res.data["lost"], 1)
        self.assertEqual(res.data["overdue"], 2)

    def test_hard_delete_single_and_bulk(self):
        lead_a = Lead.objects.create(name="Delete Me", email="del1@example.com")
        lead_b = Lead.objects.create(name="Keep Me", email="keep@example.com")
        lead_c = Lead.objects.create(name="Bulk One", phone="0123456789")
        lead_d = Lead.objects.create(name="Bulk Two", phone="0987654321")

        delete_url = reverse("lead-detail", args=[lead_a.id])
        res_delete = self.client.delete(delete_url)
        self.assertEqual(res_delete.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Lead.objects.filter(pk=lead_a.id).exists())

        res_missing = self.client.delete(delete_url)
        self.assertEqual(res_missing.status_code, status.HTTP_404_NOT_FOUND)

        bulk_url = reverse("lead-bulk-delete")
        res_bad = self.client.post(bulk_url, {"ids": []}, format="json")
        self.assertEqual(res_bad.status_code, status.HTTP_400_BAD_REQUEST)

        res_bulk = self.client.post(
            bulk_url,
            {"ids": [lead_c.id, lead_d.id]},
            format="json",
        )
        self.assertEqual(res_bulk.status_code, status.HTTP_200_OK)
        self.assertEqual(res_bulk.data["deleted"], 2)
        self.assertEqual(Lead.objects.count(), 1)
        self.assertTrue(Lead.objects.filter(pk=lead_b.id).exists())
