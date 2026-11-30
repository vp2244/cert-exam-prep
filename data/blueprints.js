window.EXAM_DATA = window.EXAM_DATA || {};

window.EXAM_DATA.blueprints = [
  {
    id: "LFCS",
    name: "Linux Foundation Certified System Administrator",
    shortName: "LFCS",
    tagline: "Distribution-agnostic Linux administration, storage, networking, boot recovery, and security under live terminal pressure.",
    format: "100% Performance-Based (Live Terminal, Per-Task SSH Hosts)",
    duration: "120 minutes",
    passingScore: "67%",
    validity: "2 years",
    prereqs: "None (Recommended Checkpoint #1 — sit right after Week 2–3 before starting CKA)",
    allowedResources: [
      { label: "Local man pages, /usr/share docs & distro packages", url: "https://man7.org/linux/man-pages/", note: "NO web browsing or internet cheatsheets in LFCS — rely on man, man -k, --help, and /usr/share. You MAY install packages from the distribution (e.g. a missing tool or its docs package)." },
      { label: "Official LF Allowed Resources Policy", url: "https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed", note: "Check exact current exam rules before test day" }
    ],
    domains: [
      {
        name: "Operations Deployment",
        weight: 25,
        topics: [
          "Recover from boot & filesystem failures (GRUB, rescue/emergency targets, root password reset, fsck/xfs_repair)",
          "Configure kernel parameters at runtime (sysctl -w) and persistently (/etc/sysctl.d/*.conf)",
          "Manage systemd units, drop-in overrides, targets, timers, and journald persistence",
          "Schedule jobs with cron (/etc/crontab, crontab -e), anacron, at, and systemd timers",
          "Manage software repositories and packages (apt/dpkg or dnf/rpm)",
          "Create and manage containers (podman/docker: ports, volumes, restart policies) and VMs (libvirt/virsh/virt-install)",
          "Configure Mandatory Access Control (SELinux contexts/booleans or AppArmor profiles)"
        ]
      },
      {
        name: "Networking",
        weight: 25,
        topics: [
          "Configure IPv4/IPv6 addresses, persistent static routes, bridges, and network bonding (ip, nmcli, netplan)",
          "Configure hostname resolution (/etc/hosts, /etc/resolv.conf, systemd-resolved, getent, dig)",
          "Configure packet filtering, port redirection, and NAT (nftables, iptables, firewalld, ufw — NEVER block 8080, 4505, 4506!)",
          "Configure and harden OpenSSH server & client (/etc/ssh/sshd_config, keys, port forwarding)",
          "Configure time synchronization (chrony / systemd-timesyncd)",
          "Configure reverse proxies and load balancers (nginx upstream / HAProxy)"
        ]
      },
      {
        name: "Storage",
        weight: 20,
        topics: [
          "Create/resize partitions (fdisk, parted, gdisk), filesystems (mkfs.ext4/xfs), repair & tuning (fsck, xfs_repair, tune2fs)",
          "Manage LVM: Physical Volumes (pvcreate), Volume Groups (vgcreate/vgextend), Logical Volumes (lvcreate/lvextend -r)",
          "Configure persistent mounts via UUID in /etc/fstab (mount -a / findmnt --verify), swap, tmpfs, /proc & /sys",
          "Configure NFS server (/etc/exports), NFS/SMB(CIFS) mounts, autofs automounter, and iSCSI/NBD network block devices",
          "Troubleshoot disk space, inodes, deleted-open files (lsof +L1), and monitor I/O performance (iostat, lsblk, blkid)"
        ]
      },
      {
        name: "Essential Commands",
        weight: 20,
        topics: [
          "Text processing & pipelines: grep -E, sed, awk, cut, sort, uniq, xargs, tee, redirection (2>&1)",
          "File search & archives: find (-name, -type, -size, -perm, -mtime, -exec), tar (czf/cjf/cJf/xvf), rsync",
          "Basic Git workflows: init, clone, status, add, commit, branch, checkout/switch, merge, log, diff",
          "SSL/TLS certificates with openssl: private keys, CSRs, self-signed & local CA signing, x509 inspection, s_client debugging",
          "Process & resource limits: ps, top, nice/renice, kill, vmstat, ulimit, systemd MemoryMax/CPUQuota"
        ]
      },
      {
        name: "Users and Groups",
        weight: 10,
        topics: [
          "Manage local users & groups (useradd, usermod -aG, groupadd, passwd, chage, /etc/skel)",
          "Configure sudo privileges safely with visudo and /etc/sudoers.d/ drop-ins",
          "Set standard permissions, special bits (SUID 4, SGID 2, Sticky 1), umask, and POSIX ACLs (setfacl/getfacl)",
          "Configure user resource limits (/etc/security/limits.conf) and personal/system shell profiles (/etc/profile.d/)",
          "Understand PAM authentication and LDAP/SSSD integration for centralized user/group accounts"
        ]
      }
    ],
    examTips: [
      "CRITICAL EXAM HAZARD: Official LFCS instructions explicitly warn — DO NOT block incoming TCP ports 8080, 4505, or 4506! Always allow 8080/tcp, 4505/tcp, and 4506/tcp before enabling any firewall, and never redirect port 8080.",
      "Task Host Workflow: You land on `base` (NEVER reboot `base`!). For each task, run the `ssh <host>` command in the task infobox, solve the task, and run `exit` back to `base` before moving on — never SSH from one task host to another.",
      "Always verify persistence across reboot: test `/etc/fstab` with `findmnt --verify && mount -a`, put sysctl params in `/etc/sysctl.d/*.conf` + `sysctl --system`, and validate SSH with `sshd -t` before reloading.",
      "Use `lvextend -r -L +2G /dev/vg/lv` (`-r` resizes ext4 or xfs automatically) and `visudo -f /etc/sudoers.d/<name>` so syntax mistakes never lock you out.",
      "NEVER stop or tamper with the `certerminal` process — the official instructions say it ENDS your exam session. In \"kill the process\" tasks, kill exact PIDs, never broad `pkill`/`killall` patterns.",
      "Use `sudo -i` for root on any host. Task hosts include vim, nano, emacs, git and sudo; the `base` host has none of them. Nested SSH is not supported — `exit` to `base` first.",
      "Keyboard rules: Ctrl+Alt+W instead of Ctrl+W, Ctrl+Shift+C / Ctrl+Shift+V to copy/paste in the terminal, and the INSERT key is prohibited (type `i` in vim).",
      "Expect 17–20 tasks in 120 minutes (~6–7 min each). \"Installing services may require changing system security policies\" — if a new service won't start, check SELinux/AppArmor and the firewall first.",
      "Each registration includes one free retake, and the score report arrives by email within 24 hours."
    ]
  },
  {
    id: "CKA",
    name: "Certified Kubernetes Administrator",
    shortName: "CKA",
    tagline: "Kubernetes v1.37 cluster lifecycle, troubleshooting, Gateway API, Helm/Kustomize, CRDs/Operators, HPA, and storage.",
    format: "100% Performance-Based (Kubernetes v1.37 · Per-Task SSH Hosts)",
    duration: "120 minutes",
    passingScore: "66%",
    validity: "2 years",
    prereqs: "Strong Linux CLI & networking fundamentals (Checkpoint #2 — sit right after Week 6; required prerequisite for CKS)",
    allowedResources: [
      { label: "Kubernetes Official Docs & kubectl Quick Reference", url: "https://kubernetes.io/docs/reference/kubectl/quick-reference/", note: "Primary allowed reference in the exam browser (Firefox). kubernetes.io search is allowed, but you must NOT open external search results. Each task's Quick Reference box may also link tool docs." },
      { label: "Kubernetes Blog", url: "https://kubernetes.io/blog/", note: "Permitted inside PSI VM browser" },
      { label: "Helm Official Docs", url: "https://helm.sh/docs/", note: "Allowed in CKA for Helm install/upgrade/template/rollback tasks" },
      { label: "Kubernetes Gateway API Docs", url: "https://gateway-api.sigs.k8s.io/", note: "Allowed in CKA for GatewayClass, Gateway, HTTPRoute, TLS & filters" },
      { label: "Official LF Allowed Resources Policy", url: "https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed", note: "No personal notes, cheatsheets, or personal browser bookmarks allowed" }
    ],
    domains: [
      {
        name: "Troubleshooting",
        weight: 30,
        topics: [
          "Troubleshoot clusters, nodes (Node NotReady, kubelet, containerd), and control plane static pods (/etc/kubernetes/manifests)",
          "Evaluate cluster, node, and container logs (journalctl -u kubelet, crictl logs, kubectl logs --previous)",
          "Troubleshoot application failures (CrashLoopBackOff, ImagePullBackOff, OOMKilled Exit 137, Pending pods, probe failures)",
          "Troubleshoot Services, EndpointSlices, CoreDNS Corefile/resolution, Ingress, Gateway API, NetworkPolicies, and CNI",
          "Monitor cluster and application resource usage (kubectl top, Metrics Server, HPA <unknown> diagnostics)"
        ]
      },
      {
        name: "Cluster Architecture, Installation & Configuration",
        weight: 25,
        topics: [
          "Manage RBAC (Roles, ClusterRoles, Bindings, ServiceAccounts) and user certs via CertificateSigningRequest (CSR) + kubeconfig",
          "Prepare underlying Linux nodes (modules, sysctl, containerd SystemdCgroup, pkgs.k8s.io v1.37) and bootstrap/join clusters with kubeadm",
          "Implement High Availability control planes (--control-plane-endpoint, --upload-certs) and kubeadm upgrades (v1.37)",
          "Understand CNI/CSI/CRI interfaces, install a CNI plugin, and use Helm & Kustomize to install/manage cluster components",
          "Understand CRDs, install/configure Operators, and understand etcd backup/restore (still practical even post-Feb 2025 syllabus update)"
        ]
      },
      {
        name: "Services & Networking",
        weight: 20,
        topics: [
          "Understand cluster networking, CNI plugins (Calico, Flannel, Cilium), and CoreDNS configuration",
          "Create and debug Services (ClusterIP, NodePort, LoadBalancer, Headless, ExternalName)",
          "Configure Ingress resources (host/path/TLS/IngressClass) AND Gateway API (GatewayClass, Gateway TLS, HTTPRoute filters/splits)",
          "Implement and troubleshoot NetworkPolicies (default-deny, AND vs OR selectors, namespaceSelector, DNS egress)"
        ]
      },
      {
        name: "Workloads & Scheduling",
        weight: 15,
        topics: [
          "Manage Deployments, rolling updates, maxSurge/maxUnavailable, pause/resume, and rollbacks",
          "Configure ConfigMaps, Secrets, multi-container patterns (initContainers, native sidecars), Jobs, CronJobs, StatefulSets, DaemonSets",
          "Configure workload autoscaling (HPA v2, Metrics Server), resource requests/limits, QoS, LimitRanges, ResourceQuotas, PriorityClasses",
          "Control scheduling: nodeSelector, taints & tolerations, node/pod affinity & anti-affinity, Static Pods, PodDisruptionBudgets"
        ]
      },
      {
        name: "Storage",
        weight: 10,
        topics: [
          "Configure StorageClasses (provisioner, reclaimPolicy, volumeBindingMode: WaitForFirstConsumer, allowVolumeExpansion)",
          "Create and bind PersistentVolumes (PV) and PersistentVolumeClaims (PVC) matching capacity, accessModes, and storageClassName",
          "Understand volume types (emptyDir, hostPath, projected, configMap, secret, CSI) and dynamic vs static provisioning",
          "Expand PVCs and troubleshoot stuck Pending PVCs or Released PVs"
        ]
      }
    ],
    examTips: [
      "Task Host Workflow: Each exam task runs on its own dedicated host. Always run the exact `ssh <host>` command from the task infobox (and any `kubectl config use-context` if specified), solve the task, and run `exit` back to `base` before starting the next task. Never SSH directly between task hosts or reboot `base`.",
      "On every task host, `alias k=kubectl` and bash completion are ALREADY configured! Note that personal shell exports (`$do`) or `~/.vimrc` edits do NOT carry over to other task hosts — keep `~/.vimrc` minimal if you even need it, or type `--dry-run=client -o yaml` fast.",
      "Use `kubectl explain <resource>.<field> --recursive` right in the terminal instead of losing minutes hunting through browser tabs.",
      "Standard exam registrations include 2 Killer.sh simulator sessions (note: `-SINGLE` registrations do NOT include Killer.sh). Flag any task taking >7 minutes and return after banking easier points.",
      "Keyboard rules: Ctrl+Alt+W instead of Ctrl+W, Ctrl+Shift+C / Ctrl+Shift+V in the terminal, and no INSERT key in vim (type `i`). The exam browser is Firefox — Ctrl+F finds in page.",
      "One free retake is included, and results arrive by email within 24 hours — book CKS only after your CKA pass is confirmed."
    ]
  },
  {
    id: "CKS",
    name: "Certified Kubernetes Security Specialist",
    shortName: "CKS",
    tagline: "Kubernetes v1.37 cluster/system hardening, microservice isolation, supply chain (SBOM/bom/Trivy/cosign/ImagePolicyWebhook), Falco & Audit.",
    format: "100% Performance-Based (Kubernetes v1.37 · Per-Task SSH Hosts)",
    duration: "120 minutes",
    passingScore: "67%",
    validity: "2 years",
    prereqs: "Active CKA certification is STRICTLY REQUIRED before sitting CKS (Checkpoint #3 — sit after Week 9–10)",
    allowedResources: [
      { label: "Kubernetes Official Docs & kubectl Quick Reference", url: "https://kubernetes.io/docs/reference/kubectl/quick-reference/", note: "Primary allowed reference in the exam browser (Firefox). Search is allowed, but never open external search results. The AppArmor & seccomp tutorials here are allowed (AppArmor's own docs are not)." },
      { label: "Kubernetes Blog", url: "https://kubernetes.io/blog/", note: "Permitted inside PSI VM browser" },
      { label: "Falco Official Docs", url: "https://falco.org/docs/", note: "Allowed in CKS for Falco rules, override: syntax, macros, and fields" },
      { label: "Cilium & Istio Official Docs", url: "https://docs.cilium.io/", note: "Both docs.cilium.io (CiliumNetworkPolicy & encryption) and istio.io/latest/docs are allowed" },
      { label: "etcd, NGINX Ingress & bom Docs", url: "https://kubernetes-sigs.github.io/bom/cli-reference/", note: "etcd.io/docs, kubernetes-sigs.github.io/bom/cli-reference, and ingress-nginx nginx-configuration docs are allowed" },
      { label: "Note: Trivy Docs Are NOT Allowed", url: "https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed", note: "Know Trivy flags from memory or run `trivy --help` / `trivy image --help` inside the terminal!" }
    ],
    domains: [
      {
        name: "Minimize Microservice Vulnerabilities",
        weight: 20,
        topics: [
          "Enforce Pod Security Standards (PSS) via namespace Pod Security Admission labels (enforce/audit/warn: restricted/baseline)",
          "Harden container securityContext (runAsNonRoot, readOnlyRootFilesystem, allowPrivilegeEscalation: false, drop ALL caps)",
          "Encrypt Kubernetes Secrets at rest in etcd (EncryptionConfiguration: kms v2 strongest, secretbox; aesgcm only with automated key rotation; aescbc weak — but use whatever provider the task names)",
          "Use RuntimeClass & OS-level sandboxing (gVisor runsc / Kata Containers) for untrusted workloads",
          "Implement Pod-to-Pod encryption via Cilium eBPF (WireGuard/IPsec) and Istio PeerAuthentication (security.istio.io/v1, STRICT mTLS)",
          "Enforce policy guardrails with ValidatingAdmissionPolicy (CEL) and OPA Gatekeeper"
        ]
      },
      {
        name: "Supply Chain Security",
        weight: 20,
        topics: [
          "Minimize base image footprint (multi-stage builds, distroless, non-root USER, pinning by SHA256 digest)",
          "Scan images and manifests for CVEs using Trivy (know flags via `trivy --help`, NOT web docs!)",
          "Generate & inspect SBOMs in SPDX / CycloneDX formats using `bom` CLI (docs allowed!) and `trivy image --format spdx-json`",
          "Sign and verify container images/artifacts with `cosign` (key-based & digest verification)",
          "Configure ImagePolicyWebhook admission controller (AdmissionConfiguration, defaultAllow: false, kubeconfig, apiserver mount + flags)",
          "Enforce allowed registries via ValidatingAdmissionPolicy (CEL) and run static analysis (trivy config, kubesec, kube-linter)"
        ]
      },
      {
        name: "Monitoring, Logging, and Runtime Security",
        weight: 20,
        topics: [
          "Detect runtime threats with Falco (`falco` or `falco-modern-bpf` unit): inspect logs, write local rules & modern `override:` blocks",
          "Configure Kubernetes API Audit Logging (AuditPolicy top-down rules, levels, stages, hostPath mounts for policy + log dir)",
          "Investigate anomalous containers & processes: crictl ps/inspect, /proc/<pid>/cmdline, strace, ss, lsof, isolating compromised pods",
          "Ensure runtime container immutability (readOnlyRootFilesystem + emptyDir scratch mounts, removing shells/package managers)"
        ]
      },
      {
        name: "Cluster Setup",
        weight: 15,
        topics: [
          "Use NetworkPolicies AND CiliumNetworkPolicy (L3/L4/L7) to restrict cluster-level access",
          "Run CIS Kubernetes Benchmark audits with `kube-bench` (master, node, etcd targets) and remediate FAIL items safely",
          "Configure Ingress with TLS termination (complete YAML + `curl -k --resolve` verification)",
          "Protect node metadata endpoints (169.254.169.254/32) via egress NetworkPolicies",
          "Verify platform binary integrity with sha512sum against official Kubernetes release hashes"
        ]
      },
      {
        name: "Cluster Hardening",
        weight: 15,
        topics: [
          "Restrict access to Kubernetes API (authorization-mode=Node,RBAC, NodeRestriction admission plugin, probe-safe auth hardening)",
          "Audit and minimize RBAC permissions (eliminate cluster-admin bindings, wildcard verbs/resources, secrets list/watch)",
          "Harden ServiceAccounts (automountServiceAccountToken: false, short-lived bound tokens via `kubectl create token`)",
          "Restrict kubelet API (readOnlyPort: 0, anonymous.enabled: false, authorization.mode: Webhook)",
          "Upgrade Kubernetes clusters safely (v1.37) to patch CVEs while maintaining control-plane availability"
        ]
      },
      {
        name: "System Hardening",
        weight: 10,
        topics: [
          "Minimize host OS footprint: disable unnecessary systemd services, remove unused packages, close exposed ports",
          "Restrict kernel attack surface via AppArmor (`apparmor_parser -q`, `aa-status`, `securityContext.appArmorProfile`, verify via `/proc/1/attr/current`)",
          "Configure Seccomp profiles (`RuntimeDefault` & `Localhost` under `/var/lib/kubelet/seccomp/`)",
          "Reduce IAM/host privilege exposure (avoid hostPID, hostNetwork, hostIPC, hostPath mounts) and tighten host firewalls"
        ]
      }
    ],
    examTips: [
      "Task Host Workflow: Always `ssh <host>` per the task infobox and `exit` back to `base` between tasks. Remember `k` + completion are preconfigured, while custom `.vimrc` or `$do` do not persist across hosts.",
      "ALWAYS back up `/etc/kubernetes/manifests/kube-apiserver.yaml` to `/root/backup/` (OUTSIDE `/etc/kubernetes/manifests/`!) BEFORE editing. Remember BOTH the `volume` AND `volumeMount` when referencing new host files.",
      "Watch out for the `--anonymous-auth=false` trap on `kubeadm` clusters: kubelet's `/livez` and `/readyz` probes hit the API server unauthenticated and get HTTP 401 if you flip anonymous auth off without adjusting probe auth! Modern fix (stable since v1.34): an `AuthenticationConfiguration` with `anonymous.conditions` limited to `/livez`, `/readyz`, `/healthz` (and drop the `--anonymous-auth` flag).",
      "If `kube-apiserver` fails to start, debug directly with `crictl ps -a | grep kube-apiserver`, `crictl logs <cid>`, and `journalctl -u kubelet -n 50`.",
      "CKS task hosts include `kubectl` with the `k` alias + completion, `yq`, `curl`, `wget`, and `man` (the `base` host has none). `yq -p json` turns one-line audit-log events into readable YAML. Expect 15–20 tasks in 120 minutes.",
      "CARE program: a CKS earned or renewed on or after 18 June 2026 extends your CKA expiry to match the CKS — passing CKS after CKA puts both on one 2-year clock."
    ]
  }
];

