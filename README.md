# LFCS · CKA · CKS — Mastery & Exam Prep Console

A lightweight, 100% client-side study and exam-preparation console aligned with **Kubernetes v1.37** and the current official curricula for:
- **LFCS** — Linux Foundation Certified System Administrator
- **CKA** — Certified Kubernetes Administrator
- **CKS** — Certified Kubernetes Security Specialist

No build step or backend required — opens directly via `index.html` or deploys straight to GitHub Pages.

## What's Inside

- **10-Week Study Roadmap with Sequential Exam Checkpoints (70 Tasks)**:
  - **Weeks 1–2 → Checkpoint #1 (LFCS)**: Boot/GRUB/rescue/`fsck`, LVM online resizing, NFS `/etc/exports`/`autofs`/SMB/iSCSI, `systemd` units/timers/`MemoryMax`, `cron`/`at`, packages/repos, containers (`podman`/`docker`), `libvirt` VMs, bonding/bridges/static routes, exam-safe firewalls & `nftables` NAT (preserving `8080/4505/4506`), `nginx`/`HAProxy`, Git, OpenSSL CSR/CA/`s_client`, and users/ACLs/`limits.conf`.
  - **Weeks 3–6 → Checkpoint #2 (CKA v1.37)**: `kubeadm init`/HA node prep (`SystemdCgroup`), CNI/CSI/CRI, CoreDNS `Corefile`, Ingress + **Gateway API** (TLS listeners, filters, canary splits), **Helm & Kustomize**, **CRDs & Operators**, HPA v2, PriorityClass/LimitRange/ResourceQuota, CSR user onboarding, NetworkPolicies, StorageClasses, and v1.37 upgrades.
  - **Weeks 7–9 → Checkpoint #3 (CKS v1.37 — requires active CKA)**: RBAC, `NodeRestriction` vs `Node` authorizer, `kubectl create token`, PSA `restricted`, AppArmor (`/proc/1/attr/current` proof) & Seccomp, `kube-bench` CIS, `CiliumNetworkPolicy` & Cilium eBPF encryption, Istio `security.istio.io/v1` `STRICT` mTLS, etcd encryption (`kms` v2 / `secretbox`; `aesgcm` only with automated key rotation), `bom` CLI & Trivy SBOM/CVE auditing, `cosign`, `ValidatingAdmissionPolicy` (CEL), `ImagePolicyWebhook`, modern Falco (`falco-modern-bpf`, `override:`), and API Audit Logging.
  - **Week 10 (Beyond the Exam)**: 3-VM `kubeadm` build-and-break lab, Linux kernel primitives under Kubernetes, Gateway API production deep dive, and full-stack capstone.
- **Official Exam Blueprints, Terminal Workflow & Production Internals**:
  - Exact official domain weights (including CKS Cluster Setup 15% / System Hardening 10%), `base → ssh <host> → exit` exam workflow, allowed documentation policy, and deep-dive architecture cards (API request pipeline, Linux namespaces/cgroups v2/`KUBE-SVC`, kubeadm PKI certificate map, etcd Raft quorum, and ecosystem caveats).
- **43 Deep-Dive Playbooks & Copyable YAML Guides** (13 LFCS · 15 CKA · 15 CKS) with one-click copy, under-the-hood context, and exam traps.
- **57 Hands-On Performance-Based Drills** (21 LFCS · 18 CKA · 18 CKS) with time targets, hints, full solutions, verification commands, "Beyond the Answer" notes, and completion tracking — including gap-fillers for netplan/bonding, SELinux, autofs, LDAP/SSSD, PV/PVC storage, control-plane troubleshooting, Gateway redirects, native sidecars, RBAC minimization, seccomp, gVisor, Kubesec/KubeLinter, cosign, and audit-log forensics.
- **105-Question Timed Knowledge Test** (36 LFCS · 37 CKA · 32 CKS) with **runtime shuffling of BOTH questions AND answer options A–D**, cert/length filters, weak-topic mode, and one-click mistake logging.
- **Weak/Strong Topics Radar & Spaced-Repetition Mistake Log** (`Day 1 → Day 3 → Day 7 → Day 14 → Day 28 → Mastered`).

## Project Structure

- `index.html` — Tabbed console UI (Alpine.js)
- `style.css` — Responsive styling and dark terminal code blocks
- `app.js` — Progress tracking, filtering, option-shuffled quiz engine, clipboard copy, and persistence
- `data/blueprints.js` — Official LFCS, CKA, and CKS exam blueprints, speed toolkit & production internals
- `data/curriculum.js` — 10-week study roadmap (70 enriched tasks)
- `data/playbooks.js` — 43 deep-dive CLI & YAML playbooks
- `data/labs.js` — 57 hands-on performance-based exam drills
- `data/quizzes.js` — 105 scenario and command questions

## Run Locally

1. Open `index.html` directly in your browser, or
2. Serve locally with Python:
   ```bash
   python3 -m http.server 8080
   ```
   Then visit `http://localhost:8080`.

## Data Persistence & Backup

Progress, completed drills, quiz stats, and mistake logs persist in `localStorage` under `lf-cka-cks-tracker-v1` (backward-compatible with v1 backups). Use **Export JSON** / **Import JSON** in the header to back up or transfer state.

## GitHub Pages Deployment

1. Open your repository on GitHub → **Settings → Pages**.
2. Under **Build and deployment**, set Source to **GitHub Actions**.
3. Push to `main` or `master` — `.github/workflows/deploy-pages.yml` deploys automatically.
