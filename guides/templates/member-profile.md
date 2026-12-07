---
# TEAM MEMBER PROFILE TEMPLATE
# 1. Copy this file to content/organization/firstname-lastname.md (lowercase, hyphens, no spaces).
# 2. Optional: add a portrait to public/images/team/firstname-lastname.jpg
#    (roughly square, face centred; it is cropped to a circle), then run `npm run optimize:images`:
#    it resizes the photo to 600 px, saves it as .webp and updates `image` below.
# 3. Fill in the fields below and delete these instruction comments.
#
# `name` and `order` are required. Leave a field you don't know yet as "" (it is then
# hidden on the website) and put a `# TODO: ...` comment after it, so the next
# editor can find it with a search for "TODO". Known placeholders:
#   title: "Board Member"   -> role not decided or not known yet
#   image: ""               -> no photo yet: the member's initials are shown instead
#   body "Bio coming soon." -> no bio yet
# Always use quotes around text values.

# Required. Full name as it should appear on the website.
name: "Firstname Lastname"
# Role on the board, e.g. "President", "Secretary", "Treasurer", "Outreach Officer".
title: "Board Member" # TODO: board role
# University or institute, e.g. "KU Leuven".
affiliation: "" # TODO: university or institute
# Academic position, e.g. "PhD student", "Master student", "Postdoc".
position: "" # TODO: academic position
# City the member is based in, e.g. "Leuven".
city: "" # TODO: city
# Path to the portrait, "/images/team/firstname-lastname.jpg", or only the file
# name "firstname-lastname.jpg" (it is then looked up in /images/team/).
# Mind capital letters: paths are case-sensitive on the live site.
image: "" # TODO: add a photo to public/images/team/ (initials are shown until then)
# Full profile URLs starting with https://. Anything else is ignored.
linkedin: "" # TODO: LinkedIn profile URL
orcid: "" # TODO (optional): ORCID iD URL
researchgate: "" # TODO (optional): ResearchGate profile URL
# Required. Position in the team list: the member's row in the board's team
# registry. The members are numbered 1, 2, 3, ... without gaps, each number
# used once (1 is the President). A new member gets the next number, e.g. 10
# when there are 9 members. A profile without `order` is not shown.
order: 10
---

<!--
  SHORT BIO in Markdown (shown on the team card), 1–4 short paragraphs:
  your role in RSG-Belgium, your position and institution, and your research interests.
  Write "Bio coming soon." if there is no bio yet.
  Delete this comment before publishing.
-->

Firstname is the ROLE of RSG-Belgium. They are a PhD student at UNIVERSITY, working on RESEARCH TOPIC.
