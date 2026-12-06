# Administration and migration

[Install, back up, restore and relocate the app](../INSTALL-cPanel.en.html)

Check the service in [Installation check](../health.html?lang=en). Leaderboard publication stays opt-in. Before copying private state, enable maintenance, allow active requests to finish and copy the complete private directory. Protect every backup. Verify leaderboard reads, exports and session resume after restoration.

Set `repositoryPublished: true` in `deployment.json` and rebuild pages to show the official GitHub link after the repository exists. For a private test copy use `python3 tools/build_pages.py --base-url https://example.org/test/ --noindex`.
