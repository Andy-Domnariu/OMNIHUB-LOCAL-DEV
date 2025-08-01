#!/usr/bin/env bash
set -euo pipefail

# ── CONFIGURE THIS ────────────────────────────────────────────────────
TOKEN="eyJraWQiOiJEaXBCUmlXaVl3cS1rODNVcnQ1WEc3TG1wNWlfZVA1MU9ZY0dkbmF2UC1ZIiwiYWxnIjoiUlMyNTYifQ.eyJ2ZXIiOjEsImp0aSI6IkFULkZ6VFAyOURWZWJMZDFWS3BRZXlMenE3R2ZfTW03MGVIN1dWN0lWV19YT3Mub2FyM2h6M2pzN2RRUW9GV2M1ZDciLCJpc3MiOiJodHRwczovL2lkcC5jbG91ZGJlZHMuY29tL29hdXRoMi9hdXNkNWcydTY5QmxKNFdBYzVkNiIsImF1ZCI6Imh0dHBzOi8vaG90ZWxzLmNsb3VkYmVkcy5jb20vYXBpIiwic3ViIjoiamF2aWVyLmZyYW5jb0BvbW5pdGVjc3lzdGVtcy5jb20iLCJpYXQiOjE3NTE0NjEzMTQsImV4cCI6MTc1MTQ2NDkxNCwiY2lkIjoib21uaXRlY19KM2tUN2JtOUJkTENRc255dTY4U0lNT0EiLCJ1aWQiOiIwMHVnb3FuMDB1TlhMOXNVYjVkNyIsInNjcCI6WyJvZmZsaW5lX2FjY2VzcyIsInJlYWQ6aG90ZWwiLCJyZWFkOnJvb20iLCJyZWFkOnVzZXIiLCJyZWFkOmRhdGFJbnNpZ2h0c1Jlc2VydmF0aW9ucyIsInJlYWQ6cmVzZXJ2YXRpb24iXSwiYXV0aF90aW1lIjoxNzUxNDQzMzEyLCJhc3NvY2lhdGlvbklkcyI6W10sInByb3BlcnR5SWRzX3N0ciI6WyIzMTQ3ODkiXSwiY2xpZW50VHlwZSI6InBhcnRuZXIiLCJhc3NvY2lhdGlvbklkc19zdHIiOltdLCJtZmRVc2VySWRfc3RyIjoiNTI0MTMwIiwicHJvcGVydHlJZHMiOlszMTQ3ODldLCJyZXNvdXJjZXMiOlsicHJvcGVydHk6MzE0Nzg5Il0sImlzU3VwZXJBZG1pbiI6ZmFsc2UsIm1mZFVzZXJJZCI6NTI0MTMwLCJ0eXBlIjoicGFydG5lciJ9.E6uAbjNnctC4-DzviexED33iAj_cnG31WPnWPYDaOCB8ixCPAyWgBr0qk4SBpSo5VTp2QI4gn0ohQiRpVMUZXBbdAPAjWH4_xgAt-1h3y-DCuRgxa2hbqACO-Ic94pPhtISIDVl0jmKKGtpmCNhL89k509kAv_kWDTQ7g6HaJbmdpAhqU4yWPrj6ZlboishbAiHMl2wHsjYHUmm6dgbd-AFEl_6yLFYyETVK1nFxkxQBQ5dPEmVp5_qUxelylsVtQX9gCYOrf-kAMpccgMxgdUgENcYPolcTzDocA1W7zgU_2GKEl0fJXDTOCkjVW4vzZkBl-YOQaSbnK7lmn5W1BA"
# ─────────────────────────────────────────────────────────────────────

# 2) Get all subscription IDs
echo "Fetching all webhook subscriptions…"
IDS=$(curl -s \
  -H "Authorization: Bearer $TOKEN" \
  "https://api.cloudbeds.com/api/v1.3/getWebhooks" \
  | jq -r '.data[].id')

echo "Found subscriptions:"
echo "$IDS" | sed 's/^/  • /'


# 3) Delete each one
echo "Deleting each one…"
for id in $IDS; do
  printf "  Deleting %s… " "$id"
  curl -s -X DELETE \
    -H "Authorization: Bearer $TOKEN" \
    "https://api.cloudbeds.com/api/v1.3/deleteWebhook?subscriptionID=$id"
  echo "OK"
done

echo "Done."
