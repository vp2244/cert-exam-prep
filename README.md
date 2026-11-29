# LFCS · CKA · CKS — Mastery & Exam Prep Console

A lightweight, 100% client-side study and exam-preparation console for the **Linux Foundation Certified System Administrator (LFCS)**, **Certified Kubernetes Administrator (CKA — 2025/2026 syllabus)**, and **Certified Kubernetes Security Specialist (CKS — 2025/2026 syllabus)** certifications.

No build step or backend required — opens directly via `index.html` or deploys straight to GitHub Pages.

## What's Inside

- **10-Week Study Roadmap (70 Tasks)**:
  - **Weeks 1–2 (LFCS)**: Storage & LVM online resizing, Swap/NFS, Users/ACLs/Sudoers, `systemd` custom units & drop-ins, `sysctl`, SELinux/AppArmor, Firewalls/NAT, DNS/Chrony, OpenSSL, and Git.
  - **Weeks 3–6 (CKA)**: Core workloads, Scheduling, HPA v2 & Metrics Server, Services/CoreDNS, **Gateway API**, **Helm & Kustomize**, **CRDs & Operators**, NetworkPolicies, StorageClasses, `etcd` backup/restore, and `kubeadm` cluster upgrades.
  - **Weeks 7–9 (CKS)**: RBAC & ServiceAccount hardening, Pod Security Standards/Admission (`restricted`), AppArmor & Seccomp, `kube-bench` CIS Benchmarks, `etcd` encryption at rest, Cilium eBPF encryption & Istio `STRICT` mTLS, gVisor `RuntimeClass`, Trivy CVE & **SBOM (SPDX/CycloneDX)** scanning, `ImagePolicyWebhook` (fail-closed), **Falco** runtime rules, and Kubernetes API Audit Logging.
  - **Week 10**: Weak-topic repair, modern CKA/CKS speed sprints, Killer.sh simulation review, and full-stack capstone.
  - Every task includes expandable **Key Commands**, **Under-the-Hood Context**, and a **Verification Check**.
- **Official Exam Blueprints & Terminal Speed Toolkit**:
  - Exact domain weights, durations, passing scores, prerequisites, exam-day tactics, and allowed exam documentation links for LFCS, CKA, and CKS.
  - Copyable shell bootstrap aliases (`k`, `$do`, `$now`, `~/.vimrc`), imperative `kubectl` generators, JSONPath cheatsheets, and CKS forensics one-liners.
- **29 Deep-Dive Playbooks & Copyable YAML Guides**:
  - Searchable, cert-filterable playbooks with one-click copyable snippets, internal "Under the Hood" explanations, common exam traps, and official documentation links.
- **18 Hands-On Performance-Based Drills (6 LFCS · 6 CKA · 6 CKS)**:
  - Realistic live-terminal scenarios with exam weight, time target, toggleable hints, full solutions, verification commands, and completion tracking.
- **79-Question Timed Knowledge Test (25 LFCS · 29 CKA · 25 CKS)**:
  - Filterable by certification (`All`, `LFCS`, `CKA`, `CKS`), quiz length (`10`, `20`, or full pool), or **Weak Topics** mode, with visual option feedback, detailed explanations, and one-click logging of misses.
- **Weak/Strong Topics Radar & Spaced-Repetition Mistake Log**:
  - Tracks missed and mastered domains automatically, plus a cert-tagged mistake log with review stage progression (`Day 1 → Day 3 → Day 7 → Day 14 → Day 28 → Mastered`).

## Project Structure

- `index.html` — Tabbed console UI (Alpine.js)
- `style.css` — Responsive styling and dark terminal code blocks
- `app.js` — Progress tracking, filtering, quiz engine, clipboard copy, and persistence
- `data/blueprints.js` — Official LFCS, CKA, and CKS exam blueprints & terminal speed toolkit
- `data/curriculum.js` — 10-week study roadmap (70 enriched tasks)
- `data/playbooks.js` — 29 deep-dive CLI & YAML playbooks
- `data/labs.js` — 18 hands-on performance-based exam drills
- `data/quizzes.js` — 79 scenario and command questions

## Run Locally

1. Open `index.html` directly in your browser, or
2. Serve locally with Python:
   ```bash
   python3 -m http.server 8080
   ```
   Then visit `http://localhost:8080`.

## Data Persistence & Backup

All roadmap progress, completed hands-on drills, quiz history, and mistake log entries are stored in browser `localStorage` under the key `lf-cka-cks-tracker-v1` (fully backward-compatible with v1 progress data). Use **Export JSON** / **Import JSON** in the header to back up or move progress between devices.

## GitHub Pages Deployment

1. Open your repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set Source to **GitHub Actions**.
4. Push to `main` or `master` — `.github/workflows/deploy-pages.yml` deploys automatically.