window.EXAM_DATA.speedToolkit = [
  {
    title: "Exam Host Workflow & Per-Host Optional Shortcuts (CKA / CKS)",
    cert: "CKA",
    description: "On modern LF exam hosts, `alias k=kubectl` and bash completion are ALREADY set up — but custom variables (`$do`) and `~/.vimrc` do NOT carry over across per-task SSH hosts. Keep this 1-liner handy only when a task involves heavy YAML editing.",
    code: String.raw`# 0. ALWAYS follow the task infobox workflow:
ssh <task-host-from-infobox>     # run from base; NEVER SSH task-host -> task-host!
# ... solve and verify task ...
exit                             # return to base before next task (NEVER reboot base!)

# 1. Verify preconfigured alias (already set on exam hosts):
type k

# 2. Optional 1-line helper on a YAML-heavy task host:
export do="--dry-run=client -o yaml" now="--force --grace-period=0"
printf 'set ts=2 sw=2 et ai\n' >> ~/.vimrc

# 3. Fast namespace switch if working heavily in one namespace:
k config set-context --current --namespace=<ns>`
  },
  {
    title: "Imperative kubectl Generators ($do MUST Go BEFORE -- !)",
    cert: "CKA",
    description: "Generate valid YAML skeletons in 3 seconds, redirect to a file, edit only what is needed, and apply. CRITICAL: Always place `$do` (`--dry-run=client -o yaml`) BEFORE `--`, because everything after `--` becomes the container command!",
    code: String.raw`# Pod with command & args ($do BEFORE -- !)
k run web --image=nginx:1.27 --port=80 $do > pod.yaml
k run busy --image=busybox:1.36 --restart=Never $do -- sh -c "sleep 3600" > busy.yaml

# Deployment & expose Service
k create deploy api --image=nginx:1.27 --replicas=3 $do > deploy.yaml
k expose deploy api --port=80 --target-port=8080 --type=ClusterIP $do > svc.yaml

# ConfigMap, Secret, TLS Secret
k create cm app-cfg --from-literal=ENV=prod --from-file=app.conf $do > cm.yaml
k create secret generic db-cred --from-literal=pass=s3cr3t $do > secret.yaml
k create secret tls web-tls --cert=tls.crt --key=tls.key $do > tls.yaml

# RBAC (Role, ClusterRole, Bindings, ServiceAccount, Short-Lived Token)
k create sa auditor -n dev
k create role pod-reader --verb=get,list,watch --resource=pods -n dev $do > role.yaml
k create rolebinding read-pods --role=pod-reader --serviceaccount=dev:auditor -n dev $do > rb.yaml
k create token auditor -n dev --duration=10m

# Job, CronJob ($do BEFORE -- !), Ingress, HPA
k create job calc --image=busybox $do -- sh -c "echo done" > job.yaml
k create cronjob nightly --image=busybox --schedule="0 2 * * *" $do -- date > cj.yaml
k create ing web --rule="app.local/api*=api-svc:80,tls=web-tls" --class=nginx $do > ing.yaml   # trailing * = pathType Prefix
k autoscale deploy api --cpu-percent=60 --min=2 --max=6 $do > hpa.yaml`
  },
  {
    title: "JSONPath, Custom Columns & Sorting Cheatsheet",
    cert: "CKA",
    description: "Frequently tested in CKA for extracting node IPs, sorting pods by CPU/restarts, or listing PV capacities cleanly.",
    code: String.raw`# Sort pods by restart count or events by creation timestamp
k get pods -A --sort-by='.status.containerStatuses[0].restartCount'
k get events -A --sort-by='.metadata.creationTimestamp'

# Sort PersistentVolumes by capacity
k get pv --sort-by=.spec.capacity.storage

# Extract Node names & Internal IPs with custom-columns
k get nodes -o custom-columns=NAME:.metadata.name,INTERNAL_IP:.status.addresses[0].address,OS:.status.nodeInfo.osImage

# JSONPath with newline loop (nodes and taints)
k get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.taints[*].key}{"\n"}{end}'

# Find highest CPU/Memory pod in a namespace
k top pods -n prod --sort-by=cpu --no-headers | head -n 1

# Decode a Kubernetes Secret key in one line
k get secret db-cred -n prod -o jsonpath='{.data.pass}' | base64 -d; echo`
  },
  {
    title: "CKS Control Plane Safety Net & Fast Forensics",
    cert: "CKS",
    description: "Essential commands for safely editing static pods, recovering a crashed API server, checking AppArmor enforcement, and tracing live container processes.",
    code: String.raw`# ALWAYS back up static pod manifests OUTSIDE /etc/kubernetes/manifests!
mkdir -p /root/manifest-backups
cp /etc/kubernetes/manifests/*.yaml /root/manifest-backups/

# When kube-apiserver won't come up (kubectl is down):
crictl ps -a | grep kube-apiserver
crictl logs --tail=50 <container-id>
journalctl -u kubelet -n 50 --no-pager

# Trace a suspicious container PID on the node
crictl ps
crictl inspect <container-id> | grep -i pid
ps -ef | grep <pid>
ls -la /proc/<pid>/exe
cat /proc/<pid>/cmdline | tr '\0' ' '; echo
ss -tulpn | grep <pid>

# Prove AppArmor profile is truly enforced on a running pod (PID 1):
k exec <pod> -n <ns> -- cat /proc/1/attr/current

# Check Pod Security Admission labels on all namespaces
k get ns --show-labels | grep pod-security`
  },
  {
    title: "LFCS Rapid Triage & Exam-Safe Verification One-Liners",
    cert: "LFCS",
    description: "High-leverage Linux commands that solve or verify LFCS exam tasks safely without locking yourself out.",
    code: String.raw`# LFCS RULE: NEVER block incoming TCP ports 8080, 4505, or 4506!
# Disk, Inode & Deleted-Open File check
df -hT && df -i
du -xhd1 /var | sort -h
lsof +L1

# Find SUID binaries or large files without crossing filesystems
find / -xdev -perm -4000 -type f 2>/dev/null
find /var/log -xdev -type f -size +50M -exec ls -lh {} +

# Safe fstab & mount verification
blkid
findmnt --verify
mount -a && lsblk -f

# Network, Firewall & Sockets
ip -br addr && ip route
ss -tulpn
nft list ruleset   # or: ufw status verbose / firewall-cmd --list-all

# Verify systemd unit + drop-in + logs
systemctl cat <unit>
systemctl status <unit> --no-pager -l
journalctl -u <unit> --since "15 min ago" --no-pager`
  }
];

window.EXAM_DATA.deepInternals = [
  {
    id: "int-api-flow",
    cert: "CKS",
    title: "Kubernetes API Request Pipeline (Where Every CKS Control Sits)",
    summary: "Almost every CKS security control hooks into one exact stage of the `kube-apiserver` request pipeline. Knowing the order makes debugging admission & auth failures effortless.",
    diagram: String.raw`HTTP/TLS Request (kubectl / Pod / kubelet)
   │
   ▼  1. Authentication (AuthN)
         X.509 Client Certs · ServiceAccount JWT (kubectl create token) · OIDC
         ✗ Rejected if --anonymous-auth=false and unauthenticated (401)
   │
   ▼  2. Authorization (AuthZ)
         --authorization-mode=Node,RBAC (Node authorizer for kubelets, RBAC for users/SAs)
         ✗ Rejected if no additive allow rule matches (403)
   │
   ▼  3. Mutating Admission Controllers
         DefaultStorageClass · ServiceAccount · Istio sidecar injection · MutatingWebhooks
   │
   ▼  4. Object Schema Validation (OpenAPI / CRD validation)
   │
   ▼  5. Validating Admission Controllers
         NodeRestriction · PodSecurity (PSA) · ImagePolicyWebhook · ValidatingAdmissionPolicy (CEL)
         ✗ Fail-closed deny stops object before persistence!
   │
   ▼  6. Encryption at Rest (EncryptionConfiguration: kms v2 / secretbox / aesgcm)
   │
   ▼  7. Persistence in etcd (/registry/<resource>/<ns>/<name>)
         ↳ Every stage emits structured Audit Events per --audit-policy-file!`,
    takeaway: "If a request returns **401**, look at AuthN (certs/tokens/anonymous-auth). If **403**, check AuthZ (RBAC `can-i`) OR Validating Admission (PSA, ImagePolicyWebhook, NodeRestriction, ValidatingAdmissionPolicy — read the error message carefully!)."
  },
  {
    id: "int-linux-k8s",
    cert: "LFCS",
    title: "How Linux Kernel Primitives Power Kubernetes (Namespaces, cgroups v2 & KUBE-SVC)",
    summary: "Containers are not VMs — they are regular Linux processes isolated by kernel namespaces, throttled/limited by cgroups v2, and routed by netfilter/iptables or eBPF.",
    diagram: String.raw`1. Linux Namespaces  ──►  Pods & Containers
   • net, ipc & uts namespaces: SHARED by all containers in a Pod (same IP, localhost & hostname)
   • mnt & pid namespaces: ISOLATED per container (pid is shared if shareProcessNamespace: true)
   • Inspect on worker node: lsns, ip netns, crictl inspect <cid>

2. Linux cgroups v2  ──►  Requests, Limits & QoS Classes
   • /sys/fs/cgroup/kubepods.slice/kubepods-burstable.slice/...
   • requests.cpu   -> cpu.weight (relative share under contention)
   • limits.cpu     -> cpu.max (CFS quota throttling — compressible, never kills)
   • limits.memory  -> memory.max (incompressible — kernel OOMKiller sends SIGKILL -> Exit 137!)
   • Guaranteed (req==lim) evicted LAST; BestEffort (no req/lim) evicted FIRST.

3. iptables / eBPF   ──►  Kubernetes Services (kube-proxy vs Cilium)
   • kube-proxy programs NAT chains on every node:
     PREROUTING/OUTPUT -> KUBE-SERVICES -> KUBE-SVC-<hash> (random probability split)
       -> KUBE-SEP-<hash> (DNAT to backing Pod IP:targetPort)
   • Inspect live on a node: iptables-save -t nat | grep -A 5 KUBE-SVC
   • Cilium replaces kube-proxy iptables chains with O(1) eBPF hash maps in the kernel.`,
    takeaway: "When a Pod hits Exit 137, you are seeing Linux `memory.max` + kernel OOMKiller. When a Service times out despite Ready pods, inspect `EndpointSlices` and `KUBE-SVC` / Cilium service maps."
  },
  {
    id: "int-pki-etcd",
    cert: "CKA",
    title: "kubeadm PKI Certificate Map & etcd Raft Quorum",
    summary: "Understanding which CA signs which certificate and how Raft consensus calculates quorum lets you debug TLS errors and HA control planes calmly.",
    diagram: String.raw`=== kubeadm PKI Hierarchy (/etc/kubernetes/pki/) ===
1. ca.crt / ca.key (Main Kubernetes Cluster CA)
   ├── apiserver.crt                  (Server TLS for kube-apiserver:6443)
   ├── apiserver-kubelet-client.crt   (apiserver -> kubelet:10250)
   ├── controller-manager.conf        (embedded client cert for controller-manager)
   ├── scheduler.conf                 (embedded client cert for scheduler)
   ├── admin.conf / super-admin.conf  (cluster-admin kubeconfigs)
   └── kubelet client certs           (signed via CSR / node bootstrap)

2. etcd/ca.crt / etcd/ca.key (Dedicated etcd CA)
   ├── etcd/server.crt                (etcd client-facing TLS:2379)
   ├── etcd/peer.crt                  (etcd member-to-member TLS:2380)
   └── apiserver-etcd-client.crt      (kube-apiserver -> etcd:2379)

3. front-proxy-ca.crt (Extension API Servers like metrics-server)
   └── front-proxy-client.crt

=== etcd Raft Quorum Formula: floor(N / 2) + 1 ===
  Nodes (N) │ Quorum Needed │ Fault Tolerance (Max Failed Nodes)
  ──────────┼───────────────┼────────────────────────────────────
     1      │       1       │  0  (single point of failure)
     2      │       2       │  0  (WORSE than 1 — either node down breaks quorum!)
     3      │       2       │  1  (standard HA control plane)
     4      │       3       │  1  (same tolerance as 3, more latency — avoid even numbers!)
     5      │       3       │  2  (large HA clusters)

# Inspect live etcd cluster members & health:
ETCDCTL_API=3 etcdctl member list --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key -w table`,
    takeaway: "Always run an **odd** number of etcd/control-plane nodes (3 or 5). If you lose quorum (e.g., 2 of 3 down), etcd becomes read-only/unavailable until quorum is restored or recovered from snapshot."
  },
  {
    id: "int-homelab-ecosystem",
    cert: "CKA",
    title: "Real-World Practice Setup & Ecosystem Shifts (2025/2026)",
    summary: "Beyond passing the exams, build clusters you can break safely and stay ahead of major Kubernetes ecosystem transitions.",
    diagram: String.raw`1. Best Home Lab Setup: Build & Break kubeadm on 3 Linux VMs
   • Use UTM / Multipass / Vagrant / Proxmox with 3 Ubuntu or Rocky VMs (1 CP + 2 workers).
   • Snapshot VMs right after kubeadm init so you can break kubelet, etcd, AppArmor,
     or kube-apiserver and revert in 10 seconds!
   • For instant zero-setup browser labs: https://killercoda.com/ (free LFCS, CKA, CKS).

2. Helm Home-Lab Caveat (Bitnami Free Catalog Cutback):
   • Bitnami significantly restricted its free public image catalog in 2025, so older
     tutorials using 'bitnami/nginx' may hit ImagePullBackOff in home labs!
   • Practice Helm with active upstream charts instead:
     helm repo add jetstack https://charts.jetstack.io
     helm repo add cilium https://helm.cilium.io
     helm repo add metrics-server https://kubernetes-sigs.github.io/metrics-server/

3. Gateway API After the ingress-nginx Retirement:
   • Community ingress-nginx was RETIRED in March 2026 (no more releases or security
     fixes). Gateway API implementations replace it (Envoy Gateway, Cilium Gateway,
     NGINX Gateway Fabric). Ingress itself is still on the CKA curriculum!
   • Master GatewayClass + Gateway (TLS listeners) + HTTPRoute (filters, headers, canary
     weights) + ReferenceGrant — it pays off BOTH on CKA and in production architecture.`,
    takeaway: "Treat Killer.sh (included in standard registrations; NOT included in `-SINGLE` registrations) as your final dress rehearsal 3–5 days before each exam, and use a 3-VM `kubeadm` lab or Killercoda for daily break-and-fix practice."
  }
];
